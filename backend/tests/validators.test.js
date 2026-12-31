import test from 'node:test';
import assert from 'node:assert/strict';
import {
    isQuoteInOriginalRequest,
    validateAnalyseInput,
    validateInitialAnalysis,
    validateClarificationEvaluation,
    validateFinalBrief,
} from '../src/services/validators.js';

const ORIGINAL_REQUEST =
    'Build a modern sweet shop e-commerce website quickly with online payments and all important features.';

test('isQuoteInOriginalRequest verifies verbatim quotes case-insensitively', () => {
    assert.equal(isQuoteInOriginalRequest('online payments', ORIGINAL_REQUEST), true);
    assert.equal(isQuoteInOriginalRequest('ONLINE   PAYMENTS', ORIGINAL_REQUEST), true);
    assert.equal(isQuoteInOriginalRequest('drone delivery', ORIGINAL_REQUEST), false);
});

test('validateInitialAnalysis downgrades fabricated quotes from mentioned to unclear', () => {
    const result = validateInitialAnalysis(
        {
            mentioned_items: [
                {
                    requirement: 'Online payments',
                    evidence: 'online payments',
                    explanation: 'Explicitly requested.',
                },
                {
                    requirement: 'Mobile app for iOS',
                    evidence: 'native iOS app',
                    explanation: 'Claimed by model without evidence.',
                },
            ],
            unclear_items: [
                {
                    requirement: 'Delivery speed',
                    evidence: 'quickly',
                    explanation: 'Vague timeline.',
                },
            ],
            missing_items: [
                {
                    requirement: 'Launch date',
                    explanation: 'No date specified.',
                },
            ],
            risk_flags: [
                { title: 'Vague timeline', severity: 'high', explanation: '"quickly" has no deadline.' },
            ],
            client_questions: [
                { question: 'Low priority question?', priority: 'low' },
                { question: 'What is the launch date?', priority: 'high' },
            ],
        },
        ORIGINAL_REQUEST
    );

    assert.equal(result.mentioned_items.length, 1);
    assert.equal(result.mentioned_items[0].requirement, 'Online payments');
    assert.equal(result.mentioned_items[0].confirmed, false);

    // Fabricated quote downgraded to unclear with needsReview=true
    const downgraded = result.unclear_items.find((i) => i.requirement === 'Mobile app for iOS');
    assert.ok(downgraded);
    assert.equal(downgraded.needsReview, true);

    // Confirmed list must start empty
    assert.equal(result.confirmed_items.length, 0);

    // Questions sorted high priority first
    assert.equal(result.client_questions[0].priority, 'high');
});

test('validateAnalyseInput rejects empty or overly short requests', () => {
    assert.throws(() => validateAnalyseInput({ projectName: '', clientRequest: ORIGINAL_REQUEST }));
    assert.throws(() => validateAnalyseInput({ projectName: 'Sweet Shop', clientRequest: 'short' }));
});

test('validateClarificationEvaluation keeps contradictions unresolved', () => {
    const ev = validateClarificationEvaluation({
        summary: 'Found a payment conflict.',
        contradictions: [
            {
                original_statement: 'online payments',
                conflicting_statement: 'cash on delivery only',
                related_requirement: 'Payment method',
                explanation: 'Payment requirements conflict.',
                severity: 'High',
                resolution_question: 'Should we support online payments, COD only, or both?',
            },
        ],
        follow_up_questions: [
            { question: 'What exact launch date do you expect?', priority: 'high' },
        ],
    });

    assert.equal(ev.contradictions.length, 1);
    assert.equal(ev.contradictions[0].status, 'unresolved');
    assert.equal(ev.followUpQuestions.length, 1);
});

test('validateFinalBrief defaults unknown fields to "To be confirmed"', () => {
    const brief = validateFinalBrief({ project_overview: 'Online store for a local sweet shop.' });
    assert.equal(brief.project_overview, 'Online store for a local sweet shop.');
    assert.equal(brief.timeline, 'To be confirmed');
    assert.deepEqual(brief.acceptance_criteria, ['To be confirmed']);
});
