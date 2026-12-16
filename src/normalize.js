'use strict';

const STATE_LABELS = {
  Active: 'Подключена',
  Expires: 'Заканчивается оплата',
  Expired: 'Не оплачена',
  Inactive: 'Отключена',
  Activation: 'Подключение',
  Deactivation: 'Отключение',
  FNChange: 'Замена ФН',
  FNSRegistration: 'Регистрация в ФНС',
  FNSRegistrationError: 'Ошибка регистрации в ФНС',
  working: 'Подключена',
  hasError: 'Заканчивается оплата',
  blocked: 'Не оплачена',
  deleted: 'Отключена',
  adding: 'Подключение',
  deleting: 'Отключение',
  changeFn: 'Замена ФН',
  rejected: 'Отклонена'
};

const SHIFT_LABELS = {
  Open: 'Открыта',
  Close: 'Закрыта',
  NoData: 'Нет данных',
  open: 'Открыта',
  closed: 'Закрыта',
  none: 'Нет данных'
};

const FN_STATE_LABELS = {
  Active: 'Активен',
  Expires: 'Срок истекает',
  Expired: 'Срок истёк',
  NotActive: 'Отключён',
  active: 'Активен',
  warning: 'Срок истекает',
  error: 'Срок истёк',
  notactive: 'Отключён'
};

const PROBLEM_LABELS = {
  OK: 'Норма',
  Warning: 'Предупреждение',
  Problem: 'Проблема'
};

const DOC_TYPE_LABELS = {
  '2': 'Отчёт об открытии смены',
  '21': 'Отчёт о текущем состоянии расчётов',
  '3': 'Кассовый чек',
  '31': 'Кассовый чек коррекции',
  '4': 'Бланк строгой отчётности',
  '41': 'Бланк строгой отчётности коррекции',
  '5': 'Отчёт о закрытии смены'
};

const TAXATION_LABELS = {
  OSN: 'ОСН',
  USNIncome: 'УСН доход',
  USNIncomeExpenditure: 'УСН доход-расход',
  ENVD: 'ЕНВД',
  ESN: 'ЕСН',
  Patent: 'Патент',
  '0': 'ОСН',
  '1': 'ОСН',
  '2': 'УСН доход',
  '3': 'УСН доход-расход',
  '4': 'ЕНВД',
  '5': 'ЕСН',
  '6': 'Патент'
};

const ACCOUNTING_LABELS = {
  Income: 'Приход',
  IncomeReturn: 'Возврат прихода',
  Expenditure: 'Расход',
  ExpenditureReturn: 'Возврат расхода'
};

const TAG_LABELS = {
  '1008': 'Адрес расчётов',
  '1012': 'Дата и время',
  '1018': 'ИНН пользователя',
  '1020': 'Сумма чека',
  '1021': 'Кассир',
  '1023': 'Количество',
  '1030': 'Наименование товара',
  '1031': 'Наличные',
  '1037': 'Регистрационный номер ККТ',
  '1038': 'Номер смены',
  '1040': 'Номер фискального документа',
  '1041': 'Номер фискального накопителя',
  '1042': 'Номер документа за смену',
  '1043': 'Стоимость позиции',
  '1048': 'Пользователь',
  '1054': 'Система налогообложения',
  '1059': 'Предметы расчёта',
  '1060': 'Сайт ФНС',
  '1077': 'Тег 1077 (служебное значение ОФД)',
  '1079': 'Цена за единицу',
  '1081': 'Безналичные',
  '1102': 'Сумма НДС',
  '1214': 'Признак способа расчёта',
  '1215': 'Предоплата',
  '1216': 'Постоплата',
  '1217': 'Встречное предоставление'
};

function pick(object, keys, fallback = undefined) {
  if (!object || typeof object !== 'object') return fallback;
  const lower = new Map();
  for (const [key, value] of Object.entries(object)) lower.set(key.toLowerCase(), value);
  for (const key of keys) {
    const value = object[key] ?? lower.get(String(key).toLowerCase());
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return fallback;
}

function clean(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).replace(/\u00a0/g, ' ').trim();
  return text || null;
}

