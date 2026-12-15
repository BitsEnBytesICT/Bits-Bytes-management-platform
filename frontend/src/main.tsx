import {useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter, useNavigate} from "react-router-dom";

import Navigation from "./layout/navigation/Navigation";
import MainBody from "./layout/mainBody/mainBody";

import {LogoDefault} from "./assets";

import "./index.css";
import http from "./common/http";
import type IAccount from "./types/accounts/IAccount";
import type {PermissionsList} from "./types/accounts/accountTypes";

function Mobile() {
    return (
        <div className="p-8 flex flex-col gap-8 items-center justify-center h-screen text-center bg-(--color-offwhite)">
            <img
                alt="Bits & Bytes"
                src={LogoDefault}
                className="shrink-0 self-center overflow-y-hidden h-[110px] select-none [-webkit-user-drag:none]"
            />

            <p className="text-[18px] font-medium text-(--color-offblack)">
                Bits & Bytes Management is nog niet geoptimaliseerd voor mobiele apparaten.
            </p>
        </div>
    );
}

function App() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 800);
    const [currentAccountType, setCurrentAccountType] = useState<PermissionsList>();

    const navigate = useNavigate();

    useEffect(() => {
        const isVerified = async () => {
            if ((await http("/api/verify", "POST")).status !== 200) {
                navigate("/login");
                return;
            } else {
                const account: IAccount = await (await http("/api/account/current", "GET")).json();
                setCurrentAccountType(account.type);
            }
        };

        isVerified();

        const mediaQuery = window.matchMedia("(max-width: 799px)");
        const updateIsMobile = () => setIsMobile(mediaQuery.matches);
        updateIsMobile();
        mediaQuery.addEventListener("change", updateIsMobile);

        return () => {
            mediaQuery.removeEventListener("change", updateIsMobile);
        };
    }, []);

    if (isMobile) return <Mobile />;

    return (
        <>
            <MainBody
                setIsOpen={setIsOpen}
                currentAccountType={currentAccountType}
                setCurrentAccountType={setCurrentAccountType}
            />
            {currentAccountType && (
                <Navigation isOpen={isOpen} setIsOpen={setIsOpen} currentAccountType={currentAccountType} />
            )}
        </>
    );
}

createRoot(document.getElementById("root")!).render(
    <BrowserRouter>
        <App />
    </BrowserRouter>,
);
