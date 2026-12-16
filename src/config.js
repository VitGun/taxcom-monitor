'use strict';

const fs = require('node:fs');
const path = require('node:path');

function loadEnv(filename) {
  const values = {};
  if (!fs.existsSync(filename)) return values;
  const text = fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/, '');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

const rootDir = path.resolve(__dirname, '..');
const fileEnv = loadEnv(path.join(rootDir, '.env'));
const env = { ...fileEnv, ...process.env };

function text(name, fallback = '') {
  const value = env[name];
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function integer(name, fallback) {
  const value = Number.parseInt(text(name), 10);
  return Number.isFinite(value) ? value : fallback;
}

function bool(name, fallback = false) {
  const value = text(name).toLowerCase();
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'on', 'да'].includes(value);
}

function list(name) {
  return text(name)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const config = {
  rootDir,
  env,
  port: integer('PORT', 45781),
  host: text('HOST', '0.0.0.0'),
  appName: text('APP_NAME', 'Такском-Мониторинг'),
  appPublicUrl: text('APP_PUBLIC_URL', 'http://localhost:45781').replace(/\/+$/, ''),
  lanOnly: bool('LAN_ONLY', true),
  appUser: text('APP_USER'),
  appPassword: text('APP_PASSWORD'),
  databaseUrl: text(
    'DATABASE_URL',
    'postgres://postgres:postgres@127.0.0.1:5432/taxcom_monitoring'
  ),
  taxcom: {
    baseUrl: text('TAXCOM_BASE_URL', 'https://api-lk-ofd.taxcom.ru').replace(/\/+$/, ''),
    integrationToken: text('TAXCOM_INTEGRATION_TOKEN'),
    integratorId: text('TAXCOM_INTEGRATOR_ID'),
    login: text('TAXCOM_LOGIN'),
    password: text('TAXCOM_PASSWORD'),
    agreementNumber: text('TAXCOM_AGREEMENT_NUMBER'),
    timeoutMs: integer('TAXCOM_REQUEST_TIMEOUT_MS', 30000)
  },
  smtp: {
    host: text('SMTP_HOST'),
    port: integer('SMTP_PORT', 587),
    secure: bool('SMTP_SECURE', false),
    requireTls: bool('SMTP_REQUIRE_TLS', false),
    authMethod: text('SMTP_AUTH_METHOD', 'CRAM-MD5'),
    user: text('SMTP_USER'),
    pass: text('SMTP_PASS'),
    from: text('MAIL_FROM', 'Такском-Мониторинг <noreply@localhost>'),
    recipients: list('ALERT_RECIPIENTS')
  },
  sync: {
    intervalMinutes: integer('SYNC_INTERVAL_MINUTES', 15),
    initialLookbackDays: integer('INITIAL_LOOKBACK_DAYS', 7)
  },
  thresholds: {
    offlineHours: integer('OFFLINE_HOURS', 24),
    noReceiptHours: integer('NO_RECEIPT_HOURS', 24),
    alertCooldownHours: integer('ALERT_COOLDOWN_HOURS', 12)
  }
};

function maskSecret(value) {
  if (!value) return '';
  if (value.length <= 8) return '••••';
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

function isPrivateAddress(address) {
  if (!address) return false;
  let value = String(address).trim().toLowerCase();
  if (value.startsWith('::ffff:')) value = value.slice(7);
  if (value === '::1' || value === '127.0.0.1' || value === 'localhost') return true;
  if (value.startsWith('127.')) return true;
  if (value.startsWith('10.')) return true;
  const parts = value.split('.').map((part) => Number.parseInt(part, 10));
  if (parts.length === 4 && parts.every((part) => Number.isInteger(part))) {
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  }
  if (value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe80:')) return true;
  return false;
}

module.exports = { config, maskSecret, isPrivateAddress, loadEnv };