function cleanSpaces(value) {
  const text = clean(value);
  return text ? text.replace(/\s+/g, ' ').trim() : null;
}

const VAT_RATE_LABELS = {
  '1': '20%',
  '2': '10%',
  '3': '20/120',
  '4': '10/110',
  '5': '0%',
  '6': 'без НДС',
  '7': '5%',
  '8': '7%',
  '9': '5/105',
  '10': '7/107'
};

const SUBJECT_LABELS = {
  '1': 'ТОВАР',
  '2': 'ПОДАКЦИЗНЫЙ ТОВАР',
  '3': 'РАБОТА',
  '4': 'УСЛУГА',
  '5': 'СТАВКА АЗАРТНОЙ ИГРЫ',
  '6': 'ВЫИГРЫШ АЗАРТНОЙ ИГРЫ',
  '7': 'ЛОТЕРЕЙНЫЙ БИЛЕТ',
  '8': 'ВЫИГРЫШ ЛОТЕРЕИ',
  '9': 'РИД',
  '10': 'ПЛАТЕЖ',
  '11': 'АГЕНТСКИЙ СБОР',
  '12': 'СОБСТВЕННЫЕ СРЕДСТВА',
  '13': 'ИНОЕ'
};

const PAYMENT_METHOD_LABELS = {
  '1': 'ПРЕДОПЛАТА',
  '2': 'ЧАСТИЧНАЯ ПРЕДОПЛАТА',
  '3': 'АВАНС',
  '4': 'ПОЛНЫЙ РАСЧЕТ',
  '5': 'ЧАСТИЧНЫЙ РАСЧЕТ И КРЕДИТ',
  '6': 'ПЕРЕДАЧА В КРЕДИТ',
  '7': 'ОПЛАТА КРЕДИТА'
};

function vatRateLabel(value) {
  const code = value === undefined || value === null ? '' : String(value).trim();
  const rate = VAT_RATE_LABELS[code];
  return rate ? `НДС ${rate}` : null;
}

function toInt(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'number') return Number.isFinite(value) ? Math.round(value) : fallback;
  const normalized = String(value).replace(/[\s\u00a0]/g, '').replace(',', '.');
  const number = Number.parseFloat(normalized);
  return Number.isFinite(number) ? Math.round(number) : fallback;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'object') {
    const nested = pick(value, ['value', 'date', 'dateTime', 'datetime']);
    if (nested && nested !== value) return toDate(nested);
    return null;
  }
  const text = String(value).trim();
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toBool(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') return ['true', '1', 'yes', 'да'].includes(value.toLowerCase());
  return false;
}

function mapState(value) {
  const raw = clean(value);
  if (!raw) return null;
  return STATE_LABELS[raw] ? raw : raw;
}

function mapShiftStatus(value) {
  const raw = clean(value);
  if (!raw) return null;
  if (raw === 'open') return 'Open';
  if (raw === 'closed') return 'Close';
  if (raw === 'none') return 'NoData';
  return raw;
}

function mapFnState(value) {
  const raw = clean(value);
  if (!raw) return null;
  if (raw === 'active') return 'Active';
  if (raw === 'warning') return 'Expires';
  if (raw === 'error') return 'Expired';
  if (raw === 'notactive') return 'NotActive';
  return raw;
}

function mapLastDocumentState(value) {
  if (typeof value === 'number') {
    if (value >= 2) return 'Problem';
    if (value === 1) return 'Warning';
    return 'OK';
  }
  const raw = clean(value);
  if (!raw) return 'OK';
  if (raw === '0') return 'OK';
  if (raw === '1') return 'Warning';
  if (raw === '2') return 'Problem';
  return raw;
}

