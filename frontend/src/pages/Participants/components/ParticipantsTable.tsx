import {useState} from "react";

import SmallPopUp from "../../../common/components/SmallPopUp";
import Table from "../../../common/components/Table";

import ParticipantPopUp from "./ParticipantPopUp";

import type {ITableColumn} from "../../../types/compontents/ITable";

import {IconDelete, IconEdit, IconInfo, IconAbsent, IconCalendarAfter, IconCalendarBefore} from "../../../assets";
import ParticipantsService from "../Participants.service";
import type IAccount from "../../../types/accounts/IAccount";
import type {IRoom} from "../../../types/floorPlans/IRoom";
import type {IParticipantWithSchedules} from "../../../types/compontents/IParticipant";
import Input from "../../../common/components/Input";
import type {IDateRange} from "../../../types/compontents/IDateRangePicker";
import Button from "../../../common/components/Button";
import type ISchedule from "../../../types/schedules/ISchedule";
import {compareDateSmallerThanOrEqual, fromShortDateString} from "../../../common/helperFunctions";
import type {KeyValuePair} from "../../../types/validation/keyvaluePair";

interface IParticipantsTable {
    filteredParticipants: (IParticipantWithSchedules & {checked: boolean})[];
    participants: IParticipantWithSchedules[];
    rooms: IRoom[];
    setParticipants: React.Dispatch<React.SetStateAction<IParticipantWithSchedules[]>>;
    setFilteredParticipants: (value: (IParticipantWithSchedules & {checked: boolean})[]) => void;
    checkBox?: true;
}

function ActionIcons(
    participant: IParticipantWithSchedules,
    onInfoClick: (participantAndAccount: [IParticipantWithSchedules, IAccount]) => void,
    onEditClick: (participantAndAccount: [IParticipantWithSchedules, IAccount]) => void,
    onDeleteClick: (participant: IParticipantWithSchedules) => void,
    onAbsentClick: (participant: IParticipantWithSchedules) => void,
) {
    const service: ParticipantsService = new ParticipantsService();

    return (
        <div className="flex flex-row gap-[10%]">
            <img
                onClick={async () =>
                    onInfoClick([
                        participant,
                        await service.findAccount(
                            ["firstname", participant.firstname],
                            ["lastname", participant.lastname],
                        ),
                    ])
                }
                src={IconInfo}
                className="shrink-0 cursor-pointer select-none [-webkit-user-drag:none]"
            />
            <img
                onClick={async () =>
                    onEditClick([
                        participant,
                        await service.findAccount(
                            ["firstname", participant.firstname],
                            ["lastname", participant.lastname],
                        ),
                    ])
                }
                src={IconEdit}
                className="shrink-0 cursor-pointer select-none [-webkit-user-drag:none]"
            />
            <img
                onClick={async () => onAbsentClick(participant)}
                src={IconAbsent}
                className="shrink-0 cursor-pointer select-none [-webkit-user-drag:none]"
            />
            <img
                onClick={async () => onDeleteClick(participant)}
                src={IconDelete}
                className="shrink-0 cursor-pointer select-none [-webkit-user-drag:none]"
            />
        </div>
    );
}

