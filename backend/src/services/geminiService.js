import { GoogleGenAI } from '@google/genai';
import { AppError, sanitizeErrorMessage } from '../utils/errors.js';
import {
    buildInitialAnalysisPrompt,
    buildClarificationEvaluationPrompt,
    buildFinalBriefPrompt,
} from './prompts.js';

function getGeminiConfig() {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
        throw new AppError(
            'Gemini API key is not configured on the backend.',
            503,
            'GEMINI_NOT_CONFIGURED'
        );
    }

    return { apiKey, model };
}

function parseJsonResponse(rawText) {
    if (!rawText || typeof rawText !== 'string') {
        throw new AppError('Gemini returned an empty response.', 502, 'EMPTY_AI_RESPONSE');
    }

    let cleaned = rawText.trim();

    // Strip markdown code fences if the model included them despite JSON mode
    if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    try {
        return JSON.parse(cleaned);
    } catch {
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
            try {
                return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
            } catch {
                // Fall through to structured error
            }
        }
        throw new AppError('Gemini returned invalid JSON output.', 502, 'INVALID_AI_JSON');
    }
}

const MAX_TRANSIENT_RETRIES = 2;

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientError(err, lowerMsg) {
    return (
        err?.status === 503 ||
        lowerMsg.includes('"code":503') ||
        lowerMsg.includes('unavailable') ||
        lowerMsg.includes('high demand') ||
        lowerMsg.includes('temporarily')
    );
}

async function generateStructuredJson(prompt) {
    const { apiKey, model } = getGeminiConfig();
    const ai = new GoogleGenAI({ apiKey });

    let response;
    let lastError = null;

    for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt += 1) {
        try {
            response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: 'application/json',
                    temperature: 0.2,
                },
            });
            lastError = null;
            break;
        } catch (err) {
            lastError = err;
            const safeMsg = sanitizeErrorMessage(err?.message || err);
            const lower = safeMsg.toLowerCase();

            if (isTransientError(err, lower) && attempt < MAX_TRANSIENT_RETRIES) {
                await sleep(1200 * (attempt + 1));
                continue;
            }

            if (err?.status === 429 || lower.includes('429') || lower.includes('quota') || lower.includes('rate limit')) {
                throw new AppError(
                    'Gemini API rate limit reached. Please wait a moment and try again.',
                    429,
                    'GEMINI_RATE_LIMIT'
                );
            }

            if (isTransientError(err, lower)) {
                throw new AppError(
                    'Gemini API is temporarily experiencing high demand. Please retry in a moment.',
                    503,
                    'GEMINI_OVERLOADED'
                );
            }

            if (lower.includes('404') || lower.includes('not_found')) {
                throw new AppError(
                    `Configured Gemini model "${model}" was not found or is unavailable.`,
                    502,
                    'GEMINI_MODEL_UNAVAILABLE'
                );
            }

            throw new AppError(`Gemini API request failed: ${safeMsg}`, 502, 'GEMINI_API_ERROR');
        }
    }

    if (lastError) {
        throw new AppError(`Gemini API request failed: ${sanitizeErrorMessage(lastError.message)}`, 502, 'GEMINI_API_ERROR');
    }

    return parseJsonResponse(response?.text);
}

export async function runInitialAnalysis({ projectName, maskedRequest }) {
    const prompt = buildInitialAnalysisPrompt({ projectName, maskedRequest });
    return generateStructuredJson(prompt);
}

export async function runClarificationEvaluation(params) {
    const prompt = buildClarificationEvaluationPrompt(params);
    return generateStructuredJson(prompt);
}

export async function runFinalBriefGeneration(params) {
    const prompt = buildFinalBriefPrompt(params);
    return generateStructuredJson(prompt);
}
