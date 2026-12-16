import {useEffect, useState} from "react";

import DateTimeDisplay from "../../common/components/DateTimeDisplay";
import Card from "../../common/components/Card";
import FloorPlans from "../../common/components/floorplans/FloorPlans";
import Shortcuts from "../../common/components/Shortcuts/Shortcuts";
import Calendar from "../../common/components/Calendar/Calendar";
import SmallButton from "../../common/components/SmallButton";

import SupportDashboardTable from "./components/SupportDashboardTable";

import ParticipantPopUp from "../Participants/components/ParticipantPopUp";

import FloorplansPopUp from "../../common/components/floorplans/FloorplansPopUp";

import SupportDashboardService from "./SupportDashboard.service";

import type {IRoom} from "../../types/floorPlans/IRoom";

import {IconAddUser, IconExport} from "../../assets";

import {type IParticipant, type IParticipantWithSchedules} from "../../types/compontents/IParticipant";
import {type IWorkplace} from "../../types/floorPlans/IWorkplace";
import {downloadPDF} from "../../common/buildPDF";
import AttendanceExportPDF from "./components/AttendancesPDF";
import {scheduleFieldsByDay} from "../../types/schedules/ISchedule";
import Tabs from "../../common/components/Tabs";
import {compareDateBiggerThan} from "../../common/helperFunctions";

export default function SupportDashboard() {
    const [totalParticipants, setTotalParticipants] = useState(0);
    const [presentParticipants, setPresentParticipants] = useState<IParticipantWithSchedules[]>([]);
    const [participants, setParticipants] = useState<IParticipantWithSchedules[]>([]);
    const [rooms, setRooms] = useState<IRoom[]>([]);
    const [isAddParticipantShown, setIsAddParticipantShown] = useState(false);
    const [clockedin, setClockedin] = useState(0);
    const [workplaces, setWorkplaces] = useState<IWorkplace[]>([]);
    const [currentDay, setCurrentDay] = useState(undefined);

    const [morningParticipants, setMorningParticipants] = useState<IParticipant[]>([]);
    const [afternoonParticipants, setAfternoonParticipants] = useState<IParticipant[]>([]);
    const [fullDayParticipants, setFullDayParticipants] = useState<IParticipant[]>([]);

    useEffect(() => {
        if (currentDay === undefined) return;
        const service = new SupportDashboardService();

        const getData = async () => {
            await service.getTotalParticipants().then(setTotalParticipants);

            const presentParticipantsTemp = [];
            const morningParticipantsTemp = [];
            const afternoonParticipantsTemp = [];
            const fullDayParticipantsTemp = [];
            await service.getParticipants().then(participants => {
                service.getScedules().then(schedules => {
                    setParticipants(
                        participants.map(p => {
                            const schedule = schedules.filter(s => s.participant === p.id);
                            const activeSchedule = schedule.filter(
                                s =>
                                    ((s.endDate && compareDateBiggerThan(s.endDate, new Date())) || !s.endDate) &&
                                    (s[scheduleFieldsByDay[currentDay * 2][0]] ||
                                        s[scheduleFieldsByDay[currentDay * 2 + 1][0]]),
                            );

                            if (
                                activeSchedule.length > 0 &&
                                (activeSchedule[0][scheduleFieldsByDay[currentDay * 2][0]] ||
                                    activeSchedule[0][scheduleFieldsByDay[currentDay * 2 + 1][0]])
                            )
                                presentParticipantsTemp.push({...p, schedules: schedule});

                            if (
                                activeSchedule.length > 0 &&
                                activeSchedule[0][scheduleFieldsByDay[currentDay * 2][0]] &&
                                activeSchedule[0][scheduleFieldsByDay[currentDay * 2 + 1][0]]
                            )
                                fullDayParticipantsTemp.push(p);
                            else if (
                                activeSchedule.length > 0 &&
                                activeSchedule[0][scheduleFieldsByDay[currentDay * 2][0]]
                            )
                                morningParticipantsTemp.push(p);
                            else if (
                                activeSchedule.length > 0 &&
                                activeSchedule[0][scheduleFieldsByDay[currentDay * 2 + 1][0]]
                            )
                                afternoonParticipantsTemp.push(p);
                            return {...p, schedules: schedule};
                        }),
                    );

                    setPresentParticipants(presentParticipantsTemp);
                    setMorningParticipants(morningParticipantsTemp);
                    setAfternoonParticipants(afternoonParticipantsTemp);
                    setFullDayParticipants(fullDayParticipantsTemp);
                });
            });
            await service.getWorkplaces().then(setWorkplaces);
            await service.getRooms().then(setRooms);
            await service.getClockedinParticipants().then(setClockedin);
        };

        Promise.all([getData()]);
    }, [currentDay]);

    useEffect(() => {
        const day = new Date().getDay() - 1;
        if (day > 4 || day < 0) setCurrentDay(0);
        else setCurrentDay(day);
    }, []);

    return (
        <>
            <div className="flex flex-col gap-25">
                <div className="flex flex-row justify-between">
                    <div className="flex flex-col gap-6">
                        <div className="text-[22px] font-semibold text-(--color-darkblue)">Dashboard</div>

                        <DateTimeDisplay />
                    </div>

                    <div className="flex flex-row gap-8 min-[1000px]:gap-16">
                        <Card title="Deelnemers aanwezig:" value={clockedin} />
                        <Card title="Deelnemers totaal:" value={totalParticipants} />
                    </div>
                </div>

                <Shortcuts />

                <div className="flex flex-col gap-4">
                    <div className="flex flex-row gap-6 justify-end">
                        <div className="flex flex-row gap-6 mr-auto self-start">
                            <SmallButton
                                icon={<img className="select-none [-webkit-user-drag:none]" src={IconAddUser} />}
                                label="Deelnemer toevoegen"
                                onClick={() => setIsAddParticipantShown(true)}
                            />

                            <SmallButton
                                label="Exporteer"
                                icon={<img className="select-none [-webkit-user-drag:none]" src={IconExport} />}
                                active={false}
                                onClick={async () =>
                                    await downloadPDF(
                                        <AttendanceExportPDF
                                            morningParticipants={morningParticipants}
                                            afternoonParticipants={afternoonParticipants}
                                            fullDayParticipants={fullDayParticipants}
                                        />,
                                        "aanwezigheidsplanning-export.pdf",
                                    )
                                }
                            />
                        </div>

                        <Tabs
                            tabs={["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"]}
                            active={currentDay}
                            onChange={value => {
                                setCurrentDay(value);
                            }}
                        />
                    </div>

                    <div>
                        <SupportDashboardTable
                            participants={presentParticipants}
                            setParticipants={setPresentParticipants}
                            workplaces={workplaces}
                            currentDay={currentDay}
                        />
                    </div>
                </div>

                <Calendar />

                <FloorPlans
                    rooms={rooms}
                    participants={participants}
                    PopUpContent={FloorplansPopUp}
                    setParticipants={setParticipants}
                    workplaces={workplaces}
                />
            </div>

            {isAddParticipantShown && (
                <ParticipantPopUp
                    mode="add"
                    participants={participants}
                    rooms={rooms}
                    setParticipants={setParticipants}
                    onClose={() => setIsAddParticipantShown(false)}
                />
            )}
        </>
    );
}
