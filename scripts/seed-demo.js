'use strict';

const db = require('../src/db');
const { evaluateAlerts } = require('../src/alerts');

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

function localDate(hoursOffset, hour, minute = 0) {
  const d = new Date(Date.now() + hoursOffset * 60 * 60 * 1000);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function docInfo({ fd, date, cashier, items, total, cash, electronic, reg, fn, shift }) {
  return {
    reportDate: new Date().toISOString().slice(0, 19),
    documentFormatDate: '21.03.2017',
    documentFormatVersion: '1',
    documentType: 3,
    document: {
      '1041': fn,
      '1037': reg,
      '1018': '7701234567',
      '1040': fd,
      '1012': date.toISOString().slice(0, 19),
      '1077': String(1000000000 + fd),
      '1038': shift,
      '1021': cashier,
      '1042': fd,
      '1020': total,
      '1031': cash,
      '1081': electronic,
      '1054': 1,
      '1055': [1],
      '1048': 'ООО «Демо-Маркет»',
      '1008': 'г. Екатеринбург, ул. Ленина, 1',
      '1059': items.map((item) => ({
        '1030': item.name,
        '1079': item.price,
        '1023': item.qty,
        '1043': item.sum,
        '1102': item.vat || 0
      }))
    }
  };
}

async function upsertKkt(kkt) {
  const result = await db.query(
    `INSERT INTO kkt (
      kkt_reg_number, kkt_factory_number, fn_number, name, model, state, problem_indicator,
      shift_status, fn_state, fn_reg_date, fn_expire_date, fn_months_count, cashdesk_end_date,
      last_document_at, last_document_state, outlet_id, outlet_name, outlet_code, outlet_address,
      is_self_service, partner_name, partner_inn, partner_contact_name, partner_contact_phone,
      partner_contact_email, raw, updated_at, last_sync_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26::jsonb,now(),now())
    ON CONFLICT (kkt_reg_number) DO UPDATE SET
      name = EXCLUDED.name, model = EXCLUDED.model, state = EXCLUDED.state,
      problem_indicator = EXCLUDED.problem_indicator, shift_status = EXCLUDED.shift_status,
      last_document_at = EXCLUDED.last_document_at, last_document_state = EXCLUDED.last_document_state,
      updated_at = now(), last_sync_at = now()
    RETURNING id`,
    [
      kkt.reg,
      kkt.factory,
      kkt.fn,
      kkt.name,
      kkt.model,
      kkt.state,
      kkt.problem,
      kkt.shiftStatus,
      'Active',
      hoursAgo(24 * 300),
      hoursAgo(-24 * 180),
      36,
      hoursAgo(-24 * 40),
      kkt.lastDocumentAt,
      kkt.lastDocumentState,
      kkt.outletId,
      kkt.outletName,
      kkt.outletCode,
      kkt.outletAddress,
      false,
      'ООО «Сервис-Партнёр»',
      '6601234567',
      'Иванов Иван',
      '+7 900 000-00-00',
      'service@example.ru',
      JSON.stringify({ demo: true })
    ]
  );
  return result.rows[0].id;
}

async function upsertShift(kktId, fn, shiftNumber, openAt, closeAt, count) {
  await db.query(
    `INSERT INTO shifts (kkt_id, fn_number, shift_number, open_at, close_at, receipt_count, raw)
     VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
     ON CONFLICT (kkt_id, fn_number, shift_number) DO UPDATE SET
       open_at = EXCLUDED.open_at, close_at = EXCLUDED.close_at, receipt_count = EXCLUDED.receipt_count, updated_at = now()`,
    [kktId, fn, shiftNumber, openAt, closeAt, count, JSON.stringify({ demo: true })]
  );
}

async function upsertDoc(kktId, data) {
  const info = docInfo({
    fd: data.fd,
    date: data.date,
    cashier: data.cashier,
    items: data.items,
    total: data.total,
    cash: data.cash,
    electronic: data.electronic,
    reg: data.reg,
    fn: data.fn,
    shift: data.shift
  });
  await db.query(
    `INSERT INTO documents (
      kkt_id, fn_number, shift_number, doc_type, fd_number, number_in_shift, fpd, doc_datetime,
      cashier, taxation_system, accounting_type, total_kop, cash_kop, electronic_kop,
      prepaid_kop, postpaid_kop, counterclaims_kop, is_receipt, is_correction, is_error,
      error_reason, raw, document_info, info_loaded_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::jsonb,$23::jsonb,now(),now())
    ON CONFLICT (kkt_id, fn_number, fd_number) DO UPDATE SET
      doc_datetime = EXCLUDED.doc_datetime, cashier = EXCLUDED.cashier,
      accounting_type = EXCLUDED.accounting_type, total_kop = EXCLUDED.total_kop,
      cash_kop = EXCLUDED.cash_kop, electronic_kop = EXCLUDED.electronic_kop,
      is_correction = EXCLUDED.is_correction, is_error = EXCLUDED.is_error,
      error_reason = EXCLUDED.error_reason, document_info = EXCLUDED.document_info,
      info_loaded_at = now(), updated_at = now()`,
    [
      kktId,
      data.fn,
      data.shift,
      data.type || '3',
      data.fd,
      data.fd,
      String(1000000000 + data.fd),
      data.date,
      data.cashier,
      'OSN',
      data.accounting,
      data.total,
      data.cash || 0,
      data.electronic || 0,
      0,
      0,
      0,
      true,
      Boolean(data.correction),
      Boolean(data.correction),
      data.correction ? 'Чек коррекции' : null,
      JSON.stringify({ demo: true, fd: data.fd }),
      JSON.stringify(info)
    ]
  );
}

async function main() {
  await db.runMigrations();
  const first = await upsertKkt({
    reg: '0000000000012345',
    factory: '001234567890',
    fn: '9999078940300011',
    name: 'Касса №1 — Центральный',
    model: 'Атол 30Ф',
    state: 'Active',
    problem: 'Warning',
    shiftStatus: 'Close',
    lastDocumentAt: hoursAgo(30),
    lastDocumentState: 'Warning',
    outletId: 'demo-outlet-1',
    outletName: 'Торговая точка «Центральная»',
    outletCode: 'CENTER',
    outletAddress: 'г. Екатеринбург, ул. Ленина, 1'
  });
  const second = await upsertKkt({
    reg: '0000000000067890',
    factory: '006789012345',
    fn: '9999078940300022',
    name: 'Касса №2 — Заречный',
    model: 'Эвотор 7.3',
    state: 'Active',
    problem: 'Problem',
    shiftStatus: 'Open',
    lastDocumentAt: hoursAgo(2),
    lastDocumentState: 'Problem',
    outletId: 'demo-outlet-2',
    outletName: 'Торговая точка «Заречная»',
    outletCode: 'ZARECH',
    outletAddress: 'г. Екатеринбург, ул. Заречная, 14'
  });

  const yesterday = localDate(-1, 9, 0);
  const yesterdayClose = localDate(-1, 21, 0);
  const today = localDate(0, 9, 0);
  await upsertShift(first, '9999078940300011', 41, yesterday, yesterdayClose, 4);
  await upsertShift(first, '9999078940300011', 42, today, null, 2);
  await upsertShift(second, '9999078940300022', 15, yesterday, yesterdayClose, 1);

  const cashItems = [
    { name: 'Кофе зерновой, 1 кг', price: 89900, qty: '1.000', sum: 89900, vat: 14983 },
    { name: 'Печенье овсяное', price: 12950, qty: '2.000', sum: 25900, vat: 4316 }
  ];
  const cardItems = [
    { name: 'Смартфон бюджетный', price: 1299900, qty: '1.000', sum: 1299900, vat: 216650 }
  ];
  const returnItems = [{ name: 'Кофе зерновой, 1 кг', price: 89900, qty: '1.000', sum: 89900, vat: 14983 }];

  await upsertDoc(first, {
    fn: '9999078940300011', shift: 41, fd: 101, date: localDate(-1, 9, 15), cashier: 'Петрова Анна',
    accounting: 'Income', total: 115800, cash: 115800, items: cashItems, reg: '0000000000012345'
  });
  await upsertDoc(first, {
    fn: '9999078940300011', shift: 41, fd: 102, date: localDate(-1, 11, 5), cashier: 'Петрова Анна',
    accounting: 'Income', total: 1299900, cash: 0, electronic: 1299900, items: cardItems, reg: '0000000000012345'
  });
  await upsertDoc(first, {
    fn: '9999078940300011', shift: 41, fd: 103, date: localDate(-1, 16, 40), cashier: 'Сидоров Пётр',
    accounting: 'IncomeReturn', total: 89900, cash: 89900, items: returnItems, reg: '0000000000012345'
  });
  await upsertDoc(first, {
    fn: '9999078940300011', shift: 41, fd: 104, date: localDate(-1, 20, 55), cashier: 'Сидоров Пётр',
    accounting: 'Income', total: 25900, cash: 25900, items: cashItems.slice(1), reg: '0000000000012345'
  });
  await upsertDoc(first, {
    fn: '9999078940300011', shift: 42, fd: 105, date: localDate(0, 9, 30), cashier: 'Петрова Анна',
    accounting: 'Income', total: 89900, cash: 89900, items: cashItems.slice(0, 1), reg: '0000000000012345'
  });
  await upsertDoc(first, {
    fn: '9999078940300011', shift: 42, fd: 106, date: localDate(0, 10, 10), cashier: 'Петрова Анна',
    accounting: 'Income', total: 25900, cash: 0, electronic: 25900, items: cashItems.slice(1), reg: '0000000000012345'
  });
  await upsertDoc(second, {
    fn: '9999078940300022', shift: 15, fd: 201, date: localDate(-1, 15, 0), cashier: 'Кузнецов Олег',
    accounting: 'Income', total: 25900, cash: 25900, items: cashItems.slice(1), reg: '0000000000067890'
  });
  await upsertDoc(second, {
    fn: '9999078940300022', shift: 15, fd: 202, date: localDate(-1, 15, 20), cashier: 'Кузнецов Олег',
    accounting: 'Income', total: 10000, cash: 10000, correction: true, items: [{ name: 'Коррекция', price: 10000, qty: '1.000', sum: 10000 }], reg: '0000000000067890'
  });

  const alertResult = await evaluateAlerts();
  console.log(
    `Демо-данные загружены: ККТ 2, смен 3, чеков 8. Предупреждения: создано ${alertResult.stats.created}, открыто ${alertResult.stats.open}.`
  );
  await db.close();
}

main().catch(async (error) => {
  console.error(error.stack || error.message);
  await db.close().catch(() => {});
  process.exitCode = 1;
});
