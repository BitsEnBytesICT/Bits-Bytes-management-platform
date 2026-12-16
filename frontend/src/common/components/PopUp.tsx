import type IPopUp from "../../types/compontents/IPopUp";

import {IconClose} from "../../assets";
import {useEffect, useState} from "react";
import Button from "./Button";

export default function PopUp({onClose, onPrevious, title, children, button, errors}: IPopUp) {
    const [page, setPage] = useState(0);

    useEffect(() => {
        const onEscape = (e: any) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("keydown", onEscape, false);

        return () => document.removeEventListener("keydown", onEscape, false);
    }, []);

    return (
        <div className="flex items-center justify-center fixed inset-0 z-50 bg-(--color-black)/50">
            <div
                className="px-12.5 py-10.5 flex flex-col gap-y-7 relative w-full max-w-150 min-h-160 bg-(--color-white)
                    rounded-2xl shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-black)_5%,transparent)]">
                <img
                    onClick={onClose}
                    src={IconClose}
                    className="absolute top-12 right-12.5 cursor-pointer select-none [-webkit-user-drag:none]"
                />

                {title && <div className="text-[20px] font-extrabold text-center text-(--color-darkblue)">{title}</div>}

                <div className="flex flex-1 flex-col gap-y-7">
                    <div className="flex grow">{children[page]}</div>
                    <div className="flex flex-col min-h-6 max-h-22 overflow-y-auto">
                        {errors &&
                            errors.map((e, index) => (
                                <span
                                    key={index}
                                    className="text-[16px] font-semibold text-(--color-red)
                                        animate-[fade-in_0.3s_ease-in-out]">
                                    {e}
                                </span>
                            ))}
                    </div>
                    <div className="mt-auto flex gap-x-6">
                        {page > 0 && (
                            <Button
                                onClick={() => {
                                    if (onPrevious) return onPrevious();
                                    setPage(page - 1);
                                }}>
                                {"Vorige"}
                            </Button>
                        )}
                        {page < children.length - 1 && (
                            <Button
                                onClick={() => {
                                    setPage(page + 1);
                                }}>
                                {"Volgende"}
                            </Button>
                        )}
                        {page === children.length - 1 && button}
                    </div>
                </div>
            </div>
        </div>
    );
}
