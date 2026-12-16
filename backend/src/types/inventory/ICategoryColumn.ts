export type CategoryColumnType = "string" | "number" | "boolean";

export default interface ICategoryColumn {
    name: string;
    type: CategoryColumnType;
}