function deriveProblem(state, fnState, lastDocumentState, explicit) {
  const known = clean(explicit);
  if (known && ['OK', 'Warning', 'Problem'].includes(known)) return known;
  if (state === 'Expired' || state === 'FNSRegistrationError' || fnState === 'Expired' || lastDocumentState === 'Problem') {
    return 'Problem';
  }
  if (
    state === 'Expires' ||
    state === 'Inactive' ||
    state === 'FNChange' ||
    fnState === 'Expires' ||
    fnState === 'NotActive' ||
    lastDocumentState === 'Warning'
  ) {
    return 'Warning';
  }
  return 'OK';
}

function normalizeMonitorKkt(record) {
  const state = mapState(pick(record, ['KktStatus', 'cashdeskState', 'state']));
  const fnState = mapFnState(pick(record, ['FnStatus', 'fnState']));
  const shiftStatus = mapShiftStatus(pick(record, ['ShiftStatus', 'shiftStatus']));
  const lastDocumentState = mapLastDocumentState(
    pick(record, ['LastDocumentStatus', 'lastDocumentState'], 'OK')
  );
  return {
    kktRegNumber: clean(pick(record, ['KktRegNumber', 'kktRegNumber'])),
    kktFactoryNumber: clean(pick(record, ['KktFactoryNumber', 'kktFactoryNumber'])),
    fnNumber: clean(pick(record, ['FnFactoryNumber', 'fnFactoryNumber', 'fnNumber'])),
    name: clean(pick(record, ['KktName', 'name'])),
    model: clean(pick(record, ['KktModel', 'kktModelName', 'model'])),
    state,
    problemIndicator: deriveProblem(
      state,
      fnState,
      lastDocumentState,
      pick(record, ['problemIndicator', 'ProblemIndicator'])
    ),
    shiftStatus,
    fnState,
    fnRegDate: toDate(pick(record, ['FnRegDate', 'fnRegDateTime'])),
    fnExpireDate: toDate(pick(record, ['FnExpiredDate', 'FnEndDateTime', 'fnEndDateTime'])),
    fnMonthsCount: pick(record, ['FnMonthsCount', 'fnDuration'])
      ? toInt(pick(record, ['FnMonthsCount', 'fnDuration']))
      : null,
    cashdeskEndDate: toDate(pick(record, ['EndDate', 'cashdeskEndDateTime'])),
    lastDocumentAt: toDate(pick(record, ['LastDocumentDate', 'lastDocumentDateTime', 'lastDocumentAt'])),
    lastDocumentState,
    outletId: clean(pick(record, ['OutletId', 'outletId'])),
    outletName: clean(pick(record, ['OutletName', 'outletName'])),
    outletCode: clean(pick(record, ['OutletCode', 'outletCode'])),
    outletAddress: clean(pick(record, ['OutletAddress', 'outletAddress'])),
    isSelfService: toBool(pick(record, ['IsSelfService', 'isSelfService'])),
    partnerName: clean(pick(record, ['CtoName', 'partnerName'])),
    partnerInn: clean(pick(record, ['CtoInn', 'partnerInn'])),
    partnerContactName: clean(pick(record, ['CtoContactName', 'partnerContactName'])),
    partnerContactPhone: clean(pick(record, ['CtoContactPhone', 'partnerContactPhone'])),
    partnerContactEmail: clean(pick(record, ['CtoContactEmail', 'partnerContactEmail'])),
    raw: record
  };
}

