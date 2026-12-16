'use strict';

const SENSITIVE_KEY = /password|pass$|token|secret|authorization|cookie|api[-_]?key/i;
const SECRET_KEYWORDS = '(?:sessionToken|Session-Token|Integration-Token|password|authorization|token|secret)';
const SECRET_PATTERN = new RegExp(
  '(\\b' + SECRET_KEYWORDS + '\\b)(["\']?\\s*[:=]\\s*)(["\']?)([^"\'\\s,;&}]+)(\\3)',
  'gi'
);
const REDACTED = '[REDACTED]';
const VALID_LEVELS = ['debug', 'info', 'warn', 'error'];
const MAX_BODY_LENGTH = 8000;

function maskString(text) {
  return text.replace(
    SECRET_PATTERN,
    (match, key, separator, quote, value, closingQuote) =>
      `${key}${separator}${quote}${REDACTED}${closingQuote}`
  );
}

function maskSecrets(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') {
          return JSON.stringify(maskSecrets(parsed));
        }
      } catch (error) {
        return maskString(value);
      }
    }
    return maskString(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => maskSecrets(item));
  }
  if (value && typeof value === 'object') {
    if (value instanceof Date) return value;
    const copy = {};
    for (const [key, item] of Object.entries(value)) {
      copy[key] = SENSITIVE_KEY.test(key) ? REDACTED : maskSecrets(item);
    }
    return copy;
  }
  return value;
}

function truncateText(value, maxLength = 8000) {
  if (value === null || value === undefined) {
    return { text: '', truncated: false, originalLength: 0 };
  }
  const text = typeof value === 'string' ? value : String(value);
  const originalLength = text.length;
  const numericLimit = Number(maxLength);
  const limit = Number.isFinite(numericLimit) ? Math.max(0, Math.trunc(numericLimit)) : 8000;
  if (text.length <= limit) {
    return { text, truncated: false, originalLength };
  }
  let cut = text.slice(0, limit);
  if (cut.length > 0) {
    const lastCode = cut.charCodeAt(cut.length - 1);
    if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
      cut = cut.slice(0, -1);
    }
  }
  return { text: cut, truncated: true, originalLength };
}

function formatBody(value, maxLength = 8000) {
  if (value === null || value === undefined) return null;
  const masked = maskSecrets(value);
  let text;
  if (typeof masked === 'string') {
    text = masked;
  } else {
    try {
      text = JSON.stringify(masked);
    } catch (error) {
      text = String(masked);
    }
  }
  if (text === null || text === undefined) return null;
  const result = truncateText(text, maxLength);
  if (!result.text) return null;
  return result.text;
}

function toIntOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? Math.trunc(num) : null;
}

function logEvent(entry) {
  try {
    const options = entry && typeof entry === 'object' ? entry : {};
    const level = VALID_LEVELS.includes(options.level) ? options.level : 'info';
    const source = options.source ? String(options.source) : 'server';
    const message =
      options.message === null || options.message === undefined ? '' : String(options.message);
    const method = options.method ? String(options.method) : null;
    const path = options.path ? String(options.path) : null;
    const status = toIntOrNull(options.status);
    const durationMs = toIntOrNull(options.durationMs);
    const requestBody = formatBody(options.requestBody, MAX_BODY_LENGTH);
    const responseBody = formatBody(options.responseBody, MAX_BODY_LENGTH);
    const errorText = options.error
      ? options.error instanceof Error
        ? options.error.message
        : String(options.error)
      : null;
    const actor = options.actor ? String(options.actor) : null;
    const maskedDetails =
      options.details === null || options.details === undefined
        ? null
        : maskSecrets(options.details);
    const detailsJson = maskedDetails === null ? null : JSON.stringify(maskedDetails);

    const parts = [`[log:${source}]`, level];
    if (message) parts.push(message);
    if (method) parts.push(method);
    if (path) parts.push(path);
    if (status !== null) parts.push(String(status));
    if (durationMs !== null) parts.push(`${durationMs}ms`);
    const output =
      level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    output(parts.join(' '));
    if (responseBody) output(`response: ${responseBody}`);

    const db = require('./db');
    const promise = db.query(
      `INSERT INTO app_logs
        (level, source, message, method, path, status, duration_ms, request_body, response_body, error, actor, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)`,
      [
        level,
        source,
        message,
        method,
        path,
        status,
        durationMs,
        requestBody,
        responseBody,
        errorText,
        actor,
        detailsJson
      ]
    );
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {});
    }
  } catch (error) {}
}

async function listLogs({ limit = 100, offset = 0, level, source, search, from, to } = {}) {
  const { query } = require('./db');
  const conditions = [];
  const params = [];
  if (level) {
    params.push(String(level));
    conditions.push(`level = $${params.length}`);
  }
  if (source) {
    params.push(String(source));
    conditions.push(`source = $${params.length}`);
  }
  if (search) {
    const escaped = String(search).replace(/[!%_]/g, '!$&');
    params.push(`%${escaped}%`);
    const idx = params.length;
    conditions.push(
      `(message ILIKE $${idx} ESCAPE '!' OR path ILIKE $${idx} ESCAPE '!' OR error ILIKE $${idx} ESCAPE '!' OR response_body ILIKE $${idx} ESCAPE '!')`
    );
  }
  if (from) {
    params.push(from);
    conditions.push(`created_at >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    conditions.push(`created_at <= $${params.length}`);
  }
  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  const numericLimit = Number(limit);
  const safeLimit = Number.isFinite(numericLimit)
    ? Math.min(500, Math.max(1, Math.trunc(numericLimit)))
    : 100;
  const numericOffset = Number(offset);
  const safeOffset = Number.isFinite(numericOffset) ? Math.max(0, Math.trunc(numericOffset)) : 0;
  const itemsResult = await query(
    `SELECT id, created_at, level, source, message, method, path, status, duration_ms,
            request_body, response_body, error, actor, details
       FROM app_logs${where}
      ORDER BY id DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, safeLimit, safeOffset]
  );
  const totalResult = await query(
    `SELECT count(*)::int AS total FROM app_logs${where}`,
    params
  );
  const items = itemsResult.rows.map((row) => ({
    id: Number(row.id),
    createdAt: row.created_at,
    level: row.level,
    source: row.source,
    message: row.message,
    method: row.method,
    path: row.path,
    status: row.status === null || row.status === undefined ? null : Number(row.status),
    durationMs:
      row.duration_ms === null || row.duration_ms === undefined ? null : Number(row.duration_ms),
    requestBody: row.request_body,
    responseBody: row.response_body,
    error: row.error,
    actor: row.actor,
    details: row.details
  }));
  const total = Number(totalResult.rows[0] ? totalResult.rows[0].total : 0);
  return { items, total };
}

async function clearLogs() {
  const { query } = require('./db');
  const result = await query('DELETE FROM app_logs');
  return result.rowCount;
}

async function pruneLogs(days = 30) {
  const { query } = require('./db');
  const numericDays = Number(days);
  const safeDays = Number.isFinite(numericDays) && numericDays >= 0 ? Math.trunc(numericDays) : 30;
  const result = await query(
    'DELETE FROM app_logs WHERE created_at < now() - make_interval(days => $1::int)',
    [safeDays]
  );
  return result.rowCount;
}

module.exports = {
  maskSecrets,
  truncateText,
  formatBody,
  logEvent,
  listLogs,
  clearLogs,
  pruneLogs
};
