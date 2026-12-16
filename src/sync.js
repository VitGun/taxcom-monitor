'use strict';

const { config } = require('./config');
const db = require('./db');
const { TaxcomClient } = require('./taxcom');
const { logEvent } = require('./logs');
const {
  normalizeMonitorKkt,
  normalizeKktInfo,
  mergeKkt,
  normalizeShift,
  normalizeDocument
} = require('./normalize');

const SYNC_LOCK_KEY = 742061302;

function toJson(value) {
  return value === undefined ? null : JSON.stringify(value);
}

async function upsertKkt(client, row) {
  if (!row.kktRegNumber) return null;
  const result = await client.query(
    `INSERT INTO kkt (
      kkt_reg_number, kkt_factory_number, fn_number, name, model, state, problem_indicator,
      shift_status, fn_state, fn_reg_date, fn_expire_date, fn_months_count, cashdesk_end_date,
      last_document_at, last_document_state, outlet_id, outlet_name, outlet_code, outlet_address,
      is_self_service, partner_name, partner_inn, partner_contact_name, partner_contact_phone,
      partner_contact_email, raw, info_raw, updated_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26::jsonb,$27::jsonb,now()
    )
    ON CONFLICT (kkt_reg_number) DO UPDATE SET
      kkt_factory_number = COALESCE(EXCLUDED.kkt_factory_number, kkt.kkt_factory_number),
      fn_number = COALESCE(EXCLUDED.fn_number, kkt.fn_number),
      name = COALESCE(EXCLUDED.name, kkt.name),
      model = COALESCE(EXCLUDED.model, kkt.model),
      state = COALESCE(EXCLUDED.state, kkt.state),
      problem_indicator = COALESCE(EXCLUDED.problem_indicator, kkt.problem_indicator),
      shift_status = COALESCE(EXCLUDED.shift_status, kkt.shift_status),
      fn_state = COALESCE(EXCLUDED.fn_state, kkt.fn_state),
      fn_reg_date = COALESCE(EXCLUDED.fn_reg_date, kkt.fn_reg_date),
      fn_expire_date = COALESCE(EXCLUDED.fn_expire_date, kkt.fn_expire_date),
      fn_months_count = COALESCE(EXCLUDED.fn_months_count, kkt.fn_months_count),
      cashdesk_end_date = COALESCE(EXCLUDED.cashdesk_end_date, kkt.cashdesk_end_date),
      last_document_at = COALESCE(EXCLUDED.last_document_at, kkt.last_document_at),
      last_document_state = COALESCE(EXCLUDED.last_document_state, kkt.last_document_state),
      outlet_id = COALESCE(EXCLUDED.outlet_id, kkt.outlet_id),
      outlet_name = COALESCE(EXCLUDED.outlet_name, kkt.outlet_name),
      outlet_code = COALESCE(EXCLUDED.outlet_code, kkt.outlet_code),
      outlet_address = COALESCE(EXCLUDED.outlet_address, kkt.outlet_address),
      is_self_service = COALESCE(EXCLUDED.is_self_service, kkt.is_self_service),
      partner_name = COALESCE(EXCLUDED.partner_name, kkt.partner_name),
      partner_inn = COALESCE(EXCLUDED.partner_inn, kkt.partner_inn),
      partner_contact_name = COALESCE(EXCLUDED.partner_contact_name, kkt.partner_contact_name),
      partner_contact_phone = COALESCE(EXCLUDED.partner_contact_phone, kkt.partner_contact_phone),
      partner_contact_email = COALESCE(EXCLUDED.partner_contact_email, kkt.partner_contact_email),
      raw = EXCLUDED.raw,
      info_raw = COALESCE(EXCLUDED.info_raw, kkt.info_raw),
      updated_at = now()
    RETURNING id`,
    [
      row.kktRegNumber,
      row.kktFactoryNumber || null,
      row.fnNumber || null,
      row.name || null,
      row.model || null,
      row.state || null,
      row.problemIndicator || null,
      row.shiftStatus || null,
      row.fnState || null,
      row.fnRegDate || null,
      row.fnExpireDate || null,
      row.fnMonthsCount ?? null,
      row.cashdeskEndDate || null,
      row.lastDocumentAt || null,
      row.lastDocumentState || null,
      row.outletId || null,
      row.outletName || null,
      row.outletCode || null,
      row.outletAddress || null,
      row.isSelfService ?? null,
      row.partnerName || null,
      row.partnerInn || null,
      row.partnerContactName || null,
      row.partnerContactPhone || null,
      row.partnerContactEmail || null,
      toJson(row.raw),
      row.infoRaw ? toJson(row.infoRaw) : null
    ]
  );
  return result.rows[0].id;
}