function normalizeKktInfo(payload) {
  const cashdesk = pick(payload, ['cashdesk', 'Cashdesk', 'kkt', 'KKT']) || {};
  const outlet = pick(cashdesk, ['outlet', 'Outlet']) || {};
  const partner = pick(cashdesk, ['partner', 'Partner']) || {};
  const contact = pick(partner, ['contact', 'Contact']) || {};
  const state = mapState(pick(cashdesk, ['cashdeskState', 'state']));
  const fnState = mapFnState(pick(cashdesk, ['fnState']));
  const shiftStatus = mapShiftStatus(pick(cashdesk, ['shiftStatus']));
  const lastDocumentState = mapLastDocumentState(pick(cashdesk, ['lastDocumentState'], 'OK'));
  return {
    kktRegNumber: clean(pick(cashdesk, ['kktRegNumber'])),
    kktFactoryNumber: clean(pick(cashdesk, ['kktFactoryNumber'])),
    fnNumber: clean(pick(cashdesk, ['fnFactoryNumber'])),
    name: clean(pick(cashdesk, ['name'])),
    model: clean(pick(cashdesk, ['kktModelName', 'model'])),
    state,
    problemIndicator: deriveProblem(state, fnState, lastDocumentState, pick(cashdesk, ['problemIndicator'])),
    shiftStatus,
    fnState,
    fnRegDate: toDate(pick(cashdesk, ['fnRegDateTime'])),
    fnExpireDate: toDate(pick(cashdesk, ['fnEndDateTime'])),
    fnMonthsCount: pick(cashdesk, ['fnDuration']) ? toInt(pick(cashdesk, ['fnDuration'])) : null,
    cashdeskEndDate: toDate(pick(cashdesk, ['cashdeskEndDateTime'])),
    lastDocumentAt: toDate(pick(cashdesk, ['lastDocumentDateTime'])),
    lastDocumentState,
    outletId: clean(pick(outlet, ['id'])),
    outletName: clean(pick(outlet, ['name'])),
    outletCode: clean(pick(outlet, ['code'])),
    outletAddress: clean(pick(outlet, ['address'])),
    isSelfService: cashdesk.isSelfService === undefined ? null : toBool(cashdesk.isSelfService),
    partnerName: clean(pick(partner, ['name'])),
    partnerInn: clean(pick(partner, ['inn'])),
    partnerContactName: clean(pick(contact, ['name'])),
    partnerContactPhone: clean(pick(contact, ['phone'])),
    partnerContactEmail: clean(pick(contact, ['email'])),
    infoRaw: payload
  };
}

function mergeKkt(base, info) {
  const merged = { ...base };
  for (const [key, value] of Object.entries(info || {})) {
    if (value !== null && value !== undefined && value !== '') merged[key] = value;
  }
  merged.problemIndicator = deriveProblem(
    merged.state,
    merged.fnState,
    merged.lastDocumentState,
    merged.problemIndicator
  );
  return merged;
}

function normalizeShift(record) {
  return {
    fnNumber: clean(pick(record, ['fnFactoryNumber', 'fnNumber'])),
    shiftNumber: toInt(pick(record, ['shiftNumber', 'ShiftNumber', 'shift'])),
    openAt: toDate(pick(record, ['openDateTime', 'openAt'])),
    closeAt: toDate(pick(record, ['closeDateTime', 'closeAt'])),
    receiptCount: pick(record, ['receiptCount', 'documentsCount'])
      ? toInt(pick(record, ['receiptCount', 'documentsCount']))
      : null,
    raw: record
  };
}

