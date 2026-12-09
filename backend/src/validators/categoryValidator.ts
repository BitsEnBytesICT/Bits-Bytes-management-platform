import { validatorFun } from "../common/functor";
import { ValidatorMap, validatorPipe, ValidatorTuple } from "../common/Validator";
import ICategory from "../types/inventory/ICategory";

const MAX_UNSIGNED_INT = 2 ** 32 - 1;

const validateIdOrUndefined = validatorFun<number | undefined>(value =>
    value === undefined || (Number.isInteger(value) && value > 0 && value <= MAX_UNSIGNED_INT));
const validateName = validatorFun<string>(value => typeof value === "string" && value.trim().length > 0 && value.length <= 255);
const validateDescription = validatorFun<string | null | undefined>(value =>
    value === undefined || value === null || typeof value === "string");

export const categoryValidatorFunctors: ValidatorMap<ICategory> = {
    id: [validateIdOrUndefined, "id must be a positive integer"],
    name: [validateName, "name cannot be empty or above 255 chars"],
    description: [validateDescription, "description must be a string"],
};

export function categoryValidator(category: ICategory) {
    const mappedValidators = (Object.keys(categoryValidatorFunctors) as Array<keyof ICategory>).map(key =>
        [key, categoryValidatorFunctors[key][0], categoryValidatorFunctors[key][1]] as ValidatorTuple<ICategory>);
    return validatorPipe(category, ...mappedValidators);
}
