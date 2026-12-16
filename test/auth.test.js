'use strict';

const assert = require('node:assert');
const { hashPassword, verifyPassword, parseCookies, hasRole, ROLE_LABELS, VALID_ROLES } = require('../src/auth');

const hash1 = hashPassword('secret123');
const hash2 = hashPassword('secret123');
assert.strictEqual(hash1.split('$').length, 3);
assert.strictEqual(hash1.split('$')[0], 'scrypt');
assert.notStrictEqual(hash1, hash2);
assert.strictEqual(verifyPassword('secret123', hash1), true);
assert.strictEqual(verifyPassword('secret123', hash2), true);
assert.strictEqual(verifyPassword('wrong', hash1), false);
assert.strictEqual(verifyPassword('secret123', 'garbage'), false);
assert.strictEqual(verifyPassword('secret123', null), false);
assert.strictEqual(verifyPassword('secret123', 'scrypt$bad'), false);
assert.deepStrictEqual(parseCookies({ headers: { cookie: 'sid=abc123; other=1' } }).sid, 'abc123');
assert.deepStrictEqual(parseCookies({ headers: {} }), {});
assert.strictEqual(hasRole({ role: 'admin' }, ['admin', 'accountant']), true);
assert.strictEqual(hasRole({ role: 'cashier' }, 'admin'), false);
assert.strictEqual(hasRole(null, 'admin'), false);
assert.strictEqual(ROLE_LABELS.admin, 'Администратор');
assert.strictEqual(ROLE_LABELS.accountant, 'Бухгалтер');
assert.strictEqual(ROLE_LABELS.cashier, 'Кассир');
assert.deepStrictEqual(VALID_ROLES, ['admin', 'accountant', 'cashier']);

console.log('auth tests passed');
