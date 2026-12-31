const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// Matches international and local phone numbers (e.g. +91 98765 43210, (555) 123-4567, 9876543210)
const PHONE_REGEX = /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,5}[\s.-]?\d{3,5}(?!\w)/g;

export function maskSensitiveInfo(text) {
    if (typeof text !== 'string' || !text.length) {
        return { maskedText: '', redactions: { emails: 0, phones: 0 } };
    }

    let emails = 0;
    let phones = 0;

    let masked = text.replace(EMAIL_REGEX, () => {
        emails += 1;
        return '[EMAIL_REDACTED]';
    });

    masked = masked.replace(PHONE_REGEX, (match) => {
        const digitsOnly = match.replace(/\D/g, '');
        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
            return match;
        }
        phones += 1;
        return '[PHONE_REDACTED]';
    });

    return {
        maskedText: masked,
        redactions: { emails, phones },
    };
}
