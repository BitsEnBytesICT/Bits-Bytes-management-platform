import { dbGet, dbQuery } from "../src/common/db";

const dayParts = ["mon", "thues", "wed", "thurs", "fri"].flatMap(day => [day + "Morning", day + "Evening"]);
const columns = ["id", "name", "startDate", "endDate", "participant", ...dayParts].join(", ");

async function rebuildSchedules(target: "Workplaces(id)" | "ScheduleWorkplaceOptions(value)"): Promise<void> {
    const workplaceColumns = dayParts.map(part => `${part} INTEGER REFERENCES ${target}`);
    await dbQuery(`
        CREATE TABLE Schedules_new (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            startDate TEXT NOT NULL,
            endDate TEXT,
            participant INTEGER NOT NULL REFERENCES Participants(id),
            ${workplaceColumns.join(",\n            ")}
        )
    `);
    await dbQuery(`INSERT INTO Schedules_new (${columns}) SELECT ${columns} FROM Schedules`);
    const [violation] = await dbGet("PRAGMA foreign_key_check(Schedules_new)");
    if (violation) throw new Error("Cannot migrate schedules with an invalid participant or workplace reference");

    await dbQuery("DROP TABLE Schedules");
    await dbQuery("ALTER TABLE Schedules_new RENAME TO Schedules");
    await dbQuery("CREATE INDEX idx_schedules_participant ON Schedules(participant)");
}

export async function up(): Promise<void> {
    await dbQuery("BEGIN IMMEDIATE");
    try {
        await dbQuery(`
            CREATE TABLE ScheduleWorkplaceOptions (
                workplaceId INTEGER UNIQUE REFERENCES Workplaces(id) ON UPDATE CASCADE ON DELETE CASCADE,
                value INTEGER GENERATED ALWAYS AS (
                    CASE WHEN workplaceId IS NULL THEN -1 ELSE NULLIF(workplaceId, -1) END
                ) STORED UNIQUE
            )
        `);
        await dbQuery("INSERT INTO ScheduleWorkplaceOptions (workplaceId) VALUES (NULL)");
        await dbQuery("INSERT INTO ScheduleWorkplaceOptions (workplaceId) SELECT id FROM Workplaces");
        await dbQuery(`
            CREATE TRIGGER add_schedule_workplace_option AFTER INSERT ON Workplaces
            BEGIN
                INSERT INTO ScheduleWorkplaceOptions (workplaceId) VALUES (NEW.id);
            END
        `);
        await rebuildSchedules("ScheduleWorkplaceOptions(value)");
        await dbQuery("COMMIT");
    } catch (error) {
        await dbQuery("ROLLBACK");
        throw error;
    }
}

export async function down(): Promise<void> {
    await dbQuery("BEGIN IMMEDIATE");
    try {
        const [schedule] = await dbGet<{ id: number }>(`
            SELECT id FROM Schedules WHERE ${dayParts.map(part => `${part} = -1`).join(" OR ")} LIMIT 1
        `);
        if (schedule) throw new Error(`Cannot roll back: schedule ${schedule.id} still contains -1`);

        await rebuildSchedules("Workplaces(id)");
        await dbQuery("DROP TRIGGER add_schedule_workplace_option");
        await dbQuery("DROP TABLE ScheduleWorkplaceOptions");
        await dbQuery("COMMIT");
    } catch (error) {
        await dbQuery("ROLLBACK");
        throw error;
    }
}
