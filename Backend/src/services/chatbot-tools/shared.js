const DEFAULT_RECENT_LIMIT = 10;
const MAX_RECENT_LIMIT = 50;

const sanitizeMessage = (value) => String(value || '').replace(/\s+/g, ' ').trim();

const toSafeNumber = (value, fallback, min = 1, max = 365) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(Math.max(Math.floor(parsed), min), max);
};

const extractRecentDays = (message) => {
    const dayMatch = message.match(/(\d{1,3})\s*(ngày|day|days)/i);
    if (dayMatch) {
        return toSafeNumber(dayMatch[1], 7, 1, 365);
    }

    if (/hôm nay|today/i.test(message)) return 1;
    if (/tuần này|7 ngày|this week/i.test(message)) return 7;
    if (/tháng này|30 ngày|this month/i.test(message)) return 30;
    return 7;
};

const extractLimit = (message) => {
    const limitMatch = message.match(/(?:top|lấy|show|hiển thị|list)\s*(\d{1,3})/i);
    if (!limitMatch) return DEFAULT_RECENT_LIMIT;
    return toSafeNumber(limitMatch[1], DEFAULT_RECENT_LIMIT, 1, MAX_RECENT_LIMIT);
};

const extractUserStatus = (message) => {
    if (/inactive|không hoạt động|vo hieu hoa|vô hiệu hóa|ngung hoat dong|ngừng hoạt động/.test(message)) {
        return 'INACTIVE';
    }

    if (/active|đang hoạt động|hoat dong/.test(message)) {
        return 'ACTIVE';
    }

    return null;
};

const summarizeByKey = (items, key) =>
    items.reduce((acc, item) => {
        const currentKey = item?.[key] || 'UNKNOWN';
        acc[currentKey] = (acc[currentKey] || 0) + 1;
        return acc;
    }, {});

const createSafeToolResponse = () => async (toolName, args, executor) => {
    try {
        const data = await executor();
        return JSON.stringify({
            ok: true,
            toolName,
            args,
            data,
        });
    } catch (error) {
        return JSON.stringify({
            ok: false,
            toolName,
            args,
            error: sanitizeMessage(error?.message || 'Tool execution failed'),
            guidance: 'Dạ, em gặp lỗi khi xử lý yêu cầu này ạ. Mình thử lại giúp em nha.',
        });
    }
};

export {
    DEFAULT_RECENT_LIMIT,
    MAX_RECENT_LIMIT,
    sanitizeMessage,
    toSafeNumber,
    extractRecentDays,
    extractLimit,
    extractUserStatus,
    summarizeByKey,
    createSafeToolResponse,
};
