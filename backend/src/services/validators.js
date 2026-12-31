import crypto from 'crypto';
import { AppError } from '../utils/errors.js';

const MAX_PROJECT_NAME = 150;
const MAX_REQUEST_LENGTH = 15000;
const MAX_ANSWERS_LENGTH = 15000;

export function makeId(prefix = 'item') {
    return `${prefix}_${crypto.randomBytes(4).toString('hex')}`;
}

export function normalizeWhitespace(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Checks whether a supporting quote exists verbatim (case/whitespace-insensitive)
 * inside the original client request.
 */
export function isQuoteInOriginalRequest(quote, originalRequest) {
    const cleanQuote = normalizeWhitespace(quote);
    const cleanOriginal = normalizeWhitespace(originalRequest);
    if (!cleanQuote || cleanQuote.length < 2 || !cleanOriginal) {
        return false;
    }
    return cleanOriginal.includes(cleanQuote);
}

export function validateAnalyseInput(body) {
    const projectName = String(body?.projectName || '').trim();
    const clientRequest = String(body?.clientRequest || '').trim();

    if (!projectName) {
        throw new AppError('Project name is required.', 400, 'VALIDATION_ERROR');
    }
    if (projectName.length > MAX_PROJECT_NAME) {
        throw new AppError(`Project name must be ${MAX_PROJECT_NAME} characters or fewer.`, 400, 'VALIDATION_ERROR');
    }
    if (!clientRequest) {
        throw new AppError('Client request text is required.', 400, 'VALIDATION_ERROR');
    }
    if (clientRequest.length < 10) {
        throw new AppError('Client request is too short to analyse. Please provide more detail.', 400, 'VALIDATION_ERROR');
    }
    if (clientRequest.length > MAX_REQUEST_LENGTH) {
        throw new AppError(`Client request must be ${MAX_REQUEST_LENGTH} characters or fewer.`, 400, 'VALIDATION_ERROR');
    }

    return { projectName, clientRequest };
}

export function validateClarificationInput(body) {
    const clientAnswers = String(body?.clientAnswers || '').trim();
    const questionsAsked = Array.isArray(body?.questionsAsked)
        ? body.questionsAsked.map((q) => String(q || '').trim()).filter(Boolean)
        : [];

    if (!clientAnswers) {
        throw new AppError('Client answers text is required.', 400, 'VALIDATION_ERROR');
    }
    if (clientAnswers.length > MAX_ANSWERS_LENGTH) {
        throw new AppError(`Client answers must be ${MAX_ANSWERS_LENGTH} characters or fewer.`, 400, 'VALIDATION_ERROR');
    }

    return { clientAnswers, questionsAsked };
}

export function parseBriefId(rawId) {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError('Invalid brief ID.', 400, 'INVALID_ID');
    }
    return id;
}

function normalizeSeverity(value) {
    const v = String(value || '').toLowerCase();
    if (v === 'high' || v === 'critical') return 'High';
    if (v === 'low') return 'Low';
    return 'Medium';
}

function normalizePriority(value) {
    const v = String(value || '').toLowerCase();
    if (v === 'high' || v === 'critical') return 'high';
    if (v === 'low') return 'low';
    return 'medium';
}

export function normalizeChecklistStatus(value) {
    const v = String(value || '').toLowerCase();
    if (v === 'confirmed') return 'confirmed';
    if (v === 'unresolved') return 'unresolved';
    return 'pending';
}

function safeStringArray(value) {
    if (!Array.isArray(value)) return [];
    return value.map((item) => String(item || '').trim()).filter(Boolean);
}

/**
 * Validates and normalizes AI initial analysis output.
 * Strictly verifies quotes for every "mentioned" item against originalRequest.
 * Never marks requirements confirmed automatically.
 */
