'use strict';

const assert = require('node:assert');
const {
  maskSecrets,
  truncateText,
  formatBody,
  logEvent,
  listLogs,
  clearLogs,
  pruneLogs
} = require('../src/logs');

const source = { login: 'u', password: 'secret', sessionToken: 'abc', nested: { token: 'xyz' } };
const masked = maskSecrets(source);
assert.strictEqual(masked.login, 'u');
assert.strictEqual(masked.password, '[REDACTED]');
assert.strictEqual(masked.sessionToken, '[REDACTED]');
assert.strictEqual(masked.nested.token, '[REDACTED]');
assert.strictEqual(source.password, 'secret');
assert.strictEqual(source.sessionToken, 'abc');

const jsonMasked = maskSecrets(JSON.stringify({ login: 'u', password: 'secret', sessionToken: 'abc' }));
const jsonParsed = JSON.parse(jsonMasked);
assert.strictEqual(jsonParsed.login, 'u');
assert.strictEqual(jsonParsed.password, '[REDACTED]');
assert.strictEqual(jsonParsed.sessionToken, '[REDACTED]');

const textMasked = maskSecrets('password=secret&token=abc');
assert.ok(textMasked.includes('password=[REDACTED]'));
assert.ok(textMasked.includes('token=[REDACTED]'));
assert.ok(!textMasked.includes('secret'));
assert.ok(!textMasked.includes('abc'));

const headerMasked = maskSecrets('Session-Token: "abc"');
assert.strictEqual(headerMasked, 'Session-Token: "[REDACTED]"');

assert.deepStrictEqual(truncateText(null), { text: '', truncated: false, originalLength: 0 });
assert.deepStrictEqual(truncateText(undefined), { text: '', truncated: false, originalLength: 0 });
assert.deepStrictEqual(truncateText('abc', 10), { text: 'abc', truncated: false, originalLength: 3 });
assert.deepStrictEqual(truncateText('abcdef', 3), { text: 'abc', truncated: true, originalLength: 6 });
const emojiCut = truncateText('a\uD83D\uDE00b', 2);
assert.strictEqual(emojiCut.text, 'a');
assert.strictEqual(emojiCut.truncated, true);

assert.strictEqual(formatBody(null), null);
assert.strictEqual(formatBody(''), null);
const longBody = formatBody({ login: 'u', password: 'secret', data: 'x'.repeat(200) }, 80);
assert.ok(longBody.length <= 80);
assert.ok(longBody.includes('[REDACTED]'));
assert.ok(!longBody.includes('secret'));
assert.ok(formatBody('plain text').length > 0);

assert.strictEqual(typeof logEvent, 'function');
assert.strictEqual(typeof listLogs, 'function');
assert.strictEqual(typeof clearLogs, 'function');
assert.strictEqual(typeof pruneLogs, 'function');

console.log('logs tests passed');
