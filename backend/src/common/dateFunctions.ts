export function getCurrentDate(): string {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

export function toDateString(date: Date): string {
    return date.toISOString().slice(0, 19).replace('T', ' ');
}

export function fromDateString(dateString: string): Date {
    return new Date(dateString.replace(' ', 'T') + 'Z');
}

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

export const compareDateBiggerThanOrEqual = (a: Date, b: Date): boolean => {
    if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() > b.getFullYear();
    if (a.getMonth() !== b.getMonth()) return a.getMonth() > b.getMonth();
    return a.getDate() >= b.getDate();
};