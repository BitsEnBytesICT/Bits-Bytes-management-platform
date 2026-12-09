import { validatorFun } from "../common/functor";
import { ValidatorMap, validatorPipe, ValidatorTuple } from "../common/Validator";
import IInventory from "../types/inventory/IInventory";
import { validateDateOrUndefined } from "./globalValidators";

const MAX_UNSIGNED_INT = 2 ** 32 - 1;

const validateId = validatorFun<number>(value => Number.isInteger(value) && value > 0 && value <= MAX_UNSIGNED_INT);
const validateIdOrUndefined = validatorFun<number | undefined>(value => value === undefined || validateId(value)[1]);
const validateCategory = validatorFun<string>(value => typeof value === "string" && value.trim().length > 0 && value.length <= 255);
const validateDescription = validatorFun<string>(value => typeof value === "string");
const validateQuantity = validatorFun<number>(value => Number.isInteger(value) && value >= 0 && value <= MAX_UNSIGNED_INT);
const validateSerialNumber = validatorFun<string>(value => typeof value === "string" && value.length <= 255);
const validateFields = validatorFun<Record<string, string | number | boolean> | undefined>(value => {
    if (value === undefined) return true;
    if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
    return Object.entries(value).every(
        ([key, fieldValue]) =>
            key.trim().length > 0 && ["string", "number", "boolean"].includes(typeof fieldValue));
});

export const inventoryValidatorFunctors: ValidatorMap<IInventory> = {
    id: [validateIdOrUndefined, "id must be a positive integer"],
    category: [validateCategory, "category cannot be empty or above 255 chars"],
    categoryId: [validateId, "categoryId must be a positive integer"],
    description: [validateDescription, "description must be a string"],
    quantity: [validateQuantity, "quantity must be a non-negative integer"],
    serialNumber: [validateSerialNumber, "serialNumber must be a string of at most 255 chars"],
    fields: [validateFields, "fields must be an object with string, number or boolean values"],
    createdAt: [validateDateOrUndefined, "createdAt must be a valid date in YYYY-MM-DD HH:mm:ss format"],
};

export function inventoryValidator(item: IInventory) {
    const mappedValidators = (Object.keys(inventoryValidatorFunctors) as Array<keyof IInventory>).map(key =>
        [key, inventoryValidatorFunctors[key][0], inventoryValidatorFunctors[key][1]] as ValidatorTuple<IInventory>);
    return validatorPipe(item, ...mappedValidators);
}
