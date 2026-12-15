import Table from "../../../common/components/Table";
import type {ITableColumn} from "../../../types/compontents/ITable";
import {IconInfo} from "../../../assets";

// interface IServer {
//     id: number;
//     hostname: string;
//     ipAdres: string;
//     version: string;
//     schijfruimteGebruikt: number;
//     schijfruimteTotaal: number;
//     onlineStatus: number;
// }

// const dummyData = [
//     {
//         id: "1",
//         hostname: "Server 1",
//         ipAdres: "128.0.0.1",
//         version: "windows 98",
//         schijfruimteGebruikt: "22",
//         schijfruimteTotaal: "100",
//         onlineStatus: 1,
//     },
//     {
//         id: "2",
//         hostname: "Server 2",
//         ipAdres: "128.0.0.2",
//         version: "windows 95",
//         schijfruimteGebruikt: "37",
//         schijfruimteTotaal: "60",
//         onlineStatus: 0,
//     },
// ];

interface IAccounts {
    id: number;
    firstName: string;
    lastName: string;
    made: string;
    username: string;
    pwShown: boolean;
    accountType: string;
}

const dummyAccountData = [
    {
        id: "1",
        firstName: "Peter",
        lastName: "Pan",
        made: "26-10-2001",
        username: "Peter",
        password: "1234",
        pwShown: false,
        accountType: "Admin",
    },
    {
        id: "2",
        firstName: "Jan",
        lastName: "Smit",
        made: "10-10-2022",
        username: "Jan S",
        password: "6544",
        pwShown: false,
        accountType: "Gebruiker",
    },
    {
        id: "3",
        firstName: "Hans",
        lastName: "Kazan",
        made: "09-12-2025",
        username: "Hans",
        password: "fdasd",
        pwShown: false,
        accountType: "Gebruiker",
    },
];

import {useState, useEffect} from "react";

const PasswordCell = ({password, initialShown = false}: {password: string; initialShown?: boolean}) => {
    const [isShown, setIsShown] = useState(initialShown);

    useEffect(() => {
        // Als isShown true wordt, start een timer van 3000ms (3 seconden)
        if (!isShown) return;

        const timer = setTimeout(() => {
            setIsShown(false);
        }, 3000);

        // Ruimt de timer netjes op als je tussentijds de pagina verlaat
        return () => clearTimeout(timer);
    }, [isShown]);

    return (
        <div className="flex justify-center gap-6">
            <span>{isShown ? password : "hidden"}</span>
            <button
                type="button"
                onClick={() => setIsShown(true)}
                className="cursor-pointer focus:outline-none"
                title="Toon wachtwoord voor 3 seconden">
                <img src={IconInfo} alt="Toon wachtwoord" className="w-4 h-4" />
            </button>
        </div>
    );
};

export default function IctAccountTable({setServerOnline}: any) {
    const displayRows = dummyAccountData as any;
    const accountColumns: ITableColumn<IAccounts>[] = [
        {key: "firstName", label: "Voornaam"},
        {key: "lastName", label: "Achternaam"},
        {key: "made", label: "Aangemaakt op"},
        {key: "username", label: "Gebruikersnaam"},
        {
            key: "password",
            label: "Wachtwoord",
            render: row => {
                const password = (row as any).password;
                const initialShown = Boolean((row as any).pwShown);

                return <PasswordCell password={password} initialShown={initialShown} />;
            },
        },
        {
            key: "accountType",
            label: "Account type",
            render: row => {
                const isAdmin = (row as any).accountType === "Admin";
                const AccountColor = isAdmin ? "text-(--color-green)" : "text-(--color-blue)";

                return <div className={`font-semibold ${AccountColor}`}>{isAdmin ? "Admin" : "Gebruiker"}</div>;
            },
        },
        // {
        //     key: "schijfruimte",
        //     label: "schijfruimte",
        //     render: (row: any) => {
        //         return (
        //             <div className="flex flex-wrap">
        //                 {`${row.schijfruimteGebruikt} / ${row.schijfruimteTotaal} GB
        //                 (${Math.round((row.schijfruimteGebruikt / row.schijfruimteTotaal) * 100)}%)`}
        //             </div>
        //         );
        //     },
        // },
    ];
    return (
        <div className="max-h-120">
            <Table
                name="Accounts"
                columns={accountColumns}
                rows={displayRows}
                setRows={setServerOnline}
                checkBox={false}
                rowKey="id"
            />
        </div>
    );
}
