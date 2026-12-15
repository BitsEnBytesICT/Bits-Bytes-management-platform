import serviceBase from "../../common/serviceBase";
import ICategory from "../../types/inventory/ICategory";
import ICategoryColumn from "../../types/inventory/ICategoryColumn";
import IInventory from "../../types/inventory/IInventory";
import InventoryDao, { CategoryRow, InventoryRow } from "./inventory.dao";
import { KeyValuePair } from "../../common/Validator";
import { ErrorCodes } from "../../types/error/ErrorCodes";
import IError from "../../types/error/IError";
import { getCurrentDate } from "../../common/dateFunctions";
import { categoryValidator } from "../../validators/categoryValidator";
import { inventoryValidator } from "../../validators/inventoryValidator";

function parseCategoryColumns(category: CategoryRow): ICategory {
    return {
        ...category,
        columns: category.columns ? (JSON.parse(category.columns) as ICategoryColumn[]) : [],
    };
}

export default class InventoryService implements serviceBase<IInventory> {
    dao: InventoryDao

    constructor() {
        this.dao = new InventoryDao();
    }

    async create(item: IInventory): Promise<void> {
        if (!item) throw {
            date: new Date(),
            errorMSG: new Error("inventory item is required"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const newItem: IInventory = {
            category: item.category,
            categoryId: item.categoryId,
            description: item.description,
            quantity: item.quantity,
            serialNumber: item.serialNumber,
            fields: item.fields,
            createdAt: getCurrentDate(),
        };

        const errors = inventoryValidator(newItem)
            .filter(result => result.kind === "error")
            .map(result => result.errorMSG);
        if (errors.length > 0) throw errors;

        const fieldErrors = await this.validateItemFields(newItem);
        if (fieldErrors.length > 0) throw fieldErrors.map(message => ({
            date: new Date(),
            errorMSG: new Error(message),
            code: ErrorCodes.InvalidData,
        }) satisfies IError);

        await this.dao.create({
            ...newItem,
            fields: newItem.fields ? JSON.stringify(newItem.fields) : null,
        });
    }
    async update(where: KeyValuePair<IInventory>, ...values: KeyValuePair<IInventory>[]): Promise<void> {
        if (!where || values.length === 0) throw {
            date: new Date(),
            errorMSG: new Error("where clause and values are required"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const existing = (await this.dao.list(where))[0] as InventoryRow | undefined;
        if (!existing) throw {
            date: new Date(),
            errorMSG: new Error("cannot find inventory item to edit"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const updates = Object.fromEntries(values) as Partial<IInventory>;
        const updated: IInventory = {
            ...existing,
            ...updates,
            fields: updates.fields ?? (existing.fields ? JSON.parse(existing.fields) : undefined),
        };

        const errors = inventoryValidator(updated)
            .filter(result => result.kind === "error")
            .map(result => result.errorMSG);
        if (errors.length > 0) throw errors;

        const fieldErrors = await this.validateItemFields(updated);
        if (fieldErrors.length > 0) throw fieldErrors.map(message => ({
            date: new Date(),
            errorMSG: new Error(message),
            code: ErrorCodes.InvalidData,
        }) satisfies IError);

        await this.dao.update(where, ...values.map(([key, value]) =>
            (key === "fields" ? [key, value ? JSON.stringify(value) : null] : [key, value]) as unknown as KeyValuePair<IInventory>));
    }

    async delete(id: number): Promise<void> {
        if (!id) throw {
            date: new Date(),
            errorMSG: new Error("id is required"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const existing = (await this.dao.list(["id", id]))[0];
        if (!existing) throw {
            date: new Date(),
            errorMSG: new Error("cannot find inventory item to delete"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        await this.dao.delete(["id", id]);
    }
    async list(...args: any[]): Promise<IInventory[]> {
        const rows = (await this.dao.list(...args)) as InventoryRow[];
        return rows.map(row => ({
            ...row,
            fields: row.fields ? JSON.parse(row.fields) : undefined,
        }));
    }
    findOne(...args: KeyValuePair<IInventory>[]): Promise<IInventory | undefined> {
        throw new Error("Method not implemented.");
    }

    async createCategory(category: ICategory): Promise<void> {
        if (!category) throw {
            date: new Date(),
            errorMSG: new Error("category is required"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const newCategory: ICategory = {
            name: category.name,
            description: category.description,
            columns: category.columns,
        };

        const errors = categoryValidator(newCategory)
            .filter(result => result.kind === "error")
            .map(result => result.errorMSG);
        if (errors.length > 0) throw errors;

        await this.dao.createCategory({
            ...newCategory,
            columns: newCategory.columns ? JSON.stringify(newCategory.columns) : null,
        });
    }

    async listCategories(): Promise<ICategory[]> {
        const rows = (await this.dao.listCategories()) as CategoryRow[];
        return rows.map(parseCategoryColumns);
    }

    private async validateItemFields(item: Pick<IInventory, "categoryId" | "fields">): Promise<string[]> {
        const errors: string[] = [];
        const fields = item.fields ?? {};
        if (Object.keys(fields).length === 0) return errors;

        const category = (await this.listCategories()).find(c => c.id === item.categoryId);
        if (!category) return ["categoryId does not match an existing category"];

        const columns = category.columns ?? [];
        for (const [key, value] of Object.entries(fields)) {
            const column = columns.find(c => c.name === key);
            if (!column) {
                errors.push(`field "${key}" is not a column of category "${category.name}"`);
                continue;
            }
            if (column.type === "number" && (typeof value !== "number" || !Number.isFinite(value)))
                errors.push(`field "${key}" must be a number`);
            if (column.type === "string" && typeof value !== "string")
                errors.push(`field "${key}" must be a string`);
            if (column.type === "boolean" && typeof value !== "boolean")
                errors.push(`field "${key}" must be a boolean`);
        }

        return errors;
    }
}