export function validateInitialAnalysis(raw, originalRequest) {
    if (!raw || typeof raw !== 'object') {
        throw new AppError('AI returned an invalid analysis structure.', 502, 'INVALID_AI_OUTPUT');
    }

    const mentionedItems = [];
    const unclearItems = [];
    const missingItems = [];

    const rawMentioned = Array.isArray(raw.mentioned_items) ? raw.mentioned_items : [];
    for (const item of rawMentioned) {
        const requirement = String(item?.requirement || '').trim();
        if (!requirement) continue;

        const evidence = String(item?.evidence || '').trim();
        const quoteValid = isQuoteInOriginalRequest(evidence, originalRequest);

        if (quoteValid) {
            mentionedItems.push({
                id: makeId('req'),
                requirement,
                category: 'mentioned',
                evidence,
                explanation: String(item?.explanation || '').trim(),
                clarificationQuestion: String(item?.clarification_question || '').trim(),
                needsReview: false,
                confirmed: false,
            });
        } else {
            // Downgrade unverified quote so unsupported claims are never trusted as Mentioned
            unclearItems.push({
                id: makeId('req'),
                requirement,
                category: 'unclear',
                evidence: '',
                explanation:
                    String(item?.explanation || '').trim() +
                    ' (Flagged for review: supporting quote was not found verbatim in the original request.)',
                clarificationQuestion:
                    String(item?.clarification_question || '').trim() ||
                    `Could you clarify your requirement for "${requirement}"?`,
                needsReview: true,
                confirmed: false,
            });
        }
    }

    const rawUnclear = Array.isArray(raw.unclear_items) ? raw.unclear_items : [];
    for (const item of rawUnclear) {
        const requirement = String(item?.requirement || '').trim();
        if (!requirement) continue;
        const evidence = String(item?.evidence || '').trim();
        const validEvidence = isQuoteInOriginalRequest(evidence, originalRequest) ? evidence : '';

        unclearItems.push({
            id: makeId('req'),
            requirement,
            category: 'unclear',
            evidence: validEvidence,
            explanation: String(item?.explanation || '').trim(),
            clarificationQuestion: String(item?.clarification_question || '').trim(),
            needsReview: false,
            confirmed: false,
        });
    }

    const rawMissing = Array.isArray(raw.missing_items) ? raw.missing_items : [];
    for (const item of rawMissing) {
        const requirement = String(item?.requirement || '').trim();
        if (!requirement) continue;

        missingItems.push({
            id: makeId('req'),
            requirement,
            category: 'missing',
            evidence: '',
            explanation: String(item?.explanation || '').trim(),
            clarificationQuestion: String(item?.clarification_question || '').trim(),
            needsReview: false,
            confirmed: false,
        });
    }

    const riskFlags = (Array.isArray(raw.risk_flags) ? raw.risk_flags : [])
        .map((risk) => ({
            id: makeId('risk'),
            title: String(risk?.title || '').trim(),
            explanation: String(risk?.explanation || '').trim(),
            impact: String(risk?.impact || '').trim(),
            severity: normalizeSeverity(risk?.severity),
            relatedRequirement: String(risk?.related_requirement || '').trim(),
            suggestedAction: String(risk?.suggested_action || '').trim(),
            resolved: false,
        }))
        .filter((risk) => risk.title);

    const priorityRank = { high: 0, medium: 1, low: 2 };
    const clientQuestions = (Array.isArray(raw.client_questions) ? raw.client_questions : [])
        .map((q) => ({
            id: makeId('q'),
            question: String(q?.question || '').trim(),
            priority: normalizePriority(q?.priority),
            relatedRequirement: String(q?.related_requirement || '').trim(),
            reason: String(q?.reason || '').trim(),
            answered: false,
            followUp: false,
        }))
        .filter((q) => q.question)
        .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

    const checklistFromAi = (Array.isArray(raw.deliverables_checklist) ? raw.deliverables_checklist : [])
        .map((item) => ({
            id: makeId('chk'),
            name: String(item?.name || '').trim(),
            description: String(item?.description || '').trim(),
            // Never auto-confirm items directly from the initial vague request
            status: item?.category === 'missing' ? 'unresolved' : 'pending',
            completed: false,
            clarificationStatus:
                item?.category === 'mentioned'
                    ? 'Mentioned (not confirmed)'
                    : item?.category === 'missing'
                      ? 'Missing'
                      : 'Unclear',
        }))
        .filter((item) => item.name);

    const deliverablesChecklist =
        checklistFromAi.length > 0
            ? checklistFromAi
            : [...mentionedItems, ...unclearItems, ...missingItems].map((req) => ({
                  id: makeId('chk'),
                  name: req.requirement,
                  description: req.explanation,
                  status: req.category === 'missing' ? 'unresolved' : 'pending',
                  completed: false,
                  clarificationStatus:
                      req.category === 'mentioned'
                          ? 'Mentioned (not confirmed)'
                          : req.category === 'missing'
                            ? 'Missing'
                            : 'Unclear',
              }));

    return {
        objectives: safeStringArray(raw.objectives),
        constraints: safeStringArray(raw.constraints),
        mentioned_items: mentionedItems,
        confirmed_items: [],
        unclear_items: unclearItems,
        missing_items: missingItems,
        risk_flags: riskFlags,
        client_questions: clientQuestions,
        deliverables_checklist: deliverablesChecklist,
        contradictions: [],
    };
}

