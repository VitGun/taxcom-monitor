'use strict';

const crypto = require('node:crypto');
const db = require('./db');
const { config } = require('./config');

const ROLE_LABELS = {
  admin: 'Администратор',
  accountant: 'Бухгалтер',
  cashier: 'Кассир'
};

const VALID_ROLES = ['admin', 'accountant', 'cashier'];

const SESSION_COOKIE = 'sid';
const SESSION_MAX_AGE_SECONDS = 604800;
const SCRYPT_KEYLEN = 64;
const SCRYPT_SALT_BYTES = 16;

function hashPassword(password) {
  const salt = crypto.randomBytes(SCRYPT_SALT_BYTES);
  const hash = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

function verifyPassword(password, stored) {
  try {
    if (typeof stored !== 'string') return false;
    const parts = stored.split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const salt = Buffer.from(parts[1], 'base64');
    const expected = Buffer.from(parts[2], 'base64');
    if (!salt.length || !expected.length) return false;
    const actual = crypto.scryptSync(String(password), salt, expected.length);
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch (error) {
    return false;
  }
}

function parseCookies(req) {
  const header = req && req.headers ? req.headers.cookie : '';
  const cookies = {};
  if (!header || typeof header !== 'string') return cookies;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const name = part.slice(0, index).trim();
    if (!name) continue;
    let value = part.slice(index + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    try {
      cookies[name] = decodeURIComponent(value);
    } catch (error) {
      cookies[name] = value;
    }
  }
  return cookies;
}

function sessionCookie(value, maxAge) {
  return `${SESSION_COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}

async function getSessionUser(req) {
  const cookies = parseCookies(req);
  const sid = cookies[SESSION_COOKIE];
  if (!sid) return null;
  const result = await db.query(
    `SELECT u.id, u.login, u.display_name, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.id = $1 AND s.expires_at > now() AND u.active = true`,
    [sid]
  );
  if (!result.rows.length) return null;
  const row = result.rows[0];
  return {
    id: Number(row.id),
    login: row.login,
    displayName: row.display_name,
    role: row.role
  };
}

async function createSession(res, userId) {
  const sid = crypto.randomBytes(24).toString('hex');
  await db.query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES ($1, $2, now() + interval '7 days')`,
    [sid, userId]
  );
  res.setHeader('Set-Cookie', sessionCookie(sid, SESSION_MAX_AGE_SECONDS));
  return sid;
}

async function destroySession(req, res) {
  const cookies = parseCookies(req);
  const sid = cookies[SESSION_COOKIE];
  if (sid) {
    await db.query('DELETE FROM sessions WHERE id = $1', [sid]);
  }
  if (res) res.setHeader('Set-Cookie', sessionCookie('', 0));
  return Boolean(sid);
}

async function ensureBootstrapAdmin() {
  const existing = await db.query('SELECT count(*)::int AS count FROM users');
  if (Number(existing.rows[0].count) > 0) return false;
  const login = String(config.appUser || 'admin').trim() || 'admin';
  const password = String(config.appPassword || 'admin');
  await db.query(
    `INSERT INTO users (login, display_name, role, password_hash, active)
     VALUES ($1, $2, 'admin', $3, true)`,
    [login, 'Администратор', hashPassword(password)]
  );
  return true;
}

async function authenticateUser(login, password) {
  const normalizedLogin = String(login || '').trim();
  if (!normalizedLogin || !password) return null;
  const result = await db.query(
    `SELECT id, login, display_name, role, password_hash, active
       FROM users
      WHERE login = $1`,
    [normalizedLogin]
  );
  if (!result.rows.length) return null;
  const row = result.rows[0];
  if (!row.active) return null;
  if (!verifyPassword(password, row.password_hash)) return null;
  return {
    id: Number(row.id),
    login: row.login,
    displayName: row.display_name,
    role: row.role
  };
}

function hasRole(user, roles) {
  if (!user || !user.role) return false;
  const allowed = Array.isArray(roles) ? roles : [roles];
  return allowed.includes(user.role);
}

module.exports = {
  ROLE_LABELS,
  VALID_ROLES,
  hashPassword,
  verifyPassword,
  parseCookies,
  getSessionUser,
  createSession,
  destroySession,
  ensureBootstrapAdmin,
  authenticateUser,
  hasRole
};