async function upsertShift(client, kktId, row) {
  if (!row.shiftNumber || row.shiftNumber < 0) return;
  await client.query(
    `INSERT INTO shifts (kkt_id, fn_number, shift_number, open_at, close_at, receipt_count, raw, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,now())
     ON CONFLICT (kkt_id, fn_number, shift_number) DO UPDATE SET
       open_at = COALESCE(EXCLUDED.open_at, shifts.open_at),
       close_at = COALESCE(EXCLUDED.close_at, shifts.close_at),
       receipt_count = COALESCE(EXCLUDED.receipt_count, shifts.receipt_count),
       raw = EXCLUDED.raw,
       updated_at = now()`,
    [
      kktId,
      row.fnNumber || null,
      row.shiftNumber,
      row.openAt || null,
      row.closeAt || null,
      row.receiptCount ?? null,
      toJson(row.raw)
    ]
  );
}

async function upsertDocument(client, kktId, row) {
  if (!row.fnNumber || !row.docType || !row.fdNumber || !row.datetime) return;
  await client.query(
    `INSERT INTO documents (
      kkt_id, fn_number, shift_number, doc_type, fd_number, number_in_shift, fpd, doc_datetime,
      cashier, taxation_system, accounting_type, total_kop, cash_kop, electronic_kop,
      prepaid_kop, postpaid_kop, counterclaims_kop, nds_free_kop, nds0_kop, nds10_kop,
      nds20_kop, nds10_calc_kop, nds20_calc_kop, nds5_kop, nds7_kop, nds22_kop,
      nds5_calc_kop, nds7_calc_kop, nds22_calc_kop, is_receipt, is_correction, is_error,
      error_reason, raw, updated_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34::jsonb,now()
    )
    ON CONFLICT (kkt_id, fn_number, fd_number) DO UPDATE SET
      shift_number = COALESCE(EXCLUDED.shift_number, documents.shift_number),
      doc_type = EXCLUDED.doc_type,
      number_in_shift = COALESCE(EXCLUDED.number_in_shift, documents.number_in_shift),
      fpd = COALESCE(EXCLUDED.fpd, documents.fpd),
      doc_datetime = EXCLUDED.doc_datetime,
      cashier = COALESCE(EXCLUDED.cashier, documents.cashier),
      taxation_system = COALESCE(EXCLUDED.taxation_system, documents.taxation_system),
      accounting_type = COALESCE(EXCLUDED.accounting_type, documents.accounting_type),
      total_kop = EXCLUDED.total_kop,
      cash_kop = EXCLUDED.cash_kop,
      electronic_kop = EXCLUDED.electronic_kop,
      prepaid_kop = EXCLUDED.prepaid_kop,
      postpaid_kop = EXCLUDED.postpaid_kop,
      counterclaims_kop = EXCLUDED.counterclaims_kop,
      nds_free_kop = EXCLUDED.nds_free_kop,
      nds0_kop = EXCLUDED.nds0_kop,
      nds10_kop = EXCLUDED.nds10_kop,
      nds20_kop = EXCLUDED.nds20_kop,
      nds10_calc_kop = EXCLUDED.nds10_calc_kop,
      nds20_calc_kop = EXCLUDED.nds20_calc_kop,
      nds5_kop = EXCLUDED.nds5_kop,
      nds7_kop = EXCLUDED.nds7_kop,
      nds22_kop = EXCLUDED.nds22_kop,
      nds5_calc_kop = EXCLUDED.nds5_calc_kop,
      nds7_calc_kop = EXCLUDED.nds7_calc_kop,
      nds22_calc_kop = EXCLUDED.nds22_calc_kop,
      is_receipt = EXCLUDED.is_receipt,
      is_correction = EXCLUDED.is_correction,
      is_error = EXCLUDED.is_error,
      error_reason = EXCLUDED.error_reason,
      raw = EXCLUDED.raw,
      updated_at = now()`,
    [
      kktId,
      row.fnNumber,
      row.shiftNumber ?? null,
      row.docType,
      row.fdNumber,
      row.numberInShift ?? null,
      row.fpd || null,
      row.datetime,
      row.cashier || null,
      row.taxationSystem || null,
      row.accountingType || null,
      row.totalKop || 0,
      row.cashKop || 0,
      row.electronicKop || 0,
      row.prepaidKop || 0,
      row.postpaidKop || 0,
      row.counterclaimsKop || 0,
      row.ndsFreeKop || 0,
      row.nds0Kop || 0,
      row.nds10Kop || 0,
      row.nds20Kop || 0,
      row.nds10CalcKop || 0,
      row.nds20CalcKop || 0,
      row.nds5Kop || 0,
      row.nds7Kop || 0,
      row.nds22Kop || 0,
      row.nds5CalcKop || 0,
      row.nds7CalcKop || 0,
      row.nds22CalcKop || 0,
      row.isReceipt,
      row.isCorrection,
      row.isError,
      row.errorReason || null,
      toJson(row.raw)
    ]
  );
}

