import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://127.0.0.1:5000';

test('end-to-end sweet shop workflow (analyse -> clarify -> contradiction -> update -> generate -> cleanup)', async () => {
    let createdId = null;

    try {
        // 1. Analyse initial vague client request
        const analyseRes = await fetch(`${BASE_URL}/api/briefs/analyse`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                projectName: '[TEST-SUITE] Sweet Shop E-Commerce',
                clientRequest:
                    'Build a modern e-commerce website quickly for our sweet shop with online payments and all important features. Contact owner@sweetshop-test.in or 9876543210.',
            }),
        });
        assert.equal(analyseRes.status, 201);
        const analyseData = await analyseRes.json();
        assert.ok(analyseData.brief?.id);
        createdId = analyseData.brief.id;

        // Privacy: maskedRequest must redact email and phone
        assert.equal(analyseData.brief.maskedRequest.includes('owner@sweetshop-test.in'), false);
        assert.equal(analyseData.brief.maskedRequest.includes('9876543210'), false);

        // Original request must stay intact
        assert.equal(
            analyseData.brief.originalRequest.includes('online payments'),
            true
        );

        // Core analysis outputs present
        assert.ok(analyseData.brief.clientQuestions.length > 0);
        assert.ok(analyseData.brief.riskFlags.length > 0);
        assert.ok(analyseData.brief.deliverablesChecklist.length > 0);
        assert.equal(analyseData.brief.confirmedItems.length, 0);

        // 2. Get brief by ID
        const getRes = await fetch(`${BASE_URL}/api/briefs/${createdId}`);
        assert.equal(getRes.status, 200);
        const getData = await getRes.json();
        assert.equal(getData.brief.id, createdId);

        // 3. Clarification round with vague answer ("soon") + contradiction ("cash on delivery only") + PII
        const clarifyRes = await fetch(`${BASE_URL}/api/briefs/${createdId}/clarifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                clientAnswers:
                    'We want it launched soon. Also, use cash on delivery only — no online payments. Email updates to manager@sweetshop-test.in.',
                questionsAsked: [
                    'When should the website launch?',
                    'Which payment methods are required?',
                ],
            }),
        });
        assert.equal(clarifyRes.status, 201);
        const clarifyData = await clarifyRes.json();

        // Privacy: masked_answers must redact email
        assert.equal(
            clarifyData.round.maskedAnswers.includes('manager@sweetshop-test.in'),
            false
        );
        assert.equal(
            clarifyData.round.maskedAnswers.includes('[EMAIL_REDACTED]'),
            true
        );

        // Contradiction detector should flag payment conflict
        assert.ok(clarifyData.brief.contradictions.length >= 1);
        assert.equal(clarifyData.brief.contradictions[0].status, 'unresolved');

        // 4. Update checklist & verify readiness recalculates
        const updatedChecklist = clarifyData.brief.deliverablesChecklist.map((item, idx) =>
            idx === 0 ? { ...item, status: 'confirmed', completed: true } : item
        );
        const putRes = await fetch(`${BASE_URL}/api/briefs/${createdId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deliverablesChecklist: updatedChecklist }),
        });
        assert.equal(putRes.status, 200);
        const putData = await putRes.json();
        assert.ok(putData.brief.readinessScore <= 60); // capped due to unresolved contradiction / high risk

        // 5. Generate final 12-section brief
        const genRes = await fetch(`${BASE_URL}/api/briefs/${createdId}/generate`, {
            method: 'POST',
        });
        assert.equal(genRes.status, 200);
        const genData = await genRes.json();
        assert.ok(genData.brief.finalBrief.project_overview);
        assert.ok(genData.brief.draftText.includes('## 1. Project Overview'));
        assert.ok(genData.brief.draftText.includes('## 12. Acceptance Criteria'));
    } finally {
        // Always clean up temporary test record even if an assertion fails
        if (createdId) {
            await fetch(`${BASE_URL}/api/briefs/${createdId}`, {
                method: 'DELETE',
            }).catch(() => {});
        }
    }
});
