import { compareDateBiggerThanOrEqual, compareDateSmallerThan, compareDateSmallerThanOrEqual, fromDateString } from "../../common/dateFunctions";
import serviceBase from "../../common/serviceBase";
import { KeyValuePair, ValidatorTuple } from "../../common/Validator";
import { ErrorCodes } from "../../types/error/ErrorCodes";
import IError from "../../types/error/IError";
import ISchedule from "../../types/schedules/ISchedule";
import { partialScheduleValidator, scheduleValidator, scheduleValidatorFunctors } from "../../validators/scheduleValidator";
import ParticipantService from "../participants/participants.service";
import ScheduleDao from "./schedules.dao";

export default class ScheduleService implements serviceBase<ISchedule> {
    dao: ScheduleDao;
    private participantService: ParticipantService;

    constructor() {
        this.dao = new ScheduleDao();
        this.participantService = new ParticipantService();
    }

    async findOne(...where: KeyValuePair<ISchedule>[]): Promise<ISchedule | undefined> {
        return await this.dao.findOne(...where);
    }

    async list(...where: KeyValuePair<ISchedule>[]): Promise<ISchedule[]> {
        return await this.dao.list(...where);
    }

    async create(schedule: ISchedule): Promise<void> {
        if (!schedule) throw {
            date: new Date(),
            errorMSG: new Error("schedule is required"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        const errors = scheduleValidator(schedule)
            .filter(result => result.kind === "error")
            .map(result => result.errorMSG);
        if (errors.length > 0) throw errors;

        const schedules = await this.list();
        const overlappingSchedules = schedules.filter((s) => 
            (!s.endDate || compareDateSmallerThanOrEqual(fromDateString(schedule.startDate), fromDateString(s.endDate))) && 
        (!schedule.endDate || compareDateSmallerThanOrEqual(fromDateString(s.startDate), fromDateString(schedule.endDate))) &&
        ((schedule.participant === s.participant && 
        ((s.monMorning && schedule.monMorning) ||
        (s.monEvening && schedule.monEvening) ||
        (s.thuesMorning && schedule.thuesMorning) ||
        (s.thuesEvening && schedule.thuesEvening) ||
        (s.wedMorning && schedule.wedMorning) ||
        (s.wedEvening && schedule.wedEvening) ||
        (s.thursMorning && schedule.thursMorning) ||
        (s.thursEvening && schedule.thursEvening) ||
        (s.friMorning && schedule.friMorning) ||
        (s.friEvening && schedule.friEvening))) || 

        (schedule.participant !== s.participant && 
        (((s.monMorning !== -1 || schedule.monMorning !== -1) && s.monMorning && s.monMorning === schedule.monMorning) ||
        ((s.monEvening !== -1 || schedule.monEvening !== -1) && s.monEvening && s.monEvening === schedule.monEvening) ||
        ((s.thuesMorning !== -1 || schedule.thuesMorning !== -1) && s.thuesMorning && s.thuesMorning === schedule.thuesMorning) ||
        ((s.thuesEvening !== -1 || schedule.thuesEvening !== -1) && s.thuesEvening && s.thuesEvening === schedule.thuesEvening) ||
        ((s.wedMorning !== -1 || schedule.wedMorning !== -1) && s.wedMorning && s.wedMorning === schedule.wedMorning) ||
        ((s.wedEvening !== -1 || schedule.wedEvening !== -1) && s.wedEvening && s.wedEvening === schedule.wedEvening) ||
        ((s.thursMorning !== -1 || schedule.thursMorning !== -1) && s.thursMorning && s.thursMorning === schedule.thursMorning) ||
        ((s.thursEvening !== -1 || schedule.thursEvening !== -1) && s.thursEvening && s.thursEvening === schedule.thursEvening) ||
        ((s.friMorning !== -1 || schedule.friMorning !== -1) && s.friMorning && s.friMorning === schedule.friMorning) ||
        ((s.friEvening !== -1 || schedule.friEvening !== -1) && s.friEvening && s.friEvening === schedule.friEvening)))));

        if (overlappingSchedules.length > 0) {
            throw {
                date: new Date(),
                errorMSG: new Error(`schedule overlaps with: ${overlappingSchedules.flatMap((s) => s.name)}`),
                code: ErrorCodes.InvalidData,
            } satisfies IError
        }

        const participant = await this.participantService.findOne(["id", schedule.participant]);
        if (!participant) throw {
            date: new Date(),
            errorMSG: new Error("participant not found"),
            code: ErrorCodes.InvalidData,
        } satisfies IError;

        await this.dao.create(schedule);
    }

    async update(where: KeyValuePair<ISchedule>, ...values: KeyValuePair<ISchedule>[]) {
        if (!where || !values) throw {
            date: new Date(),
            errorMSG: new Error("where clause and values are required"),
            code: ErrorCodes.InvalidData
        } satisfies IError

        const validatorFunctors = values.map((item) => 
            [item[0], scheduleValidatorFunctors[item[0]][0], scheduleValidatorFunctors[item[0]][1]] as ValidatorTuple<ISchedule>);

        const validationResult = partialScheduleValidator(Object.fromEntries(values), validatorFunctors);
        const errors = validationResult.filter((r) => r.kind === "error").map((r) => r.errorMSG);
        if (errors.length > 0) throw errors;

        const originalSchedule = await this.findOne(where);
        if (!originalSchedule)  {
            throw {
                date: new Date(),
                errorMSG: new Error(`cannot find the original schedule`),
                code: ErrorCodes.InvalidData,
            } satisfies IError
        }

        const newSchedule: ISchedule = {...{
            startDate: originalSchedule.startDate,
            endDate: originalSchedule.endDate,
            name: originalSchedule.name,
            participant: originalSchedule.participant
        }, ...Object.fromEntries(values)}
        const schedules = await this.list();
        const overlappingSchedules = schedules.filter((s) => 
            (!s.endDate || compareDateSmallerThanOrEqual(fromDateString(newSchedule.startDate), fromDateString(s.endDate))) && 
        (!newSchedule.endDate || compareDateSmallerThanOrEqual(fromDateString(s.startDate), fromDateString(newSchedule.endDate))) &&
        ((newSchedule.participant === s.participant && 
        ((s.monMorning && s.monMorning === newSchedule.monMorning) ||
        (s.monEvening && s.monEvening === newSchedule.monEvening) ||
        (s.thuesMorning && s.thuesMorning === newSchedule.thuesMorning) ||
        (s.thuesEvening && s.thuesEvening === newSchedule.thuesEvening) ||
        (s.wedMorning && s.wedMorning === newSchedule.wedMorning) ||
        (s.wedEvening && s.wedEvening === newSchedule.wedEvening) ||
        (s.thursMorning && s.thursMorning === newSchedule.thursMorning) ||
        (s.thursEvening && s.thursEvening === newSchedule.thursEvening) ||
        (s.friMorning && s.friMorning === newSchedule.friMorning) ||
        (s.friEvening && s.friEvening === newSchedule.friEvening))) || 

        (newSchedule.participant !== s.participant && 
        (((s.monMorning !== -1 || newSchedule.monMorning !== -1) && s.monMorning && s.monMorning === newSchedule.monMorning) ||
        ((s.monEvening !== -1 || newSchedule.monEvening !== -1) && s.monEvening && s.monEvening === newSchedule.monEvening) ||
        ((s.thuesMorning !== -1 || newSchedule.thuesMorning !== -1) && s.thuesMorning && s.thuesMorning === newSchedule.thuesMorning) ||
        ((s.thuesEvening !== -1 || newSchedule.thuesEvening !== -1) && s.thuesEvening && s.thuesEvening === newSchedule.thuesEvening) ||
        ((s.wedMorning !== -1 || newSchedule.wedMorning !== -1) && s.wedMorning && s.wedMorning === newSchedule.wedMorning) ||
        ((s.wedEvening !== -1 || newSchedule.wedEvening !== -1) && s.wedEvening && s.wedEvening === newSchedule.wedEvening) ||
        ((s.thursMorning !== -1 || newSchedule.thursMorning !== -1) && s.thursMorning && s.thursMorning === newSchedule.thursMorning) ||
        ((s.thursEvening !== -1 || newSchedule.thursEvening !== -1) && s.thursEvening && s.thursEvening === newSchedule.thursEvening) ||
        ((s.friMorning !== -1 || newSchedule.friMorning !== -1) && s.friMorning && s.friMorning === newSchedule.friMorning) ||
        ((s.friEvening !== -1 || newSchedule.friEvening !== -1) && s.friEvening && s.friEvening === newSchedule.friEvening)))));

        if (overlappingSchedules.length > 0) {
            throw {
                date: new Date(),
                errorMSG: new Error(`schedule overlaps with: ${overlappingSchedules.flatMap((s) => s.name)}`),
                code: ErrorCodes.InvalidData,
            } satisfies IError
        }

        await this.dao.update(where, ...values);
    }

    async delete(id: number) {
        await this.dao.delete(["id", id]);
    }
}
