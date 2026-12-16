import { inventoryDBQuery } from "../src/common/db";

const upStatements: string[] = [
    "ALTER TABLE Categories ADD COLUMN `columns` TEXT NULL",
    "ALTER TABLE Items ADD COLUMN fields TEXT NULL",
];

const downStatements: string[] = [
    "ALTER TABLE Items DROP COLUMN fields",
    "ALTER TABLE Categories DROP COLUMN `columns`",
];

export async function up(): Promise<void> {
    for (const statement of upStatements) {
        await inventoryDBQuery(statement);
    }
}

export async function down(): Promise<void> {
    for (const statement of downStatements) {
        await inventoryDBQuery(statement);
    }
}
