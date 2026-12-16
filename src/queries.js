'use strict';

const QRCode = require('qrcode');
const db = require('./db');
const { config, maskSecret } = require('./config');
const { TaxcomClient, toTaxcomDate } = require('./taxcom');
const {
  buildReadableReceipt,
  buildQrPayload,
  DOC_TYPE_LABELS,
  labelForTaxation,
  labelForAccounting
} = require('./normalize');
const { buildTurnoverReport } = require('./turnover-report');

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseNumberInShiftList(value) {
  const tokens = String(value ?? '')
    .split(/[\s,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const numbers = [];
  for (const token of tokens) {
    if (!/^\d+$/.test(token)) continue;
    const number = Number(token);
    if (Number.isInteger(number) && number >= 0 && number <= 2147483647) numbers.push(number);
  }
  return [...new Set(numbers)];
}

function parseAmountKopecks(value) {
  const raw = String(value ?? '').trim().replace(/[\s\u00a0]/g, '').replace(',', '.');
  if (!raw) return null;
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(raw)) {
    throw new Error('Некорректная сумма: укажите число, например 1234,56');
  }
  const [rub, kop = ''] = raw.split('.');
  const total = Number(rub) * 100 + Number((kop + '00').slice(0, 2));
  if (!Number.isSafeInteger(total)) {
    throw new Error('Слишком большая сумма');
  }
  return total;
}

function mapKktRow(row) {
  if (!row) return null;
  return {
    id: num(row.id),
    kktRegNumber: row.kkt_reg_number,
    kktFactoryNumber: row.kkt_factory_number,
    fnNumber: row.fn_number,
    name: row.name,
    model: row.model,
    isMobile: Boolean(row.is_mobile),
    state: row.state,
    problemIndicator: row.problem_indicator,
    shiftStatus: row.shift_status,
    fnState: row.fn_state,
    fnRegDate: row.fn_reg_date,
    fnExpireDate: row.fn_expire_date,
    fnMonthsCount: row.fn_months_count,
    cashdeskEndDate: row.cashdesk_end_date,
    lastDocumentAt: row.last_document_at,
    lastDocumentState: row.last_document_state,
    outletId: row.outlet_id,
    outletName: row.outlet_name,
    outletCode: row.outlet_code,
    outletAddress: row.outlet_address,
    isSelfService: row.is_self_service,
    partnerName: row.partner_name,
    partnerInn: row.partner_inn,
    partnerContactName: row.partner_contact_name,
    partnerContactPhone: row.partner_contact_phone,
    partnerContactEmail: row.partner_contact_email,
    firstSeenAt: row.first_seen_at,
    updatedAt: row.updated_at,
    lastSyncAt: row.last_sync_at,
    lastSyncError: row.last_sync_error,
    openAlerts: row.open_alerts !== undefined ? num(row.open_alerts) : undefined,
    lastReceiptAt: row.last_receipt_at,
    receipts24h: row.receipts_24h !== undefined ? num(row.receipts_24h) : undefined,
    errorReceipts24h: row.error_receipts_24h !== undefined ? num(row.error_receipts_24h) : undefined,
    receipts30d: row.receipts_30d !== undefined ? num(row.receipts_30d) : undefined
  };
}

function mapDocumentRow(row) {
  return {
    id: num(row.id),
    kktId: num(row.kkt_id),
    kktName: row.kkt_name,
    kktRegNumber: row.kkt_reg_number,
    fnNumber: row.fn_number,
    shiftNumber: row.shift_number,
    docType: row.doc_type,
    docTypeLabel: DOC_TYPE_LABELS[String(row.doc_type)] || `Документ ${row.doc_type}`,
    fdNumber: row.fd_number !== null && row.fd_number !== undefined ? num(row.fd_number) : null,
    numberInShift: row.number_in_shift !== undefined ? row.number_in_shift : null,
    fpd: row.fpd,
    datetime: row.doc_datetime,
    cashier: row.cashier,
    taxationSystem: row.taxation_system,
    taxationLabel: labelForTaxation(row.taxation_system),
    accountingType: row.accounting_type,
    accountingLabel: labelForAccounting(row.accounting_type),
    totalKop: num(row.total_kop),
    cashKop: num(row.cash_kop),
    electronicKop: num(row.electronic_kop),
    prepaidKop: num(row.prepaid_kop),
    postpaidKop: num(row.postpaid_kop),
    counterclaimsKop: num(row.counterclaims_kop),
    isReceipt: row.is_receipt,
    isCorrection: row.is_correction,
    isError: row.is_error,
    errorReason: row.error_reason,
    infoLoaded: Boolean(row.info_loaded_at),
    infoError: row.info_error
  };
}

async function getThresholds() {
  const settings = await db.getAppSettings();
  return settings.thresholds;
}

async function getDashboard() {
  const settings = await db.getAppSettings();
  const smtp = await db.getSmtpSettings();
  const thresholds = settings.thresholds;
  const [kktCounts, alertCounts, lastRun, receiptsToday, emailStatus] = await Promise.all([
    db.query(`
      SELECT
        count(*)::int AS total,
        count(*) FILTER (WHERE state IN ('Active', 'working'))::int AS active,
        count(*) FILTER (WHERE state IN ('Expired', 'Inactive', 'FNSRegistrationError'))::int AS stopped,
        count(*) FILTER (WHERE last_document_at IS NULL OR last_document_at < now() - make_interval(hours => $1))::int AS offline,
        count(*) FILTER (WHERE problem_indicator = 'Problem')::int AS problem
      FROM kkt
    `, [thresholds.offline_hours]),
    db.query(`
      SELECT
        count(*) FILTER (WHERE status = 'open')::int AS open,
        count(*) FILTER (WHERE status = 'open' AND severity = 'critical')::int AS critical,
        count(*) FILTER (WHERE status = 'open' AND severity = 'warning')::int AS warning,
        count(*) FILTER (WHERE status = 'open' AND alert_type = 'offline')::int AS offline,
        count(*) FILTER (WHERE status = 'open' AND alert_type = 'no_receipts')::int AS no_receipts,
        count(*) FILTER (WHERE status = 'open' AND alert_type = 'error_receipts')::int AS error_receipts,
        count(*) FILTER (WHERE status = 'open' AND last_notified_at IS NULL)::int AS not_notified
      FROM alerts
    `),
    db.query(`SELECT * FROM sync_runs ORDER BY started_at DESC LIMIT 1`),
    db.query(`
      SELECT count(*)::int AS receipts, count(*) FILTER (WHERE is_error = true)::int AS errors,
             COALESCE(sum(total_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS income_kop,
             COALESCE(sum(total_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS return_kop
      FROM documents
      WHERE is_receipt = true AND doc_datetime >= date_trunc('day', now())
    `),
    db.query(`SELECT status, created_at, error FROM email_log ORDER BY created_at DESC LIMIT 1`)
  ]);
  const kkt = kktCounts.rows[0] || {};
  const alerts = alertCounts.rows[0] || {};
  const today = receiptsToday.rows[0] || {};
  return {
    kkt: {
      total: num(kkt.total),
      active: num(kkt.active),
      stopped: num(kkt.stopped),
      offline: num(kkt.offline),
      problem: num(kkt.problem)
    },
    alerts: {
      open: num(alerts.open),
      critical: num(alerts.critical),
      warning: num(alerts.warning),
      offline: num(alerts.offline),
      noReceipts: num(alerts.no_receipts),
      errorReceipts: num(alerts.error_receipts),
      notNotified: num(alerts.not_notified)
    },
    today: {
      receipts: num(today.receipts),
      errors: num(today.errors),
      incomeKop: num(today.income_kop),
      returnKop: num(today.return_kop)
    },
    lastSyncRun: lastRun.rows[0]
      ? {
          id: num(lastRun.rows[0].id),
          startedAt: lastRun.rows[0].started_at,
          finishedAt: lastRun.rows[0].finished_at,
          status: lastRun.rows[0].status,
          trigger: lastRun.rows[0].trigger_source,
          stats: lastRun.rows[0].stats,
          error: lastRun.rows[0].error
        }
      : null,
    lastEmail: emailStatus.rows[0]
      ? {
          status: emailStatus.rows[0].status,
          createdAt: emailStatus.rows[0].created_at,
          error: emailStatus.rows[0].error
        }
      : null,
    smtpConfigured: Boolean(smtp.host),
    syncIntervalMinutes: config.sync.intervalMinutes,
    thresholds
  };
}

async function listKkt() {
  const rows = (
    await db.query(`
      SELECT
        k.*,
        (SELECT count(*)::int FROM alerts a WHERE a.kkt_id = k.id AND a.status = 'open') AS open_alerts,
        (SELECT max(d.doc_datetime) FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true) AS last_receipt_at,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true
          AND d.doc_datetime >= now() - interval '24 hours') AS receipts_24h,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_error = true
          AND d.doc_datetime >= now() - interval '24 hours') AS error_receipts_24h,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true
          AND d.doc_datetime >= now() - interval '30 days') AS receipts_30d
      FROM kkt k
      ORDER BY
        CASE k.problem_indicator WHEN 'Problem' THEN 0 WHEN 'Warning' THEN 1 ELSE 2 END,
        k.name NULLS LAST, k.kkt_reg_number
    `)
  ).rows;
  return rows.map(mapKktRow);
}

async function setKktMobile(id, isMobile) {
  const result = await db.query(
    `UPDATE kkt SET is_mobile = $2, updated_at = now() WHERE id = $1 RETURNING *`,
    [id, Boolean(isMobile)]
  );
  return result.rows.length ? mapKktRow(result.rows[0]) : null;
}

async function getKkt(id) {
  const row = (
    await db.query(
      `SELECT k.*,
        (SELECT count(*)::int FROM alerts a WHERE a.kkt_id = k.id AND a.status = 'open') AS open_alerts,
        (SELECT max(d.doc_datetime) FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true) AS last_receipt_at,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true
          AND d.doc_datetime >= now() - interval '24 hours') AS receipts_24h,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_error = true
          AND d.doc_datetime >= now() - interval '24 hours') AS error_receipts_24h,
        (SELECT count(*)::int FROM documents d WHERE d.kkt_id = k.id AND d.is_receipt = true
          AND d.doc_datetime >= now() - interval '30 days') AS receipts_30d
       FROM kkt k WHERE k.id = $1`,
      [id]
    )
  ).rows[0];
  if (!row) return null;
  const alerts = (
    await db.query(
      `SELECT * FROM alerts WHERE kkt_id = $1 ORDER BY (status = 'open') DESC, opened_at DESC LIMIT 20`,
      [id]
    )
  ).rows.map(mapAlertRow);
  const shifts = (
    await db.query(
      `SELECT * FROM shifts WHERE kkt_id = $1 ORDER BY shift_number DESC NULLS LAST, open_at DESC NULLS LAST LIMIT 20`,
      [id]
    )
  ).rows.map((shift) => ({
    id: num(shift.id),
    shiftNumber: shift.shift_number,
    openAt: shift.open_at,
    closeAt: shift.close_at,
    receiptCount: shift.receipt_count
  }));
  const lastReceipts = (
    await db.query(
      `SELECT d.*, k.name AS kkt_name, k.kkt_reg_number
       FROM documents d JOIN kkt k ON k.id = d.kkt_id
       WHERE d.kkt_id = $1 AND d.is_receipt = true
       ORDER BY d.doc_datetime DESC LIMIT 10`,
      [id]
    )
  ).rows.map(mapDocumentRow);
  return {
    kkt: mapKktRow(row),
    raw: row.raw,
    infoRaw: row.info_raw,
    alerts,
    shifts,
    lastReceipts
  };
}

function mapAlertRow(row) {
  return {
    id: num(row.id),
    kktId: num(row.kkt_id),
    kktName: row.kkt_name,
    kktRegNumber: row.kkt_reg_number,
    fnNumber: row.fn_number,
    alertType: row.alert_type,
    status: row.status,
    severity: row.severity,
    message: row.message,
    details: row.details,
    openedAt: row.opened_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
    lastNotifiedAt: row.last_notified_at,
    notifyCount: row.notify_count !== undefined ? num(row.notify_count) : undefined
  };
}

async function listAlerts({ status = 'open', limit = 200 } = {}) {
  const params = [];
  let where = '';
  if (status && status !== 'all') {
    params.push(status);
    where = `WHERE a.status = $${params.length}`;
  }
  params.push(Math.min(Math.max(Number(limit) || 200, 1), 1000));
  const rows = (
    await db.query(
      `SELECT a.*, k.name AS kkt_name, k.kkt_reg_number, k.fn_number
       FROM alerts a JOIN kkt k ON k.id = a.kkt_id
       ${where}
       ORDER BY (a.status = 'open') DESC,
         CASE a.severity WHEN 'critical' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END,
         a.opened_at DESC
       LIMIT $${params.length}`,
      params
    )
  ).rows;
  return rows.map(mapAlertRow);
}

async function listReceiptCashiers() {
  const rows = (
    await db.query(`
      SELECT DISTINCT btrim(cashier) AS cashier
      FROM documents
      WHERE is_receipt = true
        AND cashier IS NOT NULL
        AND btrim(cashier) <> ''
      ORDER BY cashier
    `)
  ).rows;
  return rows.map((row) => row.cashier);
}

async function listReceipts(filters = {}) {
  const where = ['d.is_receipt = true'];
  const params = [];
  if (filters.kktId) {
    params.push(Number(filters.kktId));
    where.push(`d.kkt_id = $${params.length}`);
  }
  if (filters.from) {
    params.push(filters.from);
    where.push(`d.doc_datetime >= $${params.length}`);
  }
  if (filters.to) {
    params.push(filters.to);
    where.push(`d.doc_datetime < $${params.length}`);
  }
  if (filters.cashier) {
    params.push(filters.cashier);
    where.push(`d.cashier = $${params.length}`);
  }
  if (filters.type) {
    params.push(String(filters.type));
    where.push(`d.doc_type = $${params.length}`);
  }
  if (filters.onlyErrors === true || filters.onlyErrors === '1' || filters.onlyErrors === 'true') {
    where.push('d.is_error = true');
  }
  if (filters.numberInShift !== undefined && filters.numberInShift !== null && filters.numberInShift !== '') {
    const numbers = parseNumberInShiftList(filters.numberInShift);
    if (numbers.length) {
      params.push(numbers);
      where.push(`d.number_in_shift = ANY($${params.length}::int[])`);
    }
  }
  if (filters.amountKop !== undefined && filters.amountKop !== null) {
    params.push(Number(filters.amountKop));
    where.push(`d.total_kop = $${params.length}`);
  }
  if (filters.search) {
    const search = String(filters.search).trim();
    if (search) {
      const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
      params.push(pattern);
      const conditions = [
        `k.name ILIKE $${params.length}`,
        `k.kkt_reg_number ILIKE $${params.length}`,
        `d.cashier ILIKE $${params.length}`,
        `d.fd_number::text LIKE $${params.length}`,
        `EXISTS (
           SELECT 1
           FROM jsonb_array_elements(
             CASE
               WHEN jsonb_typeof(d.document_info->'document'->'1059') = 'array'
               THEN d.document_info->'document'->'1059'
               ELSE '[]'::jsonb
             END
           ) AS position
           WHERE COALESCE(position->>'1030', '') ILIKE $${params.length}
         )`
      ];
      if (/^\d+(?:[\s,;]+\d+)+$|^\d+$/.test(search)) {
        const numbers = parseNumberInShiftList(search);
        if (numbers.length) {
          params.push(numbers);
          conditions.push(`d.number_in_shift = ANY($${params.length}::int[])`);
        }
      }
      where.push(`(${conditions.join(' OR ')})`);
    }
  }
  const whereSql = where.join(' AND ');
  const countResult = await db.query(
    `SELECT count(*)::int AS total
     FROM documents d JOIN kkt k ON k.id = d.kkt_id
     WHERE ${whereSql}`,
    params
  );
  const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 200);
  const offset = Math.max(Number(filters.offset) || 0, 0);
  params.push(limit, offset);
  const rows = (
    await db.query(
      `SELECT d.*, k.name AS kkt_name, k.kkt_reg_number
       FROM documents d JOIN kkt k ON k.id = d.kkt_id
       WHERE ${whereSql}
       ORDER BY d.doc_datetime DESC, d.fd_number DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    )
  ).rows;
  return { total: num(countResult.rows[0]?.total), items: rows.map(mapDocumentRow), limit, offset };
}

async function getReceiptRow(id) {
  const row = (
    await db.query(
      `SELECT d.*, k.name AS kkt_name, k.kkt_reg_number, k.kkt_factory_number, k.model AS kkt_model
       FROM documents d JOIN kkt k ON k.id = d.kkt_id WHERE d.id = $1`,
      [id]
    )
  ).rows[0];
  return row || null;
}

async function getReceipt(id, { loadInfo = true } = {}) {
  let row = await getReceiptRow(id);
  if (!row) return null;
  if (loadInfo && !row.document_info && !row.info_error) {
    try {
      const api = new TaxcomClient();
      const payload = await api.getDocumentInfo(row.fn_number, row.fd_number);
      await db.query(
        `UPDATE documents SET document_info = $2::jsonb, info_loaded_at = now(), info_error = NULL, updated_at = now() WHERE id = $1`,
        [id, JSON.stringify(payload)]
      );
      await db.query(
        `INSERT INTO document_load_attempts (kkt_id, fn_number, fd_number, success) VALUES ($1,$2,$3,true)`,
        [row.kkt_id, row.fn_number, row.fd_number]
      );
      row = await getReceiptRow(id);
    } catch (error) {
      const message = error.message || String(error);
      await db.query(
        `UPDATE documents SET info_error = $2, updated_at = now() WHERE id = $1`,
        [id, message]
      );
      await db.query(
        `INSERT INTO document_load_attempts (kkt_id, fn_number, fd_number, success, error) VALUES ($1,$2,$3,false,$4)`,
        [row.kkt_id, row.fn_number, row.fd_number, message]
      );
      row = await getReceiptRow(id);
    }
  }
  const readable = row.document_info ? buildReadableReceipt(row.document_info, row) : null;
  if (readable && !readable.meta.user && readable.meta.inn) {
    const userFallback = (
      await db.query(
        `SELECT document_info->'document'->>'1048' AS user_name
         FROM documents
         WHERE document_info IS NOT NULL
           AND COALESCE(document_info->'document'->>'1048', '') <> ''
           AND btrim(document_info->'document'->>'1018') = $1
         ORDER BY doc_datetime DESC
         LIMIT 1`,
        [readable.meta.inn]
      )
    ).rows[0];
    if (userFallback?.user_name) {
      readable.meta.user = userFallback.user_name.trim().replace(/\s+/g, ' ');
    }
  }
  if (readable && !readable.meta.place) {
    const placeFallback = (
      await db.query(
        `SELECT document_info->'document'->>'1187' AS place
         FROM documents
         WHERE kkt_id = $1
           AND document_info IS NOT NULL
           AND COALESCE(document_info->'document'->>'1187', '') <> ''
         ORDER BY doc_datetime DESC
         LIMIT 1`,
        [row.kkt_id]
      )
    ).rows[0];
    if (placeFallback?.place) {
      readable.meta.place = placeFallback.place.trim().replace(/\s+/g, ' ');
    } else {
      readable.meta.place = row.kkt_name || null;
    }
  }
  const qrPayload = buildQrPayload(readable, row);
  let qrDataUrl = null;
  try {
    qrDataUrl = await QRCode.toDataURL(qrPayload, {
      margin: 1,
      width: 220,
      errorCorrectionLevel: 'M'
    });
  } catch {
    qrDataUrl = null;
  }
  return {
    receipt: mapDocumentRow(row),
    readable,
    qrPayload,
    qrDataUrl,
    documentInfo: row.document_info,
    infoError: row.info_error,
    raw: row.raw,
    kkt: {
      id: num(row.kkt_id),
      name: row.kkt_name,
      regNumber: row.kkt_reg_number,
      factoryNumber: row.kkt_factory_number,
      model: row.kkt_model
    }
  };
}

async function loadReceiptInfoIfNeeded(id) {
  const row = await getReceiptRow(id);
  if (!row) return null;
  if (!row.document_info && !row.info_error) {
    return getReceipt(id, { loadInfo: true });
  }
  return getReceipt(id, { loadInfo: false });
}

async function retryReceiptInfo(id) {
  await db.query('UPDATE documents SET info_error = NULL WHERE id = $1', [id]);
  return getReceipt(id, { loadInfo: true });
}

function addReportRow(acc, row) {
  const incomeKop = num(row.income_sum);
  const returnKop = num(row.return_sum);
  acc.incomeCount += num(row.income_count);
  acc.returnCount += num(row.return_count);
  acc.incomeSum += incomeKop;
  acc.returnSum += returnKop;
  acc.netSum = acc.incomeSum - acc.returnSum;
  for (const form of ['cash', 'electronic', 'prepaid', 'postpaid', 'counterclaims']) {
    acc.forms[form].income += num(row[`${form}_income`]);
    acc.forms[form].return += num(row[`${form}_return`]);
  }
}

async function getReport(kktId, from, to) {
  const kktRow = (
    await db.query(`SELECT * FROM kkt WHERE id = $1`, [kktId])
  ).rows[0];
  if (!kktRow) return null;

  const rows = (
    await db.query(
      `WITH receipt_docs AS (
         SELECT
           d.*,
           (d.doc_datetime AT TIME ZONE 'Asia/Yekaterinburg')::date AS report_date
         FROM documents d
         WHERE d.kkt_id = $1
           AND d.is_receipt = true
           AND d.doc_datetime >= $2
           AND d.doc_datetime < $3
       )
       SELECT
         to_char(report_date, 'YYYY-MM-DD') AS report_date,
         COALESCE(NULLIF(cashier, ''), 'Не указан') AS cashier,
         count(*) FILTER (WHERE accounting_type = 'Income')::int AS income_count,
         count(*) FILTER (WHERE accounting_type = 'IncomeReturn')::int AS return_count,
         count(*) FILTER (WHERE accounting_type IN ('Expenditure', 'ExpenditureReturn'))::int AS other_count,
         COALESCE(sum(total_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS income_sum,
         COALESCE(sum(total_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS return_sum,
         COALESCE(sum(cash_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS cash_income,
         COALESCE(sum(cash_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS cash_return,
         COALESCE(sum(electronic_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS electronic_income,
         COALESCE(sum(electronic_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS electronic_return,
         COALESCE(sum(prepaid_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS prepaid_income,
         COALESCE(sum(prepaid_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS prepaid_return,
         COALESCE(sum(postpaid_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS postpaid_income,
         COALESCE(sum(postpaid_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS postpaid_return,
         COALESCE(sum(counterclaims_kop) FILTER (WHERE accounting_type = 'Income'), 0)::bigint AS counterclaims_income,
         COALESCE(sum(counterclaims_kop) FILTER (WHERE accounting_type = 'IncomeReturn'), 0)::bigint AS counterclaims_return
       FROM receipt_docs
       GROUP BY report_date, COALESCE(NULLIF(cashier, ''), 'Не указан')
       ORDER BY report_date, cashier`,
      [kktId, from, to]
    )
  ).rows;

  const totals = {
    incomeCount: 0,
    returnCount: 0,
    otherCount: 0,
    incomeSum: 0,
    returnSum: 0,
    netSum: 0,
    forms: {
      cash: { income: 0, return: 0 },
      electronic: { income: 0, return: 0 },
      prepaid: { income: 0, return: 0 },
      postpaid: { income: 0, return: 0 },
      counterclaims: { income: 0, return: 0 }
    }
  };
  const mappedRows = rows.map((row) => {
    const mapped = {
      reportDate: row.report_date,
      cashier: row.cashier || 'Не указан',
      incomeCount: num(row.income_count),
      returnCount: num(row.return_count),
      otherCount: num(row.other_count),
      incomeSum: num(row.income_sum),
      returnSum: num(row.return_sum),
      netSum: num(row.income_sum) - num(row.return_sum),
      forms: {
        cash: { income: num(row.cash_income), return: num(row.cash_return) },
        electronic: { income: num(row.electronic_income), return: num(row.electronic_return) },
        prepaid: { income: num(row.prepaid_income), return: num(row.prepaid_return) },
        postpaid: { income: num(row.postpaid_income), return: num(row.postpaid_return) },
        counterclaims: { income: num(row.counterclaims_income), return: num(row.counterclaims_return) }
      }
    };
    addReportRow(totals, row);
    totals.otherCount += num(row.other_count);
    return mapped;
  });

  const kkt = mapKktRow(kktRow);
  return {
    kkt,
    period: {
      from: from.toISOString(),
      to: to.toISOString(),
      fromTaxcom: toTaxcomDate(from),
      toTaxcom: toTaxcomDate(to)
    },
    generatedAt: new Date().toISOString(),
    rows: mappedRows,
    totals
  };
}

async function getTurnoverReport({ template = 'form1', month, kktIds = [], presentationDate } = {}) {
  const { parseMonth, defaultReportMonth } = require('./turnover-report');
  const period = parseMonth(month || defaultReportMonth());
  const params = [period.monthStart];
  let kktSql = '';
  const ids = (Array.isArray(kktIds) ? kktIds : [])
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);
  if (ids.length) {
    params.push(ids);
    kktSql = ` AND d.kkt_id = ANY($${params.length}::bigint[])`;
  }
  const rows = (
    await db.query(
      `SELECT
         d.id, d.kkt_id, d.accounting_type, d.total_kop, d.cash_kop, d.electronic_kop,
         d.prepaid_kop, d.postpaid_kop, d.counterclaims_kop,
         d.nds_free_kop, d.nds0_kop, d.nds10_kop, d.nds20_kop,
         d.nds10_calc_kop, d.nds20_calc_kop,
         d.nds5_kop, d.nds7_kop, d.nds22_kop,
         d.nds5_calc_kop, d.nds7_calc_kop, d.nds22_calc_kop,
         k.name AS kkt_name, k.outlet_name, k.is_mobile AS kkt_is_mobile,
         CASE
           WHEN jsonb_typeof(d.document_info->'document'->'1059') = 'array'
           THEN d.document_info->'document'->'1059'
           ELSE NULL
         END AS items
       FROM documents d
       JOIN kkt k ON k.id = d.kkt_id
       WHERE d.is_receipt = true
         AND d.accounting_type IN ('Income', 'IncomeReturn')
         AND d.doc_datetime >= ($1::date::timestamp AT TIME ZONE 'Asia/Yekaterinburg')
         AND d.doc_datetime < (($1::date + interval '1 month')::timestamp AT TIME ZONE 'Asia/Yekaterinburg')
         ${kktSql}
       ORDER BY d.doc_datetime, d.id`,
      params
    )
  ).rows;
  return buildTurnoverReport({ templateId: template, month: period.month, rows, presentationDate });
}

async function getMobileCashierReport({ month, kktIds = [] } = {}) {
  const { parseMonth, defaultReportMonth } = require('./turnover-report');
  const period = parseMonth(month || defaultReportMonth());
  const params = [period.monthStart];
  let kktSql = '';
  const ids = (Array.isArray(kktIds) ? kktIds : [])
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value > 0);
  if (ids.length) {
    params.push(ids);
    kktSql = ` AND d.kkt_id = ANY($${params.length}::bigint[])`;
  }
  const rows = (
    await db.query(
      `SELECT
         d.cashier,
         d.accounting_type
       FROM documents d
       JOIN kkt k ON k.id = d.kkt_id
       WHERE d.is_receipt = true
         AND d.accounting_type IN ('Income', 'IncomeReturn')
         AND k.is_mobile = true
         AND d.doc_datetime >= ($1::date::timestamp AT TIME ZONE 'Asia/Yekaterinburg')
         AND d.doc_datetime < (($1::date + interval '1 month')::timestamp AT TIME ZONE 'Asia/Yekaterinburg')
         ${kktSql}
       ORDER BY d.doc_datetime, d.id`,
      params
    )
  ).rows;
  const { buildMobileCashierReport } = require('./mobile-report');
  return buildMobileCashierReport({ month: period.month, rows });
}

async function listSyncRuns(limit = 20) {
  const rows = (
    await db.query(`SELECT * FROM sync_runs ORDER BY started_at DESC LIMIT $1`, [
      Math.min(Math.max(Number(limit) || 20, 1), 100)
    ])
  ).rows;
  return rows.map((row) => ({
    id: num(row.id),
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    trigger: row.trigger_source,
    stats: row.stats,
    error: row.error
  }));
}

async function listEmailLog(limit = 20) {
  const rows = (
    await db.query(`SELECT * FROM email_log ORDER BY created_at DESC LIMIT $1`, [
      Math.min(Math.max(Number(limit) || 20, 1), 100)
    ])
  ).rows;
  return rows.map((row) => ({
    id: num(row.id),
    createdAt: row.created_at,
    recipients: row.recipients,
    subject: row.subject,
    status: row.status,
    error: row.error,
    alertIds: row.alert_ids
  }));
}

async function resolveAlert(id) {
  const result = await db.query(
    `UPDATE alerts SET status = 'resolved', resolved_at = now(), updated_at = now()
     WHERE id = $1 AND status = 'open' RETURNING *`,
    [id]
  );
  return result.rows[0] || null;
}

async function getSettingsView() {
  const settings = await db.getAppSettings();
  const smtp = await db.getSmtpSettings();
  return {
    thresholds: settings.thresholds,
    alerts: settings.alerts,
    smtp: {
      configured: Boolean(smtp.host),
      host: smtp.host || null,
      port: smtp.port,
      secure: smtp.secure,
      requireTls: smtp.requireTls,
      authMethod: smtp.authMethod,
      user: smtp.user || null,
      passConfigured: Boolean(smtp.pass),
      from: smtp.from,
      envRecipients: config.smtp.recipients
    },
    taxcom: {
      baseUrl: config.taxcom.baseUrl,
      integrationTokenConfigured: Boolean(config.taxcom.integrationToken),
      integrationTokenMasked: maskSecret(config.taxcom.integrationToken),
      integratorIdConfigured: Boolean(config.taxcom.integratorId),
      loginConfigured: Boolean(config.taxcom.login),
      passwordConfigured: Boolean(config.taxcom.password),
      agreementNumberConfigured: Boolean(config.taxcom.agreementNumber),
      authMode: new TaxcomClient().authMode,
      authHint: new TaxcomClient().authHint
    },
    sync: {
      intervalMinutes: config.sync.intervalMinutes,
      initialLookbackDays: config.sync.initialLookbackDays
    }
  };
}

async function updateSettings(payload) {
  const current = await db.getAppSettings();
  if (payload.thresholds) {
    const t = payload.thresholds;
    const next = {
      offline_hours: Math.max(1, Number(t.offline_hours ?? current.thresholds.offline_hours) || 1),
      no_receipt_hours: Math.max(1, Number(t.no_receipt_hours ?? current.thresholds.no_receipt_hours) || 1),
      alert_cooldown_hours: Math.max(0, Number(t.alert_cooldown_hours ?? current.thresholds.alert_cooldown_hours) || 0),
      error_lookback_hours: Math.max(1, Number(t.error_lookback_hours ?? current.thresholds.error_lookback_hours) || 1)
    };
    await db.setSetting('thresholds', next);
  }
  if (payload.alerts) {
    const a = payload.alerts;
    const recipients = Array.isArray(a.recipients)
      ? a.recipients.map((item) => String(item).trim()).filter(Boolean)
      : current.alerts.recipients;
    const next = {
      email_enabled: a.email_enabled !== undefined ? Boolean(a.email_enabled) : current.alerts.email_enabled,
      recipients,
      types: {
        offline: a.types?.offline !== undefined ? Boolean(a.types.offline) : current.alerts.types.offline,
        no_receipts: a.types?.no_receipts !== undefined ? Boolean(a.types.no_receipts) : current.alerts.types.no_receipts,
        error_receipts:
          a.types?.error_receipts !== undefined
            ? Boolean(a.types.error_receipts)
            : current.alerts.types.error_receipts
      }
    };
    await db.setSetting('alerts', next);
  }
  if (payload.smtp) {
    const currentSmtp = await db.getSmtpSettings();
    const s = payload.smtp;
    const port = Number(s.port ?? currentSmtp.port);
    const next = {
      host: s.host !== undefined ? String(s.host).trim() : currentSmtp.host,
      port: Number.isFinite(port) ? Math.min(65535, Math.max(1, Math.round(port))) : currentSmtp.port,
      secure: s.secure !== undefined ? Boolean(s.secure) : currentSmtp.secure,
      requireTls:
        s.requireTls !== undefined ? Boolean(s.requireTls) : currentSmtp.requireTls,
      authMethod:
        s.authMethod !== undefined
          ? String(s.authMethod).trim().toUpperCase() === 'PLAIN'
            ? 'PLAIN'
            : 'CRAM-MD5'
          : currentSmtp.authMethod,
      user: s.user !== undefined ? String(s.user).trim() : currentSmtp.user,
      pass: s.pass !== undefined && String(s.pass) !== '' ? String(s.pass) : currentSmtp.pass,
      from: s.from !== undefined ? String(s.from).trim() : currentSmtp.from
    };
    await db.setSetting('smtp', next);
  }
  return getSettingsView();
}

module.exports = {
  parseAmountKopecks,
  parseNumberInShiftList,
  getDashboard,
  listKkt,
  setKktMobile,
  getKkt,
  listAlerts,
  listReceipts,
  listReceiptCashiers,
  getReceipt,
  loadReceiptInfoIfNeeded,
  retryReceiptInfo,
  getReport,
  getTurnoverReport,
  getMobileCashierReport,
  listSyncRuns,
  listEmailLog,
  resolveAlert,
  getSettingsView,
  updateSettings,
  mapDocumentRow
};
