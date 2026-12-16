import { validatorFun } from "../common/functor";
import { ValidatorMap, validatorPipe, ValidatorTuple } from "../common/Validator";
import ICategory from "../types/inventory/ICategory";
import ICategoryColumn from "../types/inventory/ICategoryColumn";

const MAX_UNSIGNED_INT = 2 ** 32 - 1;

const validateIdOrUndefined = validatorFun<number | undefined>(value =>
    value === undefined || (Number.isInteger(value) && value > 0 && value <= MAX_UNSIGNED_INT));
const validateName = validatorFun<string>(value => typeof value === "string" && value.trim().length > 0 && value.length <= 255);
const validateDescription = validatorFun<string | null | undefined>(value =>
    value === undefined || value === null || typeof value === "string");
const validateColumns = validatorFun<ICategoryColumn[] | undefined>(value => {
    if (value === undefined) return true;
    if (!Array.isArray(value)) return false;
    const names = new Set<string>();
    return value.every(column => {
        if (typeof column !== "object" || column === null) return false;
        if (typeof column.name !== "string" || column.name.trim().length === 0 || column.name.length > 255) return false;
        if (!["string", "number", "boolean"].includes(column.type)) return false;
        if (names.has(column.name)) return false;
        names.add(column.name);
        return true;
    });
});

export const categoryValidatorFunctors: ValidatorMap<ICategory> = {
    id: [validateIdOrUndefined, "id must be a positive integer"],
    name: [validateName, "name cannot be empty or above 255 chars"],
    description: [validateDescription, "description must be a string"],
    columns: [validateColumns, "columns must be unique named columns of type string, number or boolean"],
};

export function categoryValidator(category: ICategory) {
    const mappedValidators = (Object.keys(categoryValidatorFunctors) as Array<keyof ICategory>).map(key =>
        [key, categoryValidatorFunctors[key][0], categoryValidatorFunctors[key][1]] as ValidatorTuple<ICategory>);
    return validatorPipe(category, ...mappedValidators);
}