function normalizeDocument(record, fallbackShiftNumber) {
  const docTypeRaw = pick(record, ['documentType', 'docType', 'type']);
  const docType = docTypeRaw === undefined || docTypeRaw === null ? null : String(docTypeRaw);
  const datetimeRaw = pick(record, ['datetime', 'dateTime', 'documentDateTime']);
  const datetime = toDate(datetimeRaw);
  const shiftNumber = toInt(
    pick(record, ['shiftNumber', 'ShiftNumber', 'shift']),
    toInt(fallbackShiftNumber, 0)
  );
  const isCorrection = docType === '31' || docType === '41';
  const explicitError = clean(
    pick(record, ['error', 'errorDescription', 'errorMessage', 'problem', 'isError'])
  );
  const isErrorFlag = toBool(pick(record, ['isError', 'errorFlag']));
  const errorReason = explicitError || (isCorrection ? 'Чек коррекции' : null);
  return {
    fnNumber: clean(pick(record, ['fnFactoryNumber', 'fnNumber'])),
    shiftNumber,
    docType,
    fdNumber: toInt(pick(record, ['fdNumber', 'fd', 'documentNumber'])),
    numberInShift: pick(record, ['numberInShift', 'documentNumberInShift'])
      ? toInt(pick(record, ['numberInShift', 'documentNumberInShift']))
      : null,
    fpd: clean(pick(record, ['fpd', 'fiscalSign', 'fp'])),
    datetime,
    cashier: clean(pick(record, ['cashier', 'cashierName'])),
    taxationSystem: clean(pick(record, ['taxationSystem'])),
    accountingType: clean(pick(record, ['accountingType'])),
    totalKop: toInt(pick(record, ['sum', 'total', 'totalSum'])),
    cashKop: toInt(pick(record, ['cash'])),
    electronicKop: toInt(pick(record, ['electronic', 'cashless'])),
    prepaidKop: toInt(pick(record, ['sumPrepaid', 'prepaid'])),
    postpaidKop: toInt(pick(record, ['sumPostpaid', 'postpaid'])),
    counterclaimsKop: toInt(pick(record, ['sumCounterclaims', 'sumСounterclaims', 'counterclaims'])),
    ndsFreeKop: toInt(pick(record, ['nondsSum'])),
    nds0Kop: toInt(pick(record, ['nds0Sum'])),
    nds10Kop: toInt(pick(record, ['nds10'])),
    nds20Kop: toInt(pick(record, ['nds20'])),
    nds10CalcKop: toInt(pick(record, ['ndsC10'])),
    nds20CalcKop: toInt(pick(record, ['ndsC20'])),
    nds5Kop: toInt(pick(record, ['nds5'])),
    nds7Kop: toInt(pick(record, ['nds7'])),
    nds22Kop: toInt(pick(record, ['nds22'])),
    nds5CalcKop: toInt(pick(record, ['ndsC5'])),
    nds7CalcKop: toInt(pick(record, ['ndsC7'])),
    nds22CalcKop: toInt(pick(record, ['ndsC22'])),
    isReceipt: ['3', '4', '31', '41'].includes(docType),
    isCorrection,
    isError: Boolean(explicitError || isErrorFlag || isCorrection),
    errorReason,
    raw: record
  };
}

function labelForTaxation(value) {
  const raw = clean(value);
  if (!raw) return null;
  return TAXATION_LABELS[raw] || raw;
}

function labelForAccounting(value) {
  const raw = clean(value);
  if (!raw) return null;
  return ACCOUNTING_LABELS[raw] || raw;
}

function formatTagValue(tag, value) {
  if (value === null || value === undefined) return '—';
  if (Array.isArray(value)) {
    if (tag === '1055') return value.map((item) => labelForTaxation(String(item))).join(', ');
    return value.map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join(', ');
  }
  if (typeof value === 'object') return JSON.stringify(value);
  if (['1020', '1031', '1043', '1079', '1081', '1102', '1215', '1216', '1217'].includes(tag)) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return `${(value / 100).toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })} ₽`;
    }
  }
  return String(value);
}