/**
 * Validates AI clarification round evaluation output.
 * Ensures contradictions are never silently resolved and vague answers produce follow-ups.
 */
export function validateClarificationEvaluation(raw) {
    if (!raw || typeof raw !== 'object') {
        throw new AppError('AI returned an invalid clarification evaluation.', 502, 'INVALID_AI_OUTPUT');
    }

    const answerEvaluations = (Array.isArray(raw.answer_evaluations) ? raw.answer_evaluations : [])
        .map((ev) => ({
            topic: String(ev?.topic || '').trim(),
            clientStatement: String(ev?.client_statement || '').trim(),
            status:
                ev?.status === 'sufficient' || ev?.status === 'contradictory'
                    ? ev.status
                    : 'incomplete',
            explanation: String(ev?.explanation || '').trim(),
            followUpQuestion: String(ev?.follow_up_question || '').trim(),
        }))
        .filter((ev) => ev.topic || ev.clientStatement);

    const newlyProvidedInfo = (Array.isArray(raw.newly_provided_info) ? raw.newly_provided_info : [])
        .map((item) => ({
            id: makeId('info'),
            requirement: String(item?.requirement || '').trim(),
            detail: String(item?.detail || '').trim(),
            evidence: String(item?.evidence || '').trim(),
            readyForReview: true,
        }))
        .filter((item) => item.requirement || item.detail);

    const remainingGaps = safeStringArray(raw.remaining_gaps);

    const followUpQuestions = (Array.isArray(raw.follow_up_questions) ? raw.follow_up_questions : [])
        .map((q) => ({
            id: makeId('q'),
            question: String(q?.question || '').trim(),
            priority: normalizePriority(q?.priority),
            relatedRequirement: String(q?.related_requirement || '').trim(),
            reason: String(q?.reason || '').trim(),
            answered: false,
            followUp: true,
        }))
        .filter((q) => q.question);

    const contradictions = (Array.isArray(raw.contradictions) ? raw.contradictions : [])
        .map((c) => ({
            id: makeId('contra'),
            originalStatement: String(c?.original_statement || '').trim(),
            conflictingStatement: String(c?.conflicting_statement || '').trim(),
            relatedRequirement: String(c?.related_requirement || '').trim(),
            explanation: String(c?.explanation || '').trim(),
            severity: normalizeSeverity(c?.severity),
            resolutionQuestion: String(c?.resolution_question || '').trim(),
            status: 'unresolved', // Never silently resolve contradictions
            resolutionNote: '',
        }))
        .filter((c) => c.originalStatement && c.conflictingStatement);

    return {
        summary: String(raw.summary || '').trim(),
        answerEvaluations,
        newlyProvidedInfo,
        remainingGaps,
        followUpQuestions,
        contradictions,
    };
}

/**
 * Validates and normalizes the 12-section generated project brief.
 * Unknown sections default explicitly to "To be confirmed".
 */
