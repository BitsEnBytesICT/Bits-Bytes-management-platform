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

        Object.assign(originalSchedule, Object.fromEntries(values));
        const schedules = await this.list();
        const overlappingSchedules = schedules.filter((s) => 
            (!s.endDate || compareDateSmallerThanOrEqual(fromDateString(originalSchedule.startDate), fromDateString(s.endDate))) && 
        (!originalSchedule.endDate || compareDateSmallerThanOrEqual(fromDateString(s.startDate), fromDateString(originalSchedule.endDate))) &&
        ((originalSchedule.participant === s.participant && 
        ((s.monMorning && originalSchedule.monMorning) ||
        (s.monEvening && originalSchedule.monEvening) ||
        (s.thuesMorning && originalSchedule.thuesMorning) ||
        (s.thuesEvening && originalSchedule.thuesEvening) ||
        (s.wedMorning && originalSchedule.wedMorning) ||
        (s.wedEvening && originalSchedule.wedEvening) ||
        (s.thursMorning && originalSchedule.thursMorning) ||
        (s.thursEvening && originalSchedule.thursEvening) ||
        (s.friMorning && originalSchedule.friMorning) ||
        (s.friEvening && originalSchedule.friEvening))) || 

        (originalSchedule.participant !== s.participant && 
        (((s.monMorning !== -1 || originalSchedule.monMorning !== -1) && s.monMorning && s.monMorning === originalSchedule.monMorning) ||
        ((s.monEvening !== -1 || originalSchedule.monEvening !== -1) && s.monEvening && s.monEvening === originalSchedule.monEvening) ||
        ((s.thuesMorning !== -1 || originalSchedule.thuesMorning !== -1) && s.thuesMorning && s.thuesMorning === originalSchedule.thuesMorning) ||
        ((s.thuesEvening !== -1 || originalSchedule.thuesEvening !== -1) && s.thuesEvening && s.thuesEvening === originalSchedule.thuesEvening) ||
        ((s.wedMorning !== -1 || originalSchedule.wedMorning !== -1) && s.wedMorning && s.wedMorning === originalSchedule.wedMorning) ||
        ((s.wedEvening !== -1 || originalSchedule.wedEvening !== -1) && s.wedEvening && s.wedEvening === originalSchedule.wedEvening) ||
        ((s.thursMorning !== -1 || originalSchedule.thursMorning !== -1) && s.thursMorning && s.thursMorning === originalSchedule.thursMorning) ||
        ((s.thursEvening !== -1 || originalSchedule.thursEvening !== -1) && s.thursEvening && s.thursEvening === originalSchedule.thursEvening) ||
        ((s.friMorning !== -1 || originalSchedule.friMorning !== -1) && s.friMorning && s.friMorning === originalSchedule.friMorning) ||
        ((s.friEvening !== -1 || originalSchedule.friEvening !== -1) && s.friEvening && s.friEvening === originalSchedule.friEvening)))));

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