function buildReadableReceipt(documentInfo, documentRow) {
  const payload = documentInfo || {};
  const document = pick(payload, ['document']) || {};
  const tags = document && typeof document === 'object' ? document : {};
  const rawItems = Array.isArray(tags['1059']) ? tags['1059'] : [];
  const items = rawItems.map((item) => {
    const price = toInt(pick(item, ['1079']));
    const quantityRaw = pick(item, ['1023']);
    const quantity = quantityRaw === undefined || quantityRaw === null ? null : Number(String(quantityRaw).replace(',', '.'));
    const sum = pick(item, ['1043']) !== undefined ? toInt(pick(item, ['1043'])) : Math.round(price * (quantity || 0));
    const vat =
      pick(item, ['1200']) !== undefined
        ? toInt(pick(item, ['1200']))
        : pick(item, ['1102']) !== undefined
          ? toInt(pick(item, ['1102']))
          : null;
    const vatCode = pick(item, ['1199']);
    const subjectCode = pick(item, ['1212']);
    const paymentCode = pick(item, ['1214']);
    const agentsRaw = pick(item, ['1224']);
    const agentList = Array.isArray(agentsRaw)
      ? agentsRaw
      : agentsRaw && typeof agentsRaw === 'object'
        ? [agentsRaw]
        : [];
    const agents = agentList
      .map((agent) => ({
        name: cleanSpaces(pick(agent, ['1225'])),
        phone: clean(pick(agent, ['1171']))
      }))
      .filter((agent) => agent.name || agent.phone);
    return {
      name: cleanSpaces(pick(item, ['1030'])) || 'Позиция',
      quantity: Number.isFinite(quantity) ? quantity : null,
      priceKop: price,
      sumKop: sum,
      vatKop: vat,
      vatRateCode: vatCode === undefined || vatCode === null ? null : String(vatCode),
      vatRateLabel: vatRateLabel(vatCode),
      supplierInn: clean(pick(item, ['1226'])),
      agents,
      subjectLabel: subjectCode === undefined || subjectCode === null ? null : SUBJECT_LABELS[String(subjectCode)] || null,
      paymentLabel:
        paymentCode !== undefined && paymentCode !== null
          ? PAYMENT_METHOD_LABELS[String(paymentCode)] || 'ПОЛНЫЙ РАСЧЕТ'
          : 'ПОЛНЫЙ РАСЧЕТ'
    };
  });

  const vatTotalsMap = new Map();
  for (const item of items) {
    if (item.vatKop === null && !item.vatRateLabel) continue;
    const baseLabel = item.vatRateLabel || 'НДС';
    const key = baseLabel;
    if (!vatTotalsMap.has(key)) {
      vatTotalsMap.set(key, {
        label: baseLabel === 'НДС' ? 'НДС' : baseLabel.replace(/^НДС\s+/, 'НДС по ставке '),
        amountKop: 0
      });
    }
    vatTotalsMap.get(key).amountKop += Number(item.vatKop || 0);
  }
  const vatTotals = [...vatTotalsMap.values()];

  const row = documentRow || {};
  const rowFpd = clean(row.fpd);
  const tagFpd = clean(pick(tags, ['1077']));
  const fpd = rowFpd && /^\d+$/.test(rowFpd) ? rowFpd : tagFpd && /^\d+$/.test(tagFpd) ? tagFpd : rowFpd || tagFpd || null;
  const totalKop = pick(tags, ['1020']) !== undefined ? toInt(tags['1020']) : toInt(row.total_kop);
  const cashKop = pick(tags, ['1031']) !== undefined ? toInt(tags['1031']) : toInt(row.cash_kop);
  const electronicKop = pick(tags, ['1081']) !== undefined ? toInt(tags['1081']) : toInt(row.electronic_kop);
  const prepaidKop = pick(tags, ['1215']) !== undefined ? toInt(tags['1215']) : toInt(row.prepaid_kop);
  const postpaidKop = pick(tags, ['1216']) !== undefined ? toInt(tags['1216']) : toInt(row.postpaid_kop);
  const counterclaimsKop =
    pick(tags, ['1217']) !== undefined ? toInt(tags['1217']) : toInt(row.counterclaims_kop);

  const tagList = Object.entries(tags)
    .filter(([key]) => /^\d+$/.test(key))
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([tag, value]) => ({
      tag,
      label: TAG_LABELS[tag] || `Тег ${tag}`,
      value,
      display: formatTagValue(tag, value)
    }));

  return {
    documentType: String(pick(payload, ['documentType'], row.doc_type || '') || ''),
    documentTypeLabel:
      DOC_TYPE_LABELS[String(pick(payload, ['documentType'], row.doc_type || '') || '')] || 'Документ',
    documentFormatDate: clean(pick(payload, ['documentFormatDate'])),
    documentFormatVersion: clean(pick(payload, ['documentFormatVersion'])),
    meta: {
      fn: clean(pick(tags, ['1041'])) || row.fn_number || null,
      regNumber: clean(pick(tags, ['1037'])) || null,
      inn: clean(pick(tags, ['1018'])) || null,
      fd: pick(tags, ['1040']) !== undefined ? toInt(tags['1040']) : row.fd_number || null,
      date: toDate(pick(tags, ['1012'])) || (row.doc_datetime ? new Date(row.doc_datetime) : null),
      cashier: cleanSpaces(pick(tags, ['1021'])) || cleanSpaces(row.cashier) || null,
      shift: pick(tags, ['1038']) !== undefined ? toInt(tags['1038']) : row.shift_number || null,
      address: cleanSpaces(pick(tags, ['1008'])),
      user: cleanSpaces(pick(tags, ['1048'])),
      place: cleanSpaces(pick(tags, ['1187'])),
      cashierInn: clean(pick(tags, ['1203'])),
      checkNumber:
        pick(tags, ['1042']) !== undefined
          ? toInt(tags['1042'])
          : row.number_in_shift !== undefined && row.number_in_shift !== null
            ? toInt(row.number_in_shift)
            : row.numberInShift ?? null,
      fpd,
      taxation:
        labelForTaxation(row.taxation_system || row.taxationSystem) ||
        labelForTaxation(pick(tags, ['1055'])) ||
        labelForTaxation(pick(tags, ['1054'])),
      accounting: labelForAccounting(row.accounting_type || row.accountingType),
      accountingType: row.accounting_type || row.accountingType || null
    },
    items,
    totals: {
      totalKop,
      cashKop,
      electronicKop,
      prepaidKop,
      postpaidKop,
      counterclaimsKop
    },
    vatTotals,
    tags: tagList
  };
}