async function syncKktDocuments(api, kkt, { from, to }) {
  if (!kkt.fn_number) throw new Error('У ККТ не указан номер фискального накопителя');
  const shifts = await api.listShifts(kkt.fn_number, from, to);
  let shiftCount = 0;
  let documentCount = 0;
  let receiptCount = 0;

  for (const rawShift of shifts) {
    const shift = normalizeShift(rawShift);
    if (!shift.fnNumber) shift.fnNumber = kkt.fn_number;
    if (shift.shiftNumber === null || shift.shiftNumber === undefined) continue;
    await db.withTransaction(async (client) => {
      await upsertShift(client, kkt.id, shift);
    });
    shiftCount += 1;

    const documents = await api.listDocuments(kkt.fn_number, shift.shiftNumber);
    if (documents.length) {
      await db.withTransaction(async (client) => {
        for (const rawDocument of documents) {
          const document = normalizeDocument(rawDocument, shift.shiftNumber);
          if (!document.fnNumber) document.fnNumber = kkt.fn_number;
          if (!document.shiftNumber && shift.shiftNumber !== null) {
            document.shiftNumber = shift.shiftNumber;
          }
          await upsertDocument(client, kkt.id, document);
          documentCount += 1;
          if (document.isReceipt) receiptCount += 1;
        }
      });
    }
  }

  await db.query(
    'UPDATE kkt SET last_sync_at = now(), last_sync_error = NULL, updated_at = now() WHERE id = $1',
    [kkt.id]
  );
  return { shifts: shiftCount, documents: documentCount, receipts: receiptCount };
}

