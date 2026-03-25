import { isNumber, toNumber } from 'lodash';
import moment from 'moment';
import sanitizeHtml from 'sanitize-html';

export const htmlSanitizer = (html: string) => {
    return sanitizeHtml(html, { allowedTags: ["<strong>"] })
}

export const getNumber = (value: any) => {
    if (isNumber(value) && !isNaN(value)) {
        return value;
    } else {
        const num = toNumber(value);
        return isNaN(num) ? 0 : num;
    }
}

export const shadcnDateParser = (date: string, outputFormat: string = "YYYY-MM-DDTHH:mm:ss") => {
    if (!date) return '';

    const formatsToTry = [
        "YYYY-MM-DDTHH:mm:ss",
        "YYYY-MM-DD HH:mm:ss",
        "DD-MM-YYYY HH:mm",
        "YYYY-MM-DD",
        "DD-MM-YYYY",
        "MM/DD/YYYY HH:mm:ss",
        "MM/DD/YYYY",
        "YYYY/MM/DD HH:mm:ss",
        "YYYY/MM/DD",
        "YYYY-MM-DDTHH:mm:ss.SSSZ",
        "YYYY-MM-DDTHH:mm:ssZ",
        "YYYY-MM-DDTHH:mm:ss.SSS",
        "YYYY-MM-DDTHH:mm",
        "YYYY-MM-DDTHH",
        "YYYY-MM-DDTHH:mm:ss.SSSSSS",
        "YYYY-MM-DDTHH:mm:ss.SSSSS",
        "YYYY-MM-DDTHH:mm:ss.SSSS",
        "YYYY-MM-DDTHH:mm:ss.SSS",
        "YYYYMMDDHHmmss",
        "YYYYMMDDHHmm",
        "YYYYMMDD",
        "DDMMYYYYHHmmss",
        "DDMMYYYYHHmm",
        "DDMMYYYY",
        "MMDDYYYYHHmmss",
        "MMDDYYYYHHmm",
        "MMDDYYYY",
        "HHmmss",
        "HHmm",
        "YYYY-MM",
        "MM-YYYY",
        "YYYY"
    ];

    for (const format of formatsToTry) {
        if (moment(date, format, true).isValid()) {
            return moment(date, format, true).format(outputFormat);
        }
    }

    return '';
}

export function parseTimeInput(input: string): { days: number; hours: number; minutes: number } | null {
    const normalizedInput = input.toLowerCase().replace(/\s+/g, '');

    // Handle decimal days or hours (e.g., 1.5d, 2.5h)
    const decimalRegex = /^(\d+(?:\.\d+)?)(d|h)$/;
    const decimalMatch = normalizedInput.match(decimalRegex);
    if (decimalMatch) {
        const value = parseFloat(decimalMatch[1]);
        const unit = decimalMatch[2];
        if (unit === 'd') {
            const days = Math.floor(value);
            const hours = Math.floor((value % 1) * 24);
            const minutes = Math.round(((value % 1) * 24 % 1) * 60);
            return { days, hours, minutes };
        } else {
            const hours = Math.floor(value);
            const minutes = Math.round((value % 1) * 60);
            return { days: 0, hours, minutes };
        }
    }

    // Handle complex format (e.g., 1d 2h 30m, 2d 4h, 1d 30m)
    const complexRegex = /^(?:(\d+)d)?(?:(\d+)h)?(?:(\d+)m)?$/;
    const complexMatch = normalizedInput.match(complexRegex);
    if (complexMatch) {
        const days = parseInt(complexMatch[1] || '0', 10);
        const hours = parseInt(complexMatch[2] || '0', 10);
        const minutes = parseInt(complexMatch[3] || '0', 10);
        return { days, hours, minutes };
    }

    return null;
}

export function generateSuggestions(input: string): string[] {
    const parsed = parseTimeInput(input);
    const suggestions: string[] = [];

    if (/^\d+$/.test(input)) {
        const num = parseInt(input, 10);
        suggestions.push(`${num}m`, `${num}h`, `${num}d`);
    } else if (parsed) {
        suggestions.push(formatTimeEstimation(parsed));
    }

    return suggestions;
}

export function convertHoursToTimeFormat(hours: number): { days: number; hours: number; minutes: number } {
    const days = Math.floor(hours / 24);
    const remainingHours = Math.floor(hours % 24);
    const minutes = Math.round((hours % 1) * 60);
    return { days, hours: remainingHours, minutes };
}

export function formatTimeEstimation(time: { days: number; hours: number; minutes: number }): string {
    const { days, hours, minutes } = time;
    const parts: string[] = [];

    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);

    return parts.join(' ') || '0m';
}

export function hoursToReadableTime(hours: number): string {
    const time = convertHoursToTimeFormat(hours || 0);
    return formatTimeEstimation(time);
}

export function timeToHours(time: { days: number; hours: number; minutes: number }): number {
    return time.days * 24 + time.hours + time.minutes / 60;
}