export default function ParticipantsTable({
    filteredParticipants,
    checkBox,
    setParticipants,
    setFilteredParticipants,
    participants,
    rooms,
}: IParticipantsTable) {
    const [infoParticipant, setInfoParticipant] = useState<[IParticipantWithSchedules, IAccount] | null>(null);
    const [editParticipant, setEditParticipant] = useState<[IParticipantWithSchedules, IAccount] | null>(null);
    const [absentParticipant, setAbsentParticipant] = useState<IParticipantWithSchedules | null>(null);
    const [deleteParticipant, setDeleteParticipant] = useState<IParticipantWithSchedules | null>(null);

    const [dateRange, setDateRange] = useState<IDateRange>({from: "", to: ""});

    const service: ParticipantsService = new ParticipantsService();

    const participantColumns: ITableColumn<IParticipantWithSchedules>[] = [
        {key: "firstname", label: "Naam"},
        {
            key: "lastname",
            label: "Achternaam",
            render: row => (row.prefix ? `${row.prefix} ${row.lastname}` : row.lastname),
        },
        {key: "organisation", label: "Organisatie"},
        {
            key: "active",
            label: "Actief",
            render: row => (row.active ? "Actief" : "Inactief"),
        },
        {key: "rfid", label: "RFID Tag"},
        {
            key: "clockedin",
            label: "Aanwezig",
            render: row => {
                const isPresent = row.clockedin === 1;
                const presenceColor = isPresent ? "text-(--color-green)" : "text-(--color-red)";

                return <div className={`font-semibold ${presenceColor}`}>{isPresent ? "Aanwezig" : "Afwezig"}</div>;
            },
        },
        {key: "financing", label: "Financiering"},
        {
            key: "acties",
            label: "Acties",
            copyable: false,
            sortable: false,
            render: row =>
                ActionIcons(row, setInfoParticipant, setEditParticipant, setDeleteParticipant, setAbsentParticipant),
        },
    ];

    return (
        <div className="flex-1 min-h-0">
            <Table
                name="participantsTable"
                columns={participantColumns}
                rows={filteredParticipants}
                setRows={setFilteredParticipants}
                rowKey="id"
                checkBox={checkBox}
            />

            {infoParticipant && (
                <ParticipantPopUp
                    mode="info"
                    participant={infoParticipant[0]}
                    participants={participants}
                    rooms={rooms}
                    account={infoParticipant[1]}
                    onClose={() => setInfoParticipant(null)}
                />
            )}

            {editParticipant && (
                <ParticipantPopUp
                    mode="edit"
                    participant={editParticipant[0]}
                    setParticipants={setParticipants}
                    participants={participants}
                    rooms={rooms}
                    account={editParticipant[1]}
                    onClose={() => setEditParticipant(null)}
                />
            )}

            {absentParticipant && (
                <SmallPopUp
                    title="Afwezig melden"
                    message={
                        <div className="flex flex-col h-full gap-y-6">
                            <div className="items-center">
                                <Input
                                    id="dateFrom"
                                    type="date"
                                    label="Van"
                                    required={true}
                                    labelClassName="opacity-50"
                                    value={dateRange.from}
                                    max={dateRange.to}
                                    icon={IconCalendarAfter}
                                    className={`px-3 py-2 bg-(--color-offwhite) rounded-lg
                                    shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-black)_5%,transparent)]`}
                                    iconClassName="right-3"
                                    onChange={from => setDateRange({...dateRange, from})}
                                />

                                <Input
                                    id="dateTo"
                                    type="date"
                                    label="Tot en met"
                                    labelClassName="opacity-50"
                                    value={dateRange.to}
                                    min={dateRange.from}
                                    icon={IconCalendarBefore}
                                    className={`px-3 py-2 bg-(--color-offwhite) rounded-lg
                                    shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-black)_5%,transparent)]`}
                                    iconClassName="right-3"
                                    onChange={to => setDateRange({...dateRange, to})}
                                />

                                <button
                                    onClick={() => setDateRange({from: "", to: ""})}
                                    className="mr-auto cursor-pointer">
                                    Reset
                                </button>
                            </div>

                            <div className="mt-auto">
                                <Button
                                    onClick={async () => {
                                        const newSchedules: ISchedule[] = [];
                                        const modifiedSchedules = absentParticipant.schedules.map(s => {
                                            if (
                                                !s.endDate ||
                                                (s.endDate &&
                                                    compareDateSmallerThanOrEqual(
                                                        s.endDate,
                                                        fromShortDateString(dateRange.from),
                                                    )) ||
                                                compareDateSmallerThanOrEqual(
                                                    s.startDate,
                                                    fromShortDateString(dateRange.to),
                                                )
                                            ) {
                                                if (dateRange.to) {
                                                    const startDate = fromShortDateString(dateRange.to);
                                                    startDate.setDate(startDate.getDate() + 1);
                                                    newSchedules.push({
                                                        ...s,
                                                        id: undefined,
                                                        name: `${s.name} na afwezigheid`,
                                                        startDate: startDate,
                                                        endDate: undefined,
                                                    });
                                                }
                                                const endDate = fromShortDateString(dateRange.from);
                                                endDate.setDate(endDate.getDate() - 1);
                                                return {...s, endDate: endDate} as ISchedule;
                                            }
                                            return s;
                                        });
                                        const absentSchedule: ISchedule = {
                                            name: `absentie ${dateRange.from} ${dateRange.to}`,
                                            startDate: fromShortDateString(dateRange.from),
                                            participant: absentParticipant.id,
                                        };
                                        if (dateRange.to) absentSchedule.endDate = fromShortDateString(dateRange.to);

                                        absentParticipant.schedules = modifiedSchedules.concat(newSchedules);
                                        await Promise.all([
                                            ...modifiedSchedules
                                                .map(s =>
                                                    service.updateScedule(
                                                        ["id", s.id],
                                                        ...(Object.entries(s) as KeyValuePair<ISchedule>[]),
                                                    ),
                                                )
                                                .concat(newSchedules.map(s => service.createScedule(s))),
                                            service.createScedule(absentSchedule),
                                        ]);
                                        absentParticipant.schedules.push(absentSchedule);

                                        if (absentSchedule.endDate)
                                            await service.updateParticipant(
                                                ["id", absentParticipant.id],
                                                [
                                                    "shortComments",
                                                    `Afwezig t/m ${absentSchedule.endDate.toLocaleDateString("nl-NL", {
                                                        day: "2-digit",
                                                        month: "2-digit",
                                                        year: "numeric",
                                                    })}`,
                                                ],
                                            );
                                        else
                                            await service.updateParticipant(
                                                ["id", absentParticipant.id],
                                                ["shortComments", `Afwezig voor onbepaalde tijd`],
                                            );

                                        setParticipants(
                                            participants.map(p => {
                                                if (p.id === absentParticipant.id) return {...absentParticipant};
                                                return p;
                                            }),
                                        );
                                        setAbsentParticipant(null);
                                        setDateRange({from: "", to: ""});
                                    }}>
                                    Afwezig melden
                                </Button>
                            </div>
                        </div>
                    }
                    confirmationButtons={[]}
                    onCancel={() => {
                        setAbsentParticipant(null);
                        setDateRange({from: "", to: ""});
                    }}></SmallPopUp>
            )}

            {deleteParticipant && (
                <SmallPopUp
                    title="Verwijderen"
                    message={`Weet je zeker dat je ${deleteParticipant.firstname} ${deleteParticipant.lastname} wil verwijderen?`}
                    onCancel={() => setDeleteParticipant(null)}
                    onConfirm={async () => {
                        const account = await service.findAccount(
                            ["firstname", deleteParticipant.firstname],
                            ["lastname", deleteParticipant.lastname],
                        );
                        await service.deleteAccount(account.id);
                        setDeleteParticipant(null);
                        await service.getParticipants().then(participants => {
                            service.getScedules().then(schedules => {
                                setParticipants(
                                    participants.map(p => {
                                        const schedule = schedules.filter(s => s.participant === p.id);
                                        return {...p, schedules: schedule};
                                    }),
                                );
                            });
                        });
                    }}
                />
            )}
        </div>
    );
}
