export function buildInitialAnalysisPrompt({ projectName, maskedRequest }) {
    return `You are BriefReady, a senior software project analyst helping freelancers, small dev teams, and agencies turn vague client requests into clear, development-ready project briefs.

Analyse the client request below and return ONLY valid JSON matching the exact schema requested.

CRITICAL RULES:
1. NEVER invent requirements that are not supported by or naturally missing from the client's request.
2. Categorise requirements into exactly three arrays:
   - "mentioned_items": ONLY requirements explicitly stated in the original request. For EVERY item, "evidence" MUST be an exact, verbatim substring copied from the client request.
   - "unclear_items": Requirements hinted at or stated with vague wording (e.g., "quickly", "modern", "all important features", "soon"). Include the exact vague quote in "evidence" if present.
   - "missing_items": Critical project information needed before development that is absent from the request (e.g., timeline/deadline, budget/payment terms, content responsibility, acceptance criteria, hosting/deployment, specific features). "evidence" must be "".
3. Mentioned does NOT mean confirmed. Do not assume anything is confirmed yet.
4. Detect realistic project risks ONLY related to this request (ambiguity, timeline uncertainty, feasibility, dependencies, scope risks, missing acceptance criteria). Do not invent unrelated risks.
5. Generate concise, client-ready clarification questions prioritised as "high", "medium", or "low". Avoid repetitive or irrelevant questions.
6. Provide a starter deliverables checklist derived strictly from the requirements found.
7. Respond with valid JSON only — no markdown code fences, no extra prose.

PROJECT NAME: ${projectName}

CLIENT REQUEST:
"""
${maskedRequest}
"""

REQUIRED JSON SCHEMA:
{
  "objectives": ["string"],
  "constraints": ["string"],
  "mentioned_items": [
    {
      "requirement": "string",
      "evidence": "exact verbatim quote from CLIENT REQUEST",
      "explanation": "string",
      "clarification_question": "string"
    }
  ],
  "unclear_items": [
    {
      "requirement": "string",
      "evidence": "exact verbatim quote from CLIENT REQUEST or empty string",
      "explanation": "string",
      "clarification_question": "string"
    }
  ],
  "missing_items": [
    {
      "requirement": "string",
      "evidence": "",
      "explanation": "string",
      "clarification_question": "string"
    }
  ],
  "risk_flags": [
    {
      "title": "string",
      "explanation": "string",
      "impact": "string",
      "severity": "High | Medium | Low",
      "related_requirement": "string",
      "suggested_action": "string"
    }
  ],
  "client_questions": [
    {
      "question": "string",
      "priority": "high | medium | low",
      "related_requirement": "string",
      "reason": "string"
    }
  ],
  "deliverables_checklist": [
    {
      "name": "string",
      "description": "string",
      "category": "mentioned | unclear | missing"
    }
  ]
}`;
}

