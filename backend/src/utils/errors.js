export class AppError extends Error {
    constructor(message, status = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.name = 'AppError';
        this.status = status;
        this.code = code;
    }
}

export function sanitizeErrorMessage(message) {
    let text = String(message || 'An unexpected error occurred');

    if (process.env.GEMINI_API_KEY) {
        text = text.replaceAll(process.env.GEMINI_API_KEY, '[REDACTED_KEY]');
    }
    if (process.env.DATABASE_URL) {
        text = text.replaceAll(process.env.DATABASE_URL, '[REDACTED_DB_URL]');
    }

    text = text.replace(/postgres(ql)?:\/\/\S+/gi, '[REDACTED_DB_URL]');
    text = text.replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[REDACTED_KEY]');

    return text;
}
