import { validatorFun } from "../common/functor";
import { ValidatorMap, validatorPipe, validatorPipePartial, ValidatorTuple } from "../common/Validator";
import ISchedule from "../types/schedules/ISchedule";
import { validateDate, validateLenBelow100, validateNotNegativeNumber, validateNumberUndefined, validatePositiveNumber, validateStringNotEmpty } from "./globalValidators";

const validateScheduleDate = validatorFun<string>(value => typeof value === "string" && validateDate(value)[1]);
const validateOptionalDate = validatorFun<string | null | undefined>(value => value == null || validateScheduleDate(value)[1]);
const validateNegative1 = validatorFun<number>(value => value === -1);
const validateNumberNullOrUndefined = validatorFun<number | null | undefined>(value => value === null || value === undefined);

export const scheduleValidatorFunctors: ValidatorMap<ISchedule> = {
    id: [validateNumberUndefined.or(validateNotNegativeNumber), "id must be a positive integer"],
    name: [validateStringNotEmpty.and(validateLenBelow100), "name cannot be empty or above 100 chars"],
    startDate: [validateScheduleDate, "startDate must be a valid date in YYYY-MM-DD HH:mm:ss format"],
    participant: [validateNotNegativeNumber, "participant must be a positive integer"],
    endDate: [validateOptionalDate, "endDate must be a valid date in YYYY-MM-DD HH:mm:ss format"],
    monMorning: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "monMorning must be a positive workplace id or null or -1"],
    monEvening: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "monEvening must be a positive workplace id or null or -1"],
    thuesMorning: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "thuesMorning must be a positive workplace id or null or -1"],
    thuesEvening: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "thuesEvening must be a positive workplace id or null or -1"],
    wedMorning: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "wedMorning must be a positive workplace id or null or -1"],
    wedEvening: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "wedEvening must be a positive workplace id or null or -1"],
    thursMorning: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "thursMorning must be a positive workplace id or null or -1"],
    thursEvening: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "thursEvening must be a positive workplace id or null or -1"],
    friMorning: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "friMorning must be a positive workplace id or null or -1"],
    friEvening: [validateNumberNullOrUndefined.or(validatePositiveNumber).or(validateNegative1), "friEvening must be a positive workplace id or null or -1"],
};

export function scheduleValidator(schedule: ISchedule) {
    const mappedValidators = (Object.keys(scheduleValidatorFunctors) as Array<keyof ISchedule>).map(key =>
        [key, scheduleValidatorFunctors[key][0], scheduleValidatorFunctors[key][1]] as ValidatorTuple<ISchedule>);
    const results = validatorPipe(schedule, ...mappedValidators);

    return results;
}

export function partialScheduleValidator(schedule: Partial<ISchedule>, mappedValidators: ValidatorTuple<ISchedule>[]) {
    return validatorPipePartial(schedule, ...mappedValidators);
}
