import { inventoryDBQuery } from "../src/common/db";

const upStatements: string[] = [
    `
    CREATE TABLE IF NOT EXISTS Categories (
        id INTEGER PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT NULL
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS Items (
        id INTEGER PRIMARY KEY AUTO_INCREMENT,
        category VARCHAR(255) NOT NULL,
        categoryId INTEGER NOT NULL,
        description TEXT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        serialNumber VARCHAR(255) NULL,
        createdAt DATETIME NOT NULL,
        FOREIGN KEY(categoryId) REFERENCES Categories(id)
    )
    `,
    "CREATE INDEX idx_items_category ON Items(categoryId)",
];

const downStatements: string[] = [
    "DROP INDEX idx_items_category ON Items",
    "DROP TABLE IF EXISTS Items",
    "DROP TABLE IF EXISTS Categories",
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
