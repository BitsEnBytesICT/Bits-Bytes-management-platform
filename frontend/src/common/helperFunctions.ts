export const assertNever = (x: never): never => {
    throw new Error("Unexpected value: " + x);
};

export function toDateString(date: Date): string {
    if (!date) return "";
    return date.toISOString().slice(0, 19).replace("T", " ");
}

export function fromDateString(dateString: string): Date {
    if (!dateString) return;
    let date = new Date(dateString.replace(" ", "T") + "Z");
    if (Number.isNaN(date.getTime())) return new Date(dateString.replace(".000", ""));
    return date;
}

export function toShortDateString(date: Date): string {
    if (!date) return "";
    return date.toISOString().slice(0, 10);
}

export function fromShortDateString(dateString: string): Date {
    if (!dateString) return;
    return new Date(`${dateString}T00:00:00Z`);
}

export const isSvg = (signature?: string): boolean => signature?.trimStart().startsWith("<svg") ?? false;

export const formatDate = (date?: Date): string => {
    if (!date || isNaN(date.getTime())) return "-";

    return date.toLocaleString("nl-NL", {dateStyle: "short", timeStyle: "short"});
};

export const compareDateSmallerThan = (a: Date, b: Date): boolean => {
    if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() < b.getFullYear();
    if (a.getMonth() !== b.getMonth()) return a.getMonth() < b.getMonth();
    return a.getDate() < b.getDate();
};

export const compareDateSmallerThanOrEqual = (a: Date, b: Date): boolean => {
    if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() < b.getFullYear();
    if (a.getMonth() !== b.getMonth()) return a.getMonth() < b.getMonth();
    return a.getDate() <= b.getDate();
};

export const compareDateBiggerThan = (a: Date, b: Date): boolean => {
    if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() > b.getFullYear();
    if (a.getMonth() !== b.getMonth()) return a.getMonth() > b.getMonth();
    return a.getDate() > b.getDate();
};

export const compareDateEqual = (a: Date, b: Date): boolean =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
