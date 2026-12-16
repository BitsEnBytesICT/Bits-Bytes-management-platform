import type ICategoryColumn from "./ICategoryColumn";

export default interface ICategory {
    id?: number;
    name: string;
    description?: string | null;
    columns?: ICategoryColumn[];
}
