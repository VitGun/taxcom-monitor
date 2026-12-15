'use strict';

const db = require('./db');
const { sendAlertDigest } = require('./mailer');

function hoursBetween(from, to) {
  return (to.getTime() - from.getTime()) / (60 * 60 * 1000);
}

function formatDuration(hours) {
  const totalMinutes = Math.max(0, Math.round(hours * 60));
  const days = Math.floor(totalMinutes / 1440);
  const hrs = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `${days} д ${hrs} ч`;
  if (hrs > 0) return `${hrs} ч ${mins} мин`;
  return `${mins} мин`;
}

function formatDateTime(date) {
  if (!date) return 'нет данных';
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

async function evaluateAlerts(now = new Date()) {
  const settings = await db.getAppSettings();
  const { thresholds, alerts: alertSettings } = settings;
  const kktRows = (
    await db.query(`
      SELECT
        k.*,
        (SELECT max(d.doc_datetime) FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true) AS last_receipt_at,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_error = true
           AND d.doc_datetime >= now() - make_interval(hours => $1)) AS error_count
      FROM kkt k
      ORDER BY k.name NULLS LAST, k.kkt_reg_number
    `, [Math.max(1, thresholds.error_lookback_hours)])
  ).rows;

  const errorDocs = (
    await db.query(`
      SELECT id, kkt_id, fd_number, doc_datetime, doc_type, error_reason, total_kop, cashier
      FROM documents
      WHERE is_error = true AND doc_datetime >= now() - make_interval(hours => $1)
      ORDER BY doc_datetime DESC
    `, [Math.max(1, thresholds.error_lookback_hours)])
  ).rows;
  const errorsByKkt = new Map();
  for (const doc of errorDocs) {
    if (!errorsByKkt.has(doc.kkt_id)) errorsByKkt.set(doc.kkt_id, []);
    errorsByKkt.get(doc.kkt_id).push(doc);
  }

  const openRows = (
    await db.query(`SELECT * FROM alerts WHERE status = 'open'`)
  ).rows;
  const openByKkt = new Map();
  for (const alert of openRows) {
    if (!openByKkt.has(alert.kkt_id)) openByKkt.set(alert.kkt_id, new Map());
    openByKkt.get(alert.kkt_id).set(alert.alert_type, alert);
  }

  const stats = { created: 0, updated: 0, resolved: 0, open: 0 };

  for (const kkt of kktRows) {
    const inactive = ['Inactive', 'Deactivation'].includes(kkt.state);
    const desired = new Map();
    if (!inactive) {
      if (alertSettings.types.offline) {
        if (!kkt.last_document_at) {
          desired.set('offline', {
            severity: 'warning',
            message: 'Нет данных о последнем выходе ККТ в сеть',
            details: { value: 'нет данных', last_seen_at: null, threshold_hours: thresholds.offline_hours }
          });
        } else {
          const hours = hoursBetween(new Date(kkt.last_document_at), now);
          if (hours > thresholds.offline_hours) {
            desired.set('offline', {
              severity: hours > thresholds.offline_hours * 2 ? 'critical' : 'warning',
              message: `ККТ не выходила в сеть ${formatDuration(hours)} (порог ${thresholds.offline_hours} ч)`,
              details: {
                value: formatDateTime(kkt.last_document_at),
                last_seen_at: kkt.last_document_at,
                hours,
                threshold_hours: thresholds.offline_hours
              }
            });
          }
        }
      }

      if (alertSettings.types.no_receipts) {
        if (!kkt.last_receipt_at) {
          desired.set('no_receipts', {
            severity: 'warning',
            message: 'Загруженные чеки по ККТ отсутствуют',
            details: { value: 'нет чеков', last_receipt_at: null, threshold_hours: thresholds.no_receipt_hours }
          });
        } else {
          const hours = hoursBetween(new Date(kkt.last_receipt_at), now);
          if (hours > thresholds.no_receipt_hours) {
            desired.set('no_receipts', {
              severity: hours > thresholds.no_receipt_hours * 2 ? 'critical' : 'warning',
              message: `ККТ не отправляла чеки ${formatDuration(hours)} (порог ${thresholds.no_receipt_hours} ч)`,
              details: {
                value: formatDateTime(kkt.last_receipt_at),
                last_receipt_at: kkt.last_receipt_at,
                hours,
                threshold_hours: thresholds.no_receipt_hours
              }
            });
          }
        }
      }

      if (alertSettings.types.error_receipts) {
        const docs = errorsByKkt.get(kkt.id) || [];
        const problemLast = kkt.last_document_state === 'Problem';
        if (docs.length > 0 || problemLast) {
          const reasons = [...new Set(docs.map((doc) => doc.error_reason || 'Ошибка'))];
          desired.set('error_receipts', {
            severity: docs.length > 2 || problemLast ? 'critical' : 'warning',
            message: docs.length
              ? `Чеки с ошибками за ${thresholds.error_lookback_hours} ч: ${docs.length}${reasons.length ? ` (${reasons.join(', ')})` : ''}`
              : 'Такском сообщает о проблеме с последним документом ККТ',
            details: {
              value: docs.length
                ? `${docs.length} шт. · последний ${formatDateTime(docs[0].doc_datetime)}`
                : 'проблема с последним документом',
              count: docs.length,
              last_document_state: kkt.last_document_state,
              receipts: docs.slice(0, 10).map((doc) => ({
                id: doc.id,
                fd: doc.fd_number,
                date: doc.doc_datetime,
                reason: doc.error_reason,
                total_kop: doc.total_kop,
                cashier: doc.cashier
              }))
            }
          });
        }
      }
    }

    const existing = openByKkt.get(kkt.id) || new Map();
    await db.withTransaction(async (client) => {
      for (const [type, alert] of desired.entries()) {
        const prev = existing.get(type);
        if (prev) {
          await client.query(
            `UPDATE alerts SET severity = $2, message = $3, details = $4::jsonb, updated_at = now()
             WHERE id = $1`,
            [prev.id, alert.severity, alert.message, JSON.stringify(alert.details)]
          );
          stats.updated += 1;
        } else {
          await client.query(
            `INSERT INTO alerts (kkt_id, alert_type, status, severity, message, details, opened_at, updated_at)
             VALUES ($1, $2, 'open', $3, $4, $5::jsonb, $6, $6)`,
            [kkt.id, type, alert.severity, alert.message, JSON.stringify(alert.details), now]
          );
          stats.created += 1;
        }
      }
      for (const [type, prev] of existing.entries()) {
        if (!desired.has(type)) {
          await client.query(
            `UPDATE alerts SET status = 'resolved', resolved_at = now(), updated_at = now() WHERE id = $1`,
            [prev.id]
          );
          stats.resolved += 1;
        }
      }
    });
    stats.open += desired.size;
  }

  return { stats, settings };
}

async function notifyOpenAlerts(options = {}) {
  const settings = await db.getAppSettings();
  const cooldownHours = Number(options.cooldownHours ?? settings.thresholds.alert_cooldown_hours);
  if (!settings.alerts.email_enabled) {
    return { status: 'disabled', reason: 'Рассылка предупреждений отключена в настройках' };
  }
  const recipients = Array.isArray(options.recipients)
    ? options.recipients
    : settings.alerts.recipients;
  if (!recipients || recipients.length === 0) {
    await db.query(
      `INSERT INTO email_log (recipients, subject, status, error)
       VALUES ('', 'Сводка предупреждений', 'disabled', 'Не заданы получатели')`
    );
    return { status: 'disabled', reason: 'Не заданы получатели писем' };
  }

  const alerts = (
    await db.query(
      `SELECT a.*, k.name AS kkt_name, k.kkt_reg_number, k.fn_number
       FROM alerts a
       JOIN kkt k ON k.id = a.kkt_id
       WHERE a.status = 'open'
         AND (a.last_notified_at IS NULL OR a.last_notified_at < now() - make_interval(hours => $1))
       ORDER BY
         CASE a.severity WHEN 'critical' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END,
         k.name NULLS LAST, a.alert_type`,
      [Math.max(0, cooldownHours)]
    )
  ).rows;

  if (alerts.length === 0) {
    return { status: 'no_alerts', count: 0 };
  }

  try {
    const result = await sendAlertDigest(alerts, recipients);
    if (result.status !== 'sent') {
      await db.query(
        `INSERT INTO email_log (recipients, subject, status, error, alert_ids)
         VALUES ($1, $2, 'disabled', $3, $4)`,
        [recipients.join(', '), 'Сводка предупреждений', result.error || null, alerts.map((a) => a.id)]
      );
      return { status: 'disabled', reason: result.error };
    }
    await db.withTransaction(async (client) => {
      await client.query(
        `UPDATE alerts SET last_notified_at = now(), notify_count = notify_count + 1
         WHERE id = ANY($1::bigint[])`,
        [alerts.map((alert) => alert.id)]
      );
      await client.query(
        `INSERT INTO email_log (recipients, subject, body_preview, status, alert_ids)
         VALUES ($1, $2, $3, 'sent', $4)`,
        [
          recipients.join(', '),
          result.subject,
          (result.text || '').slice(0, 1000),
          alerts.map((alert) => alert.id)
        ]
      );
    });
    return { status: 'sent', count: alerts.length, recipients, subject: result.subject };
  } catch (error) {
    await db.query(
      `INSERT INTO email_log (recipients, subject, status, error, alert_ids)
       VALUES ($1, $2, 'failed', $3, $4)`,
      [recipients.join(', '), 'Сводка предупреждений', error.message || String(error), alerts.map((a) => a.id)]
    );
    return { status: 'failed', error: error.message || String(error), count: alerts.length };
  }
}

async function runAlertCycle(options = {}) {
  const evaluated = await evaluateAlerts();
  const notified = options.skipEmail ? { status: 'skipped' } : await notifyOpenAlerts(options);
  return { ...evaluated, notified };
}

module.exports = {
  evaluateAlerts,
  notifyOpenAlerts,
  runAlertCycle,
  hoursBetween,
  formatDuration,
  formatDateTime
};