export function buildClarificationEvaluationPrompt({
    projectName,
    maskedRequest,
    mentionedItems,
    unclearItems,
    missingItems,
    previousRounds,
    questionsAsked,
    maskedAnswers,
}) {
    const context = JSON.stringify(
        {
            mentioned_items: mentionedItems.map((i) => ({ requirement: i.requirement, evidence: i.evidence })),
            unclear_items: unclearItems.map((i) => ({ requirement: i.requirement, explanation: i.explanation })),
            missing_items: missingItems.map((i) => ({ requirement: i.requirement, explanation: i.explanation })),
            previous_rounds: previousRounds.map((r) => ({
                round: r.round_number,
                answers: r.masked_answers,
            })),
            questions_asked: questionsAsked,
        },
        null,
        2
    );

    return `You are BriefReady, evaluating a client's clarification answers against the original project request and existing requirements.

CRITICAL RULES:
1. Evaluate whether each client answer is:
   - "sufficient": specific, clear, and actionable enough for development.
   - "incomplete": still vague or partial (e.g., "soon", "as fast as possible", "maybe", "normal features", "whatever is best"). You MUST generate a sharper follow-up question for every incomplete answer.
   - "contradictory": conflicts with the original request or an earlier answer.
2. NEVER mark a vague answer as sufficient.
3. CONTRADICTION DETECTION: Carefully compare the new answers against the ORIGINAL REQUEST and PREVIOUS ROUNDS. Example: if the original request asks for "online payments" and the client answers "cash on delivery only", flag it as a contradiction.
4. NEVER silently choose one conflicting statement over another. Always produce a resolution question for the user to ask the client.
5. Do NOT automatically confirm requirements on your own — mark newly clarified facts as ready for human review.
6. Respond with valid JSON only — no markdown code fences, no extra prose.

PROJECT NAME: ${projectName}

ORIGINAL CLIENT REQUEST:
"""
${maskedRequest}
"""

EXISTING REQUIREMENTS & HISTORY:
${context}

NEW CLIENT ANSWERS (MASKED):
"""
${maskedAnswers}
"""

REQUIRED JSON SCHEMA:
{
  "summary": "Brief plain-English summary of what changed and what remains open",
  "answer_evaluations": [
    {
      "topic": "string",
      "client_statement": "string",
      "status": "sufficient | incomplete | contradictory",
      "explanation": "string",
      "follow_up_question": "string or empty string if sufficient"
    }
  ],
  "newly_provided_info": [
    {
      "requirement": "string",
      "detail": "string",
      "evidence": "quote from NEW CLIENT ANSWERS"
    }
  ],
  "remaining_gaps": ["string"],
  "follow_up_questions": [
    {
      "question": "string",
      "priority": "high | medium | low",
      "related_requirement": "string",
      "reason": "string"
    }
  ],
  "contradictions": [
    {
      "original_statement": "exact conflicting statement from original request or earlier round",
      "conflicting_statement": "exact conflicting statement from new client answers",
      "related_requirement": "string",
      "explanation": "string",
      "severity": "High | Medium | Low",
      "resolution_question": "string"
    }
  ]
}`;
}

export function buildFinalBriefPrompt({
    projectName,
    maskedRequest,
    objectives,
    constraints,
    confirmedItems,
    mentionedItems,
    unclearItems,
    missingItems,
    checklist,
    riskFlags,
    contradictions,
    openQuestions,
    clarificationRounds,
}) {
    const payload = JSON.stringify(
        {
            project_name: projectName,
            original_request: maskedRequest,
            objectives,
            constraints,
            confirmed_items: confirmedItems,
            mentioned_not_yet_confirmed: mentionedItems,
            unclear_items: unclearItems,
            missing_items: missingItems,
            checklist,
            risk_flags: riskFlags,
            contradictions,
            open_questions: openQuestions,
            clarification_rounds: clarificationRounds.map((r) => ({
                round: r.round_number,
                masked_answers: r.masked_answers,
            })),
        },
        null,
        2
    );

    return `You are BriefReady, generating a clean, professional, development-ready project brief from reviewed project information.

CRITICAL RULES:
1. Use ONLY information present in the provided data. NEVER invent client requirements, dates, budgets, or technologies.
2. For any unknown or unconfirmed section or detail, explicitly write "To be confirmed".
3. Keep unresolved requirements, open questions, risks, and contradictions clearly visible — do not hide or smooth over them.
4. Keep wording concise, structured, and suitable for sharing with both clients and developers.
5. Respond with valid JSON only — no markdown code fences, no extra prose.

PROJECT DATA:
${payload}

REQUIRED JSON SCHEMA:
{
  "project_overview": "string (or 'To be confirmed')",
  "objectives": ["string"],
  "functional_requirements": ["string"],
  "deliverables": ["string"],
  "technical_requirements": ["string"],
  "timeline": "string (or 'To be confirmed')",
  "dependencies_and_responsibilities": ["string"],
  "confirmed_requirements": ["string"],
  "unresolved_requirements": ["string"],
  "open_questions": ["string"],
  "risks_and_contradictions": ["string"],
  "acceptance_criteria": ["string"]
}`;
}