async function runSync(options = {}) {
  const trigger = options.trigger || 'manual';
  const fromOption = options.from ? new Date(options.from) : null;
  const toOption = options.to ? new Date(options.to) : new Date();
  const startedAt = Date.now();
  const lockClient = await db.pool.connect();
  let locked = false;
  let runId = null;
  const stats = {
    kktDiscovered: 0,
    kktSynced: 0,
    shifts: 0,
    documents: 0,
    receipts: 0,
    errors: []
  };

  try {
    const lock = await lockClient.query('SELECT pg_try_advisory_lock($1) AS ok', [SYNC_LOCK_KEY]);
    locked = Boolean(lock.rows[0]?.ok);
    if (!locked) {
      return { skipped: true, reason: 'Синхронизация уже выполняется', stats };
    }
    const run = await lockClient.query(
      `INSERT INTO sync_runs (status, trigger_source) VALUES ('running', $1) RETURNING id`,
      [trigger]
    );
    runId = run.rows[0].id;

    const api = new TaxcomClient({ actor: `sync:${trigger}` });
    if (!api.isConfigured) {
      throw new Error('Интеграция с Такском не настроена: укажите ключ или логин/пароль в .env');
    }

    const discovered = await api.discoverKkt();
    stats.kktDiscovered = discovered.records.length;
    const now = new Date();

    for (const rawRecord of discovered.records) {
      try {
        let normalized = normalizeMonitorKkt(rawRecord);
        if (discovered.source === 'hierarchy' && normalized.fnNumber) {
          const infoPayload = await api.getKktInfo(normalized.fnNumber);
          const info = normalizeKktInfo(infoPayload);
          normalized = mergeKkt(normalized, info);
        }
        if (!normalized.kktRegNumber) {
          stats.errors.push('Запись ККТ без регистрационного номера пропущена');
          continue;
        }
        const kktId = await upsertKkt(lockClient, normalized);
        if (!kktId) continue;

        const existing = await db.query(
          'SELECT id, fn_number, last_sync_at FROM kkt WHERE id = $1',
          [kktId]
        );
        const kkt = existing.rows[0];
        if (!kkt) continue;

        let from = fromOption;
        if (!from) {
          if (kkt.last_sync_at) {
            from = new Date(new Date(kkt.last_sync_at).getTime() - 2 * 24 * 60 * 60 * 1000);
          } else {
            from = new Date(now.getTime() - config.sync.initialLookbackDays * 24 * 60 * 60 * 1000);
          }
        }
        const periodStats = await syncKktDocuments(api, kkt, { from, to: toOption });
        stats.kktSynced += 1;
        stats.shifts += periodStats.shifts;
        stats.documents += periodStats.documents;
        stats.receipts += periodStats.receipts;
      } catch (error) {
        const message = error?.message || String(error);
        stats.errors.push(message);
        const reg = normalizeMonitorKkt(rawRecord).kktRegNumber;
        if (reg) {
          await db.query(
            'UPDATE kkt SET last_sync_error = $2, updated_at = now() WHERE kkt_reg_number = $1',
            [reg, message]
          );
        }
      }
    }

    const status = stats.errors.length
      ? stats.kktSynced > 0
        ? 'partial'
        : 'error'
      : 'success';
    await db.query(
      `UPDATE sync_runs SET finished_at = now(), status = $2, stats = $3::jsonb, error = $4 WHERE id = $1`,
      [runId, status, JSON.stringify(stats), stats.errors.length ? stats.errors.join('; ') : null]
    );

    logEvent({
      level: status === 'success' ? 'info' : 'warn',
      source: 'sync',
      message: `Sync ${status}`,
      durationMs: Date.now() - startedAt,
      error: stats.errors.length ? stats.errors.join('; ') : null,
      details: stats,
      actor: trigger
    });

    return {
      skipped: false,
      runId,
      status,
      stats,
      durationMs: Date.now() - startedAt
    };
  } catch (error) {
    if (runId) {
      await db.query(
        `UPDATE sync_runs SET finished_at = now(), status = 'error', stats = $2::jsonb, error = $3 WHERE id = $1`,
        [runId, JSON.stringify(stats), error.message || String(error)]
      );
    }
    logEvent({
      level: 'error',
      source: 'sync',
      message: 'Sync failed',
      durationMs: Date.now() - startedAt,
      error: error.message || String(error),
      details: stats,
      actor: trigger
    });
    throw error;
  } finally {
    if (locked) {
      await lockClient.query('SELECT pg_advisory_unlock($1)', [SYNC_LOCK_KEY]).catch(() => {});
    }
    lockClient.release();
  }
}

async function syncOneKkt(kktId, { from, to }) {
  const lockClient = await db.pool.connect();
  let locked = false;
  try {
    const lock = await lockClient.query('SELECT pg_try_advisory_lock($1) AS ok', [SYNC_LOCK_KEY]);
    locked = Boolean(lock.rows[0]?.ok);
    if (!locked) return { skipped: true, reason: 'Синхронизация уже выполняется' };

    const row = (await db.query('SELECT * FROM kkt WHERE id = $1', [kktId])).rows[0];
    if (!row) throw new Error('ККТ не найдена');
    const api = new TaxcomClient({ actor: `sync:kkt:${kktId}` });
    if (!api.isConfigured) throw new Error('Интеграция с Такском не настроена');

    const fromDate = from
      ? new Date(from)
      : row.last_sync_at
        ? new Date(new Date(row.last_sync_at).getTime() - 2 * 24 * 60 * 60 * 1000)
        : new Date(Date.now() - config.sync.initialLookbackDays * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(to) : new Date();
    const startedAt = Date.now();
    const stats = await syncKktDocuments(api, row, { from: fromDate, to: toDate });
    logEvent({
      level: 'info',
      source: 'sync',
      message: 'KKT sync completed',
      durationMs: Date.now() - startedAt,
      details: { kktId: Number(kktId), kktName: row.name || row.kkt_reg_number, from: fromDate.toISOString(), to: toDate.toISOString(), stats },
      actor: 'manual'
    });
    return { skipped: false, stats, from: fromDate.toISOString(), to: toDate.toISOString() };
  } catch (error) {
    logEvent({
      level: 'error',
      source: 'sync',
      message: 'KKT sync failed',
      error: error.message || String(error),
      details: { kktId: Number(kktId) },
      actor: 'manual'
    });
    throw error;
  } finally {
    if (locked) {
      await lockClient.query('SELECT pg_advisory_unlock($1)', [SYNC_LOCK_KEY]).catch(() => {});
    }
    lockClient.release();
  }
}

module.exports = {
  runSync,
  syncOneKkt,
  syncKktDocuments,
  upsertKkt,
  upsertShift,
  upsertDocument
};
