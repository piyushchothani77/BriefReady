import { pool } from '../db/pool.js';
import { AppError } from '../utils/errors.js';
import { maskSensitiveInfo } from '../services/masking.js';
import { calculateReadiness } from '../services/readiness.js';
import {
    validateAnalyseInput,
    validateClarificationInput,
    parseBriefId,
    validateInitialAnalysis,
    validateClarificationEvaluation,
    validateFinalBrief,
    formatBriefAsMarkdown,
    validateChecklistUpdate,
    validateContradictionUpdates,
} from '../services/validators.js';
import {
    runInitialAnalysis,
    runClarificationEvaluation,
    runFinalBriefGeneration,
} from '../services/geminiService.js';

function mapBriefRow(row, clarificationRounds = []) {
    return {
        id: row.id,
        projectName: row.project_name,
        status: row.status,
        originalRequest: row.original_request,
        maskedRequest: row.masked_request,
        objectives: row.objectives || [],
        constraints: row.constraints || [],
        mentionedItems: row.mentioned_items || [],
        confirmedItems: row.confirmed_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        deliverablesChecklist: row.deliverables_checklist || [],
        clientQuestions: row.client_questions || [],
        riskFlags: row.risk_flags || [],
        contradictions: row.contradictions || [],
        readinessScore: row.readiness_score,
        readinessBreakdown: row.readiness_breakdown || {},
        finalBrief: row.final_brief || {},
        draftText: row.draft_text || '',
        clarificationRounds: clarificationRounds.map((r) => ({
            id: r.id,
            roundNumber: r.round_number,
            questionsAsked: r.questions_asked || [],
            maskedAnswers: r.masked_answers,
            evaluation: r.evaluation || {},
            createdAt: r.created_at,
        })),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

async function fetchBriefWithRounds(id) {
    const briefResult = await pool.query('SELECT * FROM briefs WHERE id = $1', [id]);
    if (briefResult.rows.length === 0) {
        throw new AppError('Brief not found.', 404, 'NOT_FOUND');
    }

    const roundsResult = await pool.query(
        'SELECT * FROM clarification_rounds WHERE brief_id = $1 ORDER BY round_number ASC',
        [id]
    );

    return { row: briefResult.rows[0], rounds: roundsResult.rows };
}

export async function analyseBrief(req, res) {
    const { projectName, clientRequest } = validateAnalyseInput(req.body);
    const { maskedText: maskedRequest, redactions } = maskSensitiveInfo(clientRequest);

    const rawAnalysis = await runInitialAnalysis({ projectName, maskedRequest });
    const validated = validateInitialAnalysis(rawAnalysis, clientRequest);

    const readiness = calculateReadiness({
        mentionedItems: validated.mentioned_items,
        confirmedItems: validated.confirmed_items,
        unclearItems: validated.unclear_items,
        missingItems: validated.missing_items,
        riskFlags: validated.risk_flags,
        contradictions: validated.contradictions,
        checklist: validated.deliverables_checklist,
    });

    const insertResult = await pool.query(
        `INSERT INTO briefs (
            project_name,
            status,
            original_request,
            masked_request,
            objectives,
            constraints,
            mentioned_items,
            confirmed_items,
            unclear_items,
            missing_items,
            deliverables_checklist,
            client_questions,
            risk_flags,
            contradictions,
            readiness_score,
            readiness_breakdown
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
        RETURNING *`,
        [
            projectName,
            'analysed',
            clientRequest,
            maskedRequest,
            JSON.stringify(validated.objectives),
            JSON.stringify(validated.constraints),
            JSON.stringify(validated.mentioned_items),
            JSON.stringify(validated.confirmed_items),
            JSON.stringify(validated.unclear_items),
            JSON.stringify(validated.missing_items),
            JSON.stringify(validated.deliverables_checklist),
            JSON.stringify(validated.client_questions),
            JSON.stringify(validated.risk_flags),
            JSON.stringify(validated.contradictions),
            readiness.score,
            JSON.stringify(readiness),
        ]
    );

    res.status(201).json({
        brief: mapBriefRow(insertResult.rows[0], []),
        privacy: {
            redactionsApplied: redactions,
            note: 'Email addresses and phone numbers were masked before sending text to Gemini.',
        },
    });
}

export async function listBriefs(_req, res) {
    const result = await pool.query(
        `SELECT id, project_name, status, readiness_score, readiness_breakdown,
                jsonb_array_length(risk_flags) AS risk_count,
                jsonb_array_length(contradictions) AS contradiction_count,
                jsonb_array_length(client_questions) AS question_count,
                created_at, updated_at
         FROM briefs
         ORDER BY updated_at DESC`
    );

    res.json({
        briefs: result.rows.map((row) => ({
            id: row.id,
            projectName: row.project_name,
            status: row.status,
            readinessScore: row.readiness_score,
            readinessBreakdown: row.readiness_breakdown || {},
            riskCount: Number(row.risk_count || 0),
            contradictionCount: Number(row.contradiction_count || 0),
            questionCount: Number(row.question_count || 0),
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        })),
    });
}

export async function getBriefById(req, res) {
    const id = parseBriefId(req.params.id);
    const { row, rounds } = await fetchBriefWithRounds(id);
    res.json({ brief: mapBriefRow(row, rounds) });
}

export async function updateBrief(req, res) {
    const id = parseBriefId(req.params.id);
    const { row, rounds } = await fetchBriefWithRounds(id);

    const projectName =
        req.body?.projectName !== undefined
            ? String(req.body.projectName).trim() || row.project_name
            : row.project_name;

    const checklist =
        req.body?.deliverablesChecklist !== undefined
            ? validateChecklistUpdate(req.body.deliverablesChecklist)
            : row.deliverables_checklist || [];

    const contradictions =
        req.body?.contradictions !== undefined
            ? validateContradictionUpdates(req.body.contradictions)
            : row.contradictions || [];

    const confirmedItems = Array.isArray(req.body?.confirmedItems)
        ? req.body.confirmedItems
        : row.confirmed_items || [];

    const mentionedItems = Array.isArray(req.body?.mentionedItems)
        ? req.body.mentionedItems
        : row.mentioned_items || [];

    const unclearItems = Array.isArray(req.body?.unclearItems)
        ? req.body.unclearItems
        : row.unclear_items || [];

    const missingItems = Array.isArray(req.body?.missingItems)
        ? req.body.missingItems
        : row.missing_items || [];

    const riskFlags = Array.isArray(req.body?.riskFlags)
        ? req.body.riskFlags
        : row.risk_flags || [];

    const clientQuestions = Array.isArray(req.body?.clientQuestions)
        ? req.body.clientQuestions
        : row.client_questions || [];

    const draftText =
        typeof req.body?.draftText === 'string' ? req.body.draftText : row.draft_text || '';

    const finalBrief =
        req.body?.finalBrief && typeof req.body.finalBrief === 'object'
            ? req.body.finalBrief
            : row.final_brief || {};

    const readiness = calculateReadiness({
        mentionedItems,
        confirmedItems,
        unclearItems,
        missingItems,
        riskFlags,
        contradictions,
        checklist,
    });

    const nextStatus =
        req.body?.status ||
        (readiness.score >= 80 && readiness.criticalRiskCount === 0 ? 'ready' : row.status);

    // Note: original_request and masked_request are intentionally NEVER overwritten
    const updateResult = await pool.query(
        `UPDATE briefs
         SET project_name = $1,
             status = $2,
             mentioned_items = $3,
             confirmed_items = $4,
             unclear_items = $5,
             missing_items = $6,
             deliverables_checklist = $7,
             client_questions = $8,
             risk_flags = $9,
             contradictions = $10,
             readiness_score = $11,
             readiness_breakdown = $12,
             final_brief = $13,
             draft_text = $14,
             updated_at = NOW()
         WHERE id = $15
         RETURNING *`,
        [
            projectName,
            nextStatus,
            JSON.stringify(mentionedItems),
            JSON.stringify(confirmedItems),
            JSON.stringify(unclearItems),
            JSON.stringify(missingItems),
            JSON.stringify(checklist),
            JSON.stringify(clientQuestions),
            JSON.stringify(riskFlags),
            JSON.stringify(contradictions),
            readiness.score,
            JSON.stringify(readiness),
            JSON.stringify(finalBrief),
            draftText,
            id,
        ]
    );

    res.json({ brief: mapBriefRow(updateResult.rows[0], rounds) });
}

export async function addClarificationRound(req, res) {
    const id = parseBriefId(req.params.id);
    const { clientAnswers, questionsAsked } = validateClarificationInput(req.body);
    const { row, rounds } = await fetchBriefWithRounds(id);

    // Privacy: mask answers immediately and store ONLY masked_answers in PostgreSQL
    const { maskedText: maskedAnswers, redactions } = maskSensitiveInfo(clientAnswers);

    const activeQuestions =
        questionsAsked.length > 0
            ? questionsAsked
            : (row.client_questions || []).filter((q) => !q.answered).map((q) => q.question);

    const rawEval = await runClarificationEvaluation({
        projectName: row.project_name,
        maskedRequest: row.masked_request,
        mentionedItems: row.mentioned_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        previousRounds: rounds,
        questionsAsked: activeQuestions,
        maskedAnswers,
    });

    const evaluation = validateClarificationEvaluation(rawEval);
    const nextRoundNumber = rounds.length + 1;

    const roundInsert = await pool.query(
        `INSERT INTO clarification_rounds (brief_id, round_number, questions_asked, masked_answers, evaluation)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
            id,
            nextRoundNumber,
            JSON.stringify(activeQuestions),
            maskedAnswers,
            JSON.stringify(evaluation),
        ]
    );

    // Merge newly detected contradictions (never silently resolve)
    const updatedContradictions = [
        ...(row.contradictions || []),
        ...evaluation.contradictions,
    ];

    // Append follow-up questions while preserving existing questions
    const updatedQuestions = [
        ...(row.client_questions || []),
        ...evaluation.followUpQuestions,
    ];

    const readiness = calculateReadiness({
        mentionedItems: row.mentioned_items || [],
        confirmedItems: row.confirmed_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        riskFlags: row.risk_flags || [],
        contradictions: updatedContradictions,
        checklist: row.deliverables_checklist || [],
    });

    const briefUpdate = await pool.query(
        `UPDATE briefs
         SET status = $1,
             client_questions = $2,
             contradictions = $3,
             readiness_score = $4,
             readiness_breakdown = $5,
             updated_at = NOW()
         WHERE id = $6
         RETURNING *`,
        [
            'clarifying',
            JSON.stringify(updatedQuestions),
            JSON.stringify(updatedContradictions),
            readiness.score,
            JSON.stringify(readiness),
            id,
        ]
    );

    res.status(201).json({
        round: {
            id: roundInsert.rows[0].id,
            roundNumber: roundInsert.rows[0].round_number,
            questionsAsked: roundInsert.rows[0].questions_asked,
            maskedAnswers: roundInsert.rows[0].masked_answers,
            evaluation: roundInsert.rows[0].evaluation,
            createdAt: roundInsert.rows[0].created_at,
        },
        brief: mapBriefRow(briefUpdate.rows[0], [...rounds, roundInsert.rows[0]]),
        privacy: {
            redactionsApplied: redactions,
            note: 'Only masked client answers are stored in PostgreSQL and sent to Gemini.',
        },
    });
}

export async function rescanBrief(req, res) {
    const id = parseBriefId(req.params.id);
    const { row, rounds } = await fetchBriefWithRounds(id);

    if (rounds.length === 0) {
        throw new AppError(
            'No clarification rounds exist yet for this brief. Paste client answers first.',
            400,
            'NO_CLARIFICATION_ROUNDS'
        );
    }

    const combinedMaskedAnswers = rounds
        .map((r) => `Round ${r.round_number}:\n${r.masked_answers}`)
        .join('\n\n');

    const rawEval = await runClarificationEvaluation({
        projectName: row.project_name,
        maskedRequest: row.masked_request,
        mentionedItems: row.mentioned_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        previousRounds: [],
        questionsAsked: (row.client_questions || []).map((q) => q.question),
        maskedAnswers: combinedMaskedAnswers,
    });

    const evaluation = validateClarificationEvaluation(rawEval);

    const readiness = calculateReadiness({
        mentionedItems: row.mentioned_items || [],
        confirmedItems: row.confirmed_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        riskFlags: row.risk_flags || [],
        contradictions: [...(row.contradictions || []), ...evaluation.contradictions],
        checklist: row.deliverables_checklist || [],
    });

    res.json({
        rescanEvaluation: evaluation,
        readinessPreview: readiness,
        note: 'Rescan completed without overwriting existing confirmed items. Review findings before updating.',
    });
}

export async function generateBrief(req, res) {
    const id = parseBriefId(req.params.id);
    const { row, rounds } = await fetchBriefWithRounds(id);

    const rawBrief = await runFinalBriefGeneration({
        projectName: row.project_name,
        maskedRequest: row.masked_request,
        objectives: row.objectives || [],
        constraints: row.constraints || [],
        confirmedItems: row.confirmed_items || [],
        mentionedItems: row.mentioned_items || [],
        unclearItems: row.unclear_items || [],
        missingItems: row.missing_items || [],
        checklist: row.deliverables_checklist || [],
        riskFlags: row.risk_flags || [],
        contradictions: row.contradictions || [],
        openQuestions: (row.client_questions || []).filter((q) => !q.answered),
        clarificationRounds: rounds,
    });

    const finalBrief = validateFinalBrief(rawBrief);
    const draftText = formatBriefAsMarkdown(row.project_name, finalBrief);

    const updateResult = await pool.query(
        `UPDATE briefs
         SET status = $1,
             final_brief = $2,
             draft_text = $3,
             updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        ['brief_generated', JSON.stringify(finalBrief), draftText, id]
    );

    res.json({ brief: mapBriefRow(updateResult.rows[0], rounds) });
}

export async function deleteBrief(req, res) {
    const id = parseBriefId(req.params.id);
    const result = await pool.query('DELETE FROM briefs WHERE id = $1 RETURNING id, project_name', [id]);

    if (result.rows.length === 0) {
        throw new AppError('Brief not found.', 404, 'NOT_FOUND');
    }

    res.json({ deleted: true, id: result.rows[0].id, projectName: result.rows[0].project_name });
}
