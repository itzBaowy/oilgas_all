import { UnauthorizedException } from "./exception.helper.js";

const VNI_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const pad2 = (value) => String(value).padStart(2, '0');

export function responseSuccess(data, message = "ok", statusCode = 200) {
    return {
        status: "success",
        statusCode: statusCode,
        message: message,
        data: data,
    };
}

export function responseError(message = "Interval Server Error", statusCode = 500) {
    return {
        status: "error",
        statusCode: statusCode,
        message: message,
    };
}

export function getTokenFromHeader(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new UnauthorizedException("Invalid Access Token");
    }
    const token = authHeader.split(' ')[1];
    return token;
}

export function formatVietnamDateTime(dateInput) {
    if (!dateInput) return 'N/A';

    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return 'Invalid Date';

    const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: VNI_TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

    const parts = formatter.formatToParts(date);
    const day = parts.find((item) => item.type === 'day')?.value;
    const month = parts.find((item) => item.type === 'month')?.value;
    const year = parts.find((item) => item.type === 'year')?.value;
    const hour = parts.find((item) => item.type === 'hour')?.value;
    const minute = parts.find((item) => item.type === 'minute')?.value;

    if (!day || !month || !year || !hour || !minute) return 'Invalid Date';

    return `${pad2(day)}/${pad2(month)}/${year} ${pad2(hour)}:${pad2(minute)}`;
}
