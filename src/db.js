'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
const { config } = require('./config');

const pool = new Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  statement_timeout: 60000,
  idle_in_transaction_session_timeout: 15000,
  application_name: 'taxcom-monitoring'
});

pool.on('error', (error) => {
  console.error('[db] idle client error:', error.message);
});

async function query(text, params = []) {
  return pool.query(text, params);
}

async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('[db] rollback error:', rollbackError.message);
    }
    throw error;
  } finally {
    client.release();
  }
}

async function runMigrations() {
  const dir = path.join(config.rootDir, 'sql');
  const files = fs
    .readdirSync(dir)
    .filter((name) => /^\d+.*\.sql$/i.test(name))
    .sort();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(742061301)');
    await client.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())'
    );
    const applied = new Set(
      (await client.query('SELECT version FROM schema_migrations')).rows.map((row) => row.version)
    );
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = fs.readFileSync(path.join(dir, file), 'utf8');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      console.log(`[db] applied migration ${file}`);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function getSetting(key, fallback = null) {
  const result = await query('SELECT value FROM settings WHERE key = $1', [key]);
  return result.rows[0] ? result.rows[0].value : fallback;
}

async function setSetting(key, value) {
  await query(
    `INSERT INTO settings (key, value, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)]
  );
}

async function getSmtpSettings() {
  const stored = await getSetting('smtp', {});
  const base = config.smtp;
  const pick = (key, fallback) =>
    stored && stored[key] !== undefined && stored[key] !== null ? stored[key] : fallback;
  const port = Number(pick('port', base.port)) || 587;
  const secureRaw = pick('secure', base.secure);
  const requireTlsRaw = pick('requireTls', base.requireTls ?? false);
  const authMethodRaw = String(pick('authMethod', base.authMethod) || 'CRAM-MD5').trim().toUpperCase();
  return {
    host: String(pick('host', base.host) || '').trim(),
    port: Math.min(65535, Math.max(1, port)),
    secure: secureRaw === true || secureRaw === 'true',
    requireTls: requireTlsRaw === true || requireTlsRaw === 'true' || requireTlsRaw === '1',
    authMethod: authMethodRaw === 'PLAIN' ? 'PLAIN' : 'CRAM-MD5',
    user: String(pick('user', base.user) || '').trim(),
    pass: String(pick('pass', base.pass) || ''),
    from: String(pick('from', base.from) || '').trim(),
    recipients: base.recipients
  };
}

async function getAppSettings() {
  const storedThresholds = await getSetting('thresholds', {});
  const storedAlerts = await getSetting('alerts', {});
  const thresholds = {
    offline_hours: Number(storedThresholds.offline_hours ?? config.thresholds.offlineHours),
    no_receipt_hours: Number(storedThresholds.no_receipt_hours ?? config.thresholds.noReceiptHours),
    alert_cooldown_hours: Number(
      storedThresholds.alert_cooldown_hours ?? config.thresholds.alertCooldownHours
    ),
    error_lookback_hours: Number(storedThresholds.error_lookback_hours ?? 24)
  };
  const alerts = {
    email_enabled: storedAlerts.email_enabled !== false,
    recipients: Array.isArray(storedAlerts.recipients)
      ? storedAlerts.recipients
      : config.smtp.recipients,
    types: {
      offline: storedAlerts.types?.offline !== false,
      no_receipts: storedAlerts.types?.no_receipts !== false,
      error_receipts: storedAlerts.types?.error_receipts !== false
    }
  };
  return { thresholds, alerts };
}

async function close() {
  await pool.end();
}

module.exports = {
  pool,
  query,
  withTransaction,
  runMigrations,
  getSetting,
  setSetting,
  getSmtpSettings,
  getAppSettings,
  close
};
