import test from 'node:test';
import assert from 'node:assert/strict';
import { maskSensitiveInfo } from '../src/services/masking.js';

test('masks email addresses and phone numbers', () => {
    const input = 'Contact me at owner@sweetshop.in or call +91 98765 43210 for the website.';
    const { maskedText, redactions } = maskSensitiveInfo(input);

    assert.equal(maskedText.includes('owner@sweetshop.in'), false);
    assert.equal(maskedText.includes('98765 43210'), false);
    assert.equal(maskedText.includes('[EMAIL_REDACTED]'), true);
    assert.equal(maskedText.includes('[PHONE_REDACTED]'), true);
    assert.equal(redactions.emails, 1);
    assert.equal(redactions.phones, 1);
});

test('preserves normal project requirements without false redactions', () => {
    const input = 'Build an e-commerce website with 50 products, cart, and launch in 2027.';
    const { maskedText, redactions } = maskSensitiveInfo(input);

    assert.equal(maskedText, input);
    assert.equal(redactions.emails, 0);
    assert.equal(redactions.phones, 0);
});

test('handles empty input safely', () => {
    const result = maskSensitiveInfo('');
    assert.equal(result.maskedText, '');
    assert.deepEqual(result.redactions, { emails: 0, phones: 0 });
});
