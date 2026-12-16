import {NavLink, useLocation, useNavigate} from "react-router-dom";

import http from "../../common/http";

import {navigationItemsMenu, navigationItemsIT, navigationItemsAccount} from "./Navigation.config";

import type {INavigationItem} from "../../types/navigation/INavigation";

import {ShapeLeft, ShapeRight, ButtonMenu, LogoWhite} from "../../assets";
import {useEffect, useState} from "react";

export default function Navigation({isOpen, setIsOpen, currentAccountType}) {
    const [navigationItemsMenuFiltered, setNavigationItemsMenuFiltered] = useState<INavigationItem[]>([]);
    const [navigationItemsITFiltered, setNavigationItemsITFiltered] = useState<INavigationItem[]>([]);
    const [navigationItemsAccountFiltered, setNavigationItemsAccountFiltered] = useState<INavigationItem[]>([]);

    const location = useLocation();
    const navigate = useNavigate();
    const isLoginPage = location.pathname === "/login";
    const isNavOpen = isOpen && !isLoginPage;
    let canHover = window.matchMedia("(hover: hover)").matches;

    window.matchMedia("(hover: hover)").addEventListener("change", event => (canHover = event.matches));

    const versionNumber =
        import.meta.env.VITE_FRONTEND_SNAPSHOT_VERSION && Number(import.meta.env.VITE_FRONTEND_SNAPSHOT_VERSION) > 0
            ? `${import.meta.env.VITE_FRONTEND_VERSION}-snapshot-${import.meta.env.VITE_FRONTEND_SNAPSHOT_VERSION}`
            : import.meta.env.VITE_FRONTEND_VERSION;

    const logout = async (): Promise<void> => {
        await http("/api/logout", "POST");
        navigate("/login");
    };

    useEffect(() => {
        if (!currentAccountType) return;
        setNavigationItemsMenuFiltered(navigationItemsMenu.filter(item => item.roles.includes(currentAccountType)));
        setNavigationItemsITFiltered(navigationItemsIT.filter(item => item.roles.includes(currentAccountType)));
        setNavigationItemsAccountFiltered(
            navigationItemsAccount.filter(item => item.roles.includes(currentAccountType)),
        );
    }, [currentAccountType]);

    const navMenuItem = (item: INavigationItem) => (
        <div key={item.path} className="flex gap-2.5 items-center cursor-pointer">
            <img src={item.icon} className="shrink-0 h-fit w-fit select-none [-webkit-user-drag:none]" />

            {item.path === "/logout" ? (
                <div
                    onClick={logout}
                    className="text-(--color-offwhite) transition-colors duration-300 ease hover:text-(--color-orange)">
                    {item.name}
                </div>
            ) : (
                <NavLink
                    to={item.path}
                    className={({isActive}) =>
                        `${isActive ? "text-(--color-orange)" : "text-(--color-offwhite)"} transition-colors
                            duration-300 ease hover:text-(--color-orange)`
                    }>
                    {item.name}
                </NavLink>
            )}
        </div>
    );

    return (
        <>
            <div className="flex flex-row fixed top-0 h-fit pointer-events-none z-50">
                <div
                    className={`flex flex-row grow-0 relative top-0 h-screen transition-[left] duration-400
                        ${isNavOpen ? "left-0" : "-left-62"}`}
                    onMouseEnter={() => canHover && !isLoginPage && setIsOpen(true)}
                    onMouseLeave={() => canHover && !isLoginPage && setIsOpen(false)}>
                    <div
                        className="flex flex-row gap-16 min-[1000px]:gap-16 [@media(min-height:670px)]:gap-20 absolute
                            top-5 left-6 z-10 pointer-events-auto">
                        <img
                            alt="Bits & Bytes"
                            src={LogoWhite}
                            className="shrink-0 self-center overflow-y-hidden h-[80px] min-[1000px]:h-[95px] select-none
                                [-webkit-user-drag:none]"
                        />

                        <div
                            className="mt-6! flex"
                            onClick={() => {
                                !isLoginPage && setIsOpen(!isOpen);
                            }}>
                            <img
                                src={ButtonMenu}
                                className={`min-[1000px]:hidden h-[24px] w-[24px] select-none [-webkit-user-drag:none]
                                    transition-transform duration-400 ease-in-out ${isNavOpen ? "-rotate-45" : ""}`}
                            />

                            <svg
                                className={`hidden self-center min-[1000px]:block
                                    ${isNavOpen ? "text-(--color-darkblue)" : "text-(--color-offwhite)"}
                                    ${isLoginPage ? "opacity-0" : "opacity-100"} transition-[color,opacity] duration-300
                                    ease-in-out ${isLoginPage ? "pointer-events-none" : ""}`}
                                width="12"
                                height="19"
                                viewBox="0 0 12 19"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M0.864258 17.9028L9.86426 9.51617L0.864258 0.902832"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                />
                            </svg>
                        </div>
                    </div>

                    <div className="flex shrink-0 h-screen">
                        <nav
                            className="pl-6! pt-29.5! min-[1000px]:pr-8! [@media(min-height:740px)]:pt-37.5! flex
                                flex-col gap-6! [@media(min-height:740px)]:gap-12! bg-(--color-darkblue)
                                shadow-[2px_0_0_var(--color-darkblue)] pointer-events-auto">
                            {navigationItemsMenuFiltered.length > 0 && (
                                <div className="flex flex-col gap-3.5">
                                    <div
                                        className="block font-medium text-(--color-lightblue) transition-colors
                                            duration-300 ease-in-out">
                                        Menu
                                    </div>

                                    {navigationItemsMenuFiltered.map(item => navMenuItem(item))}
                                </div>
                            )}

                            {navigationItemsITFiltered.length > 0 && (
                                <div className="flex flex-col gap-3.5">
                                    <div
                                        className="block font-medium text-(--color-lightblue) transition-colors
                                            duration-300 ease-in-out">
                                        Beheer
                                    </div>

                                    {navigationItemsITFiltered.map(item => navMenuItem(item))}
                                </div>
                            )}

                            {navigationItemsAccountFiltered.length > 0 && (
                                <div className="flex flex-col gap-3.5">
                                    <div
                                        className="block font-medium text-(--color-lightblue) transition-colors
                                            duration-300 ease-in-out">
                                        Account
                                    </div>

                                    {navigationItemsAccountFiltered.map(item => navMenuItem(item))}
                                </div>
                            )}
                        </nav>

                        <img
                            src={ShapeLeft}
                            className="shrink-0 h-auto w-auto select-none [-webkit-user-drag:none] pointer-events-auto
                                [clip-path:polygon(0_0,100%_0,6.45%_100%,0_100%)]"
                        />
                    </div>
                </div>

                <div
                    className={`shrink-0 fixed -z-10 h-screen transition-[right] duration-400
                        ${isNavOpen ? "right-0" : "-right-60"}`}>
                    <div className="flex shrink-0 flex-row justify-between h-screen">
                        <img src={ShapeRight} className="shrink-0 h-auto w-auto select-none [-webkit-user-drag:none]" />

                        <div
                            className="flex justify-center w-40 h-screen bg-(--color-orange)
                                shadow-[-2px_0_0_var(--color-orange)]">
                            <div className="mb-6! flex flex-col gap-1 self-end">
                                <div className="text-[14px] text-(--color-lightorange)">
                                    © {new Date().getFullYear()} Bits & Bytes
                                </div>

                                <div className="text-[14px] text-(--color-lightorange)">Management {versionNumber}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