export function validateFinalBrief(raw) {
    if (!raw || typeof raw !== 'object') {
        throw new AppError('AI returned an invalid project brief.', 502, 'INVALID_AI_OUTPUT');
    }

    const toText = (value) => {
        const text = String(value || '').trim();
        return text || 'To be confirmed';
    };

    const toList = (value) => {
        if (Array.isArray(value)) {
            const clean = value.map((v) => String(v || '').trim()).filter(Boolean);
            return clean.length > 0 ? clean : ['To be confirmed'];
        }
        const single = String(value || '').trim();
        return single ? [single] : ['To be confirmed'];
    };

    const brief = {
        project_overview: toText(raw.project_overview),
        objectives: toList(raw.objectives),
        functional_requirements: toList(raw.functional_requirements),
        deliverables: toList(raw.deliverables),
        technical_requirements: toList(raw.technical_requirements),
        timeline: toText(raw.timeline),
        dependencies_and_responsibilities: toList(raw.dependencies_and_responsibilities),
        confirmed_requirements: toList(raw.confirmed_requirements),
        unresolved_requirements: toList(raw.unresolved_requirements),
        open_questions: toList(raw.open_questions),
        risks_and_contradictions: toList(raw.risks_and_contradictions),
        acceptance_criteria: toList(raw.acceptance_criteria),
    };

    return brief;
}

export function formatBriefAsMarkdown(projectName, brief) {
    const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

    return [
        `# Project Brief: ${projectName}`,
        '',
        '## 1. Project Overview',
        brief.project_overview,
        '',
        '## 2. Objectives',
        bullets(brief.objectives),
        '',
        '## 3. Functional Requirements',
        bullets(brief.functional_requirements),
        '',
        '## 4. Deliverables',
        bullets(brief.deliverables),
        '',
        '## 5. Technical Requirements',
        bullets(brief.technical_requirements),
        '',
        '## 6. Timeline',
        brief.timeline,
        '',
        '## 7. Dependencies and Responsibilities',
        bullets(brief.dependencies_and_responsibilities),
        '',
        '## 8. Confirmed Requirements',
        bullets(brief.confirmed_requirements),
        '',
        '## 9. Unresolved Requirements',
        bullets(brief.unresolved_requirements),
        '',
        '## 10. Open Questions',
        bullets(brief.open_questions),
        '',
        '## 11. Risks and Contradictions',
        bullets(brief.risks_and_contradictions),
        '',
        '## 12. Acceptance Criteria',
        bullets(brief.acceptance_criteria),
        '',
    ].join('\n');
}

export function validateChecklistUpdate(items) {
    if (!Array.isArray(items)) {
        throw new AppError('deliverables_checklist must be an array.', 400, 'VALIDATION_ERROR');
    }

    return items
        .map((item) => ({
            id: String(item?.id || makeId('chk')),
            name: String(item?.name || '').trim(),
            description: String(item?.description || '').trim(),
            status: normalizeChecklistStatus(item?.status),
            completed: Boolean(item?.completed),
            clarificationStatus: String(item?.clarificationStatus || 'Pending review').trim(),
        }))
        .filter((item) => item.name);
}

export function validateContradictionUpdates(items) {
    if (!Array.isArray(items)) {
        throw new AppError('contradictions must be an array.', 400, 'VALIDATION_ERROR');
    }

    return items.map((c) => ({
        id: String(c?.id || makeId('contra')),
        originalStatement: String(c?.originalStatement || '').trim(),
        conflictingStatement: String(c?.conflictingStatement || '').trim(),
        relatedRequirement: String(c?.relatedRequirement || '').trim(),
        explanation: String(c?.explanation || '').trim(),
        severity: normalizeSeverity(c?.severity),
        resolutionQuestion: String(c?.resolutionQuestion || '').trim(),
        status: c?.status === 'resolved' ? 'resolved' : 'unresolved',
        resolutionNote: String(c?.resolutionNote || '').trim(),
    }));
}