function buildQrPayload(readable, docRow) {
  const meta = readable?.meta || {};
  const row = docRow || {};
  const dateRaw = meta.date || row.doc_datetime || row.datetime;
  const date = dateRaw ? new Date(dateRaw) : null;
  const pad = (value) => String(value).padStart(2, '0');
  const stamp =
    date && !Number.isNaN(date.getTime())
      ? `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(
          date.getMinutes()
        )}`
      : '';
  const totalKop = readable?.totals?.totalKop ?? row.total_kop ?? row.totalKop ?? 0;
  const sum = (Number(totalKop) / 100).toFixed(2);
  const fn = meta.fn || row.fn_number || row.fnNumber || '';
  const fd = meta.fd ?? row.fd_number ?? row.fdNumber ?? '';
  const fpdRaw = meta.fpd || row.fpd || '';
  const fpd = /^\d+$/.test(String(fpdRaw)) ? String(fpdRaw) : '';
  const accounting = row.accounting_type || row.accountingType || meta.accountingType || '';
  const operation = {
    Income: '1',
    IncomeReturn: '2',
    Expenditure: '3',
    ExpenditureReturn: '4'
  }[accounting] || '1';
  return `t=${stamp}&s=${sum}&fn=${fn}&i=${fd}&fp=${fpd}&n=${operation}`;
}

module.exports = {
  STATE_LABELS,
  SHIFT_LABELS,
  FN_STATE_LABELS,
  PROBLEM_LABELS,
  DOC_TYPE_LABELS,
  TAXATION_LABELS,
  ACCOUNTING_LABELS,
  TAG_LABELS,
  pick,
  clean,
  toInt,
  toDate,
  toBool,
  normalizeMonitorKkt,
  normalizeKktInfo,
  mergeKkt,
  normalizeShift,
  normalizeDocument,
  buildReadableReceipt,
  buildQrPayload,
  labelForTaxation,
  labelForAccounting
};
