import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateReadiness } from '../src/services/readiness.js';

test('calculates base readiness score transparently from checklist', () => {
    const result = calculateReadiness({
        checklist: [
            { name: 'Catalogue', status: 'confirmed' },
            { name: 'Cart', status: 'confirmed' },
            { name: 'Payments', status: 'confirmed' },
            { name: 'Tracking', status: 'confirmed' },
            { name: 'Images', status: 'pending' },
            { name: 'Admin', status: 'pending' },
            { name: 'Hosting', status: 'unresolved' },
        ],
        unclearItems: [{ requirement: 'Images' }],
        missingItems: [{ requirement: 'Hosting' }],
        riskFlags: [],
        contradictions: [],
    });

    assert.equal(result.baseScore, 57); // 4/7 * 100 = 57.14 -> 57
    assert.equal(result.score, 57);
    assert.equal(result.capped, false);
    assert.ok(result.disclaimer.includes('not an objective guarantee'));
});

test('caps readiness at 60% when a high-severity risk remains unresolved', () => {
    const result = calculateReadiness({
        checklist: [
            { name: 'Catalogue', status: 'confirmed' },
            { name: 'Cart', status: 'confirmed' },
            { name: 'Payments', status: 'confirmed' },
            { name: 'Responsive UI', status: 'confirmed' },
            { name: 'Orders', status: 'pending' },
        ],
        riskFlags: [{ title: 'No launch date', severity: 'High', resolved: false }],
        contradictions: [],
    });

    assert.equal(result.baseScore, 80);
    assert.equal(result.score, 60);
    assert.equal(result.capped, true);
    assert.ok(result.explanation.includes('capped at 60%'));
});

test('caps readiness at 60% when an unresolved contradiction exists', () => {
    const result = calculateReadiness({
        checklist: [
            { name: 'Payments', status: 'confirmed' },
            { name: 'Catalogue', status: 'confirmed' },
        ],
        riskFlags: [],
        contradictions: [
            {
                originalStatement: 'online payments',
                conflictingStatement: 'cash on delivery only',
                status: 'unresolved',
            },
        ],
    });

    assert.equal(result.baseScore, 100);
    assert.equal(result.score, 60);
    assert.equal(result.capped, true);
});
