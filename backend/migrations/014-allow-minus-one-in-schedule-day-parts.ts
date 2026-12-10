import { dbGet, dbQuery } from "../src/common/db";

const dayParts = ["mon", "thues", "wed", "thurs", "fri"].flatMap(day => [day + "Morning", day + "Evening"]);
const rollbackCheck = "chk_schedules_no_minus_one_for_rollback";

async function hasConstraint(name: string): Promise<boolean> {
    const [row] = await dbGet(`
        SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
        WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'Schedules' AND CONSTRAINT_NAME = ?
    `, [name]);
    return !!row;
}

export async function up(): Promise<void> {
    if (!await hasConstraint("fk_schedules_monMorning_workplace_id")) {
        const references = dayParts.map(part => `
            ADD COLUMN ${part}WorkplaceId INT UNSIGNED GENERATED ALWAYS AS (NULLIF(${part}, -1)) STORED INVISIBLE,
            ADD CONSTRAINT fk_schedules_${part}_workplace_id FOREIGN KEY (${part}WorkplaceId) REFERENCES Workplaces(id)
        `);
        await dbQuery(`ALTER TABLE Schedules ${references.join(", ")}`);
    }

    if (await hasConstraint("fk_schedules_monMorning_workplace")) {
        const changes = dayParts.map(part => `
            DROP FOREIGN KEY fk_schedules_${part}_workplace,
            MODIFY COLUMN ${part} BIGINT NULL
        `);
        const validRange = dayParts.map(part => `${part} BETWEEN -1 AND 4294967295`).join(" AND ");
        await dbQuery(`
            ALTER TABLE Schedules ${changes.join(", ")},
            ADD CONSTRAINT chk_schedules_workplace_range CHECK (${validRange})
        `);
    }
}

export async function down(): Promise<void> {
    if (!await hasConstraint("fk_schedules_monMorning_workplace")) {
        if (!await hasConstraint(rollbackCheck)) {
            const noMinusOne = dayParts.map(part => `${part} <> -1`).join(" AND ");
            await dbQuery(`ALTER TABLE Schedules ADD CONSTRAINT ${rollbackCheck} CHECK (${noMinusOne})`);
        }
        const changes = dayParts.map(part => `
            MODIFY COLUMN ${part} INT UNSIGNED NULL,
            ADD CONSTRAINT fk_schedules_${part}_workplace FOREIGN KEY (${part}) REFERENCES Workplaces(id)
        `);
        await dbQuery(`
            ALTER TABLE Schedules ${changes.join(", ")},
            DROP CHECK ${rollbackCheck}, DROP CHECK chk_schedules_workplace_range
        `);
    }

    if (await hasConstraint("fk_schedules_monMorning_workplace_id")) {
        const references = dayParts.map(part => `
            DROP FOREIGN KEY fk_schedules_${part}_workplace_id,
            DROP COLUMN ${part}WorkplaceId
        `);
        await dbQuery(`ALTER TABLE Schedules ${references.join(", ")}`);
    }
}
