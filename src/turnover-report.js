'use strict';

const TURNOVER_TEMPLATES = {
  form1: {
    id: 'form1',
    label: 'Форма 1 — договор МАО-412-25-Д20',
    attachment: 'Приложение №Б-2 к Договору аренды МАО-412-25-Д20 от 04.08.2025',
    attachmentTop: 'Приложение №Б-2',
    attachmentBottom: 'к Договору аренды МАО-412-25-Д20 от 04.08.2025',
    tenant: 'Общество с ограниченной ответственностью «Центральное Агентство Воздушных Сообщений»',
    brand: 'ЦАВС',
    contract: '№ МАО-412-25-Д20 от 04.08.2025',
    vatRates: ['20', '10', 'none'],
    categoriesMode: 'kkt',
    showSection4: false,
    paymentOtherHeader:
      'В т.ч. товарооборот в безналичной форме по платежным поручениям и контрактам, взаимозачетам и иным формам',
    signatures: [
      { role: 'Руководитель', name: 'Чеурин Д.Б.' },
      { role: 'Главный бухгалтер', name: 'Кармальская Е.В.' }
    ]
  },
  form2: {
    id: 'form2',
    label: 'Форма 2 — договор АБСБ-99-26-Д22',
    attachment: 'Приложение №Б-2 к Договору аренды № АБСБ-99-26-Д22 от 28.10.2026',
    attachmentTop: 'Приложение №Б-2',
    attachmentBottom: 'к Договору аренды № АБСБ-99-26-Д22 от 28.10.2026',
    tenant: 'Общество с ограниченной ответственностью «Центральное Агентство Воздушных Сообщений»',
    brand: 'ЦАВС',
    contract: '№ АБСБ-99-26-Д22 от 28.10.2026',
    vatRates: ['20', '10', '5', 'none'],
    categoriesMode: 'payment',
    showSection4: true,
    section4Label: 'Продажи по ВПД',
    paymentOtherHeader:
      'В т.ч. товарооборот в безналичной форме по платежным поручениям и контрактам, взаимозачетам и в иных формах',
    signatures: [{ role: 'Главный бухгалтер', name: 'Кармальская Е.В.' }]
  }
};

const MONTH_NAMES = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь'
];

const VAT_RATE_BY_CODE = {
  '1': '20',
  '2': '10',
  '3': '20',
  '4': '10',
  '5': 'none',
  '6': 'none',
  '7': '5',
  '8': '7',
  '9': '5',
  '10': '7'
};

function toInt(value) {
  if (value === null || value === undefined || value === '') return 0;
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) ? Math.round(n) : 0;
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function pickTag(item, keys) {
  if (!item || typeof item !== 'object') return undefined;
  const lower = new Map();
  for (const [key, value] of Object.entries(item)) lower.set(String(key).toLowerCase(), value);
  for (const key of keys) {
    const value = item[key] ?? lower.get(String(key).toLowerCase());
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function parseMonth(month) {
  const text = String(month || '').trim();
  const match = text.match(/^(\d{4})-(\d{2})$/);
  if (!match) throw new Error('Некорректный месяц, ожидается формат ГГГГ-ММ');
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  if (monthNumber < 1 || monthNumber > 12) throw new Error('Некорректный месяц');
  const monthStart = `${match[1]}-${match[2]}-01`;
  const nextMonthNumber = monthNumber === 12 ? 1 : monthNumber + 1;
  const nextYear = monthNumber === 12 ? year + 1 : year;
  const nextMonthStart = `${nextYear}-${String(nextMonthNumber).padStart(2, '0')}-01`;
  return {
    month: text,
    year,
    monthNumber,
    monthLabel: MONTH_NAMES[monthNumber - 1],
    monthStart,
    nextMonthStart
  };
}

function defaultReportMonth(now = new Date()) {
  const date = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function formatDateRu(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(value || '');
  return `${match[3]}.${match[2]}.${match[1]}`;
}

function normalizeDateInput(value, fallback) {
  const text = String(value || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : fallback;
}

function mapVatRate(code) {
  const key = code === null || code === undefined ? '' : String(code).trim();
  return VAT_RATE_BY_CODE[key] || 'none';
}

function rateLabel(rate) {
  return rate === 'none' ? 'Без НДС' : `${rate}%`;
}

function itemSumKop(item) {
  const sum = pickTag(item, ['1043']);
  if (sum !== undefined && sum !== null && sum !== '') return toInt(sum);
  const price = toInt(pickTag(item, ['1079']));
  const quantityRaw = pickTag(item, ['1023']);
  const quantity = quantityRaw === undefined ? 1 : Number(String(quantityRaw).replace(',', '.'));
  return Math.round(price * (Number.isFinite(quantity) ? quantity : 0));
}

function itemVatKop(item, rate) {
  if (!rate || rate === 'none') return 0;
  const vat = pickTag(item, ['1200', '1102']);
  if (vat === undefined || vat === null || vat === '') return 0;
  return toInt(vat);
}

function itemQuantity(item) {
  const raw = pickTag(item, ['1023']);
  if (raw === undefined) return 1;
  const quantity = Number(String(raw).replace(',', '.'));
  return Number.isFinite(quantity) ? quantity : 0;
}

const DOC_VAT_FIELDS = [
  ['22', ['nds22_kop', 'nds22_calc_kop']],
  ['20', ['nds20_kop', 'nds20_calc_kop']],
  ['10', ['nds10_kop', 'nds10_calc_kop']],
  ['7', ['nds7_kop', 'nds7_calc_kop']],
  ['5', ['nds5_kop', 'nds5_calc_kop']]
];

function fallbackDocVatComponents(row) {
  const components = [];
  for (const [rate, fields] of DOC_VAT_FIELDS) {
    const vatKop = fields.reduce((sum, field) => sum + toInt(row[field]), 0);
    if (vatKop <= 0) continue;
    const rateNumber = Number(rate);
    const turnoverKop = Math.round((vatKop * (100 + rateNumber)) / rateNumber);
    components.push({ rate, vatKop, turnoverKop });
  }
  return components;
}

function deriveKktCategory(row) {
  const flag =
    row.kkt_is_mobile === true ||
    row.kkt_is_mobile === 'true' ||
    row.kkt_is_mobile === 't' ||
    row.kkt_is_mobile === 1;
  return flag ? 'Мобильная касса' : 'Основная касса';
}

function buildTurnoverReport({ templateId = 'form1', month, rows = [], presentationDate } = {}) {
  const template = TURNOVER_TEMPLATES[templateId];
  if (!template) throw new Error(`Неизвестная форма отчёта: ${templateId}`);
  const period = parseMonth(month || defaultReportMonth());
  const presentationIso = normalizeDateInput(presentationDate, period.nextMonthStart);

  const vatRows = new Map();
  const ensureVatRow = (rate) => {
    if (!vatRows.has(rate)) {
      vatRows.set(rate, {
        rate,
        label: rateLabel(rate),
        turnoverKop: 0,
        vatKop: 0,
        receiptCount: 0,
        guestCount: 0
      });
    }
    return vatRows.get(rate);
  };

  const categoryMap = new Map();
  const ensureCategory = (label) => {
    if (!categoryMap.has(label)) {
      categoryMap.set(label, {
        label,
        turnoverKop: 0,
        receiptCount: 0,
        guestCount: 0
      });
    }
    return categoryMap.get(label);
  };

  const payment = { totalKop: 0, cashKop: 0, electronicKop: 0, otherKop: 0 };
  const paymentCategories = {
    cash: { label: 'Наличные', turnoverKop: 0, receiptCount: 0, guestCount: 0 },
    electronic: { label: 'Безналичные', turnoverKop: 0, receiptCount: 0, guestCount: 0 },
    returns: { label: 'Возвраты', turnoverKop: 0, receiptCount: 0, guestCount: 0 }
  };
  const section4 = {
    label: template.section4Label || 'Не включается в товарооборот',
    turnoverKop: 0,
    receiptCount: 0,
    guestCount: 0
  };
  let totalReceiptCount = 0;
  let totalGuestCount = 0;

  for (const row of rows) {
    const type = String(row.accounting_type || '');
    if (type !== 'Income' && type !== 'IncomeReturn') continue;
    const sign = type === 'IncomeReturn' ? -1 : 1;
    const docTotal = Math.max(0, toInt(row.total_kop));
    const items = Array.isArray(row.items) ? row.items : [];
    const hasItems = items.length > 0;

    let vpdSum = 0;
    let vpdQty = 0;
    let vpdFound = false;
    const normalItems = [];
    for (const item of items) {
      const name = String(pickTag(item, ['1030']) || '');
      const sum = itemSumKop(item);
      if (template.showSection4 && /впд/i.test(name)) {
        vpdFound = true;
        vpdSum += sum;
        vpdQty += itemQuantity(item);
      } else {
        normalItems.push({ item, sum, rate: mapVatRate(pickTag(item, ['1199'])) });
      }
    }

    if (template.showSection4 && vpdFound) {
      section4.turnoverKop += sign * vpdSum;
      if (type === 'Income') {
        section4.receiptCount += 1;
        section4.guestCount += Math.round(vpdQty);
      }
    }

    if (hasItems && template.showSection4 && vpdFound && normalItems.length === 0) {
      continue;
    }

    const excludedVpd = hasItems && template.showSection4 && vpdFound;
    const mainTotalKop = excludedVpd ? Math.max(0, docTotal - vpdSum) : docTotal;
    const mainRatio = docTotal > 0 ? Math.min(1, Math.max(0, mainTotalKop / docTotal)) : 1;

    let primaryRate = null;
    let primaryWeight = -1;
    if (hasItems) {
      for (const entry of normalItems) {
        const vatRow = ensureVatRow(entry.rate);
        vatRow.turnoverKop += sign * entry.sum;
        vatRow.vatKop += sign * itemVatKop(entry.item, entry.rate);
        const weight = Math.abs(entry.sum);
        if (weight > primaryWeight) {
          primaryWeight = weight;
          primaryRate = entry.rate;
        }
      }
      if (!primaryRate) primaryRate = 'none';
    } else {
      const components = fallbackDocVatComponents(row);
      if (!components.length) {
        primaryRate = 'none';
        const vatRow = ensureVatRow(primaryRate);
        vatRow.turnoverKop += sign * docTotal;
      } else {
        let allocatedTurnover = 0;
        let largest = null;
        for (const component of components) {
          const vatRow = ensureVatRow(component.rate);
          vatRow.turnoverKop += sign * component.turnoverKop;
          vatRow.vatKop += sign * component.vatKop;
          allocatedTurnover += component.turnoverKop;
          if (!largest || component.turnoverKop > largest.turnoverKop) largest = component;
        }
        const remainder = Math.max(0, docTotal - allocatedTurnover);
        if (remainder > 0) {
          const noneRow = ensureVatRow('none');
          noneRow.turnoverKop += sign * remainder;
        }
        primaryRate = remainder > (largest?.turnoverKop || 0) ? 'none' : largest.rate;
      }
    }
    if (primaryRate) {
      const vatRow = ensureVatRow(primaryRate);
      vatRow.receiptCount += 1;
      vatRow.guestCount += 1;
    }

    payment.totalKop += sign * mainTotalKop;
    payment.cashKop += sign * Math.round(num(row.cash_kop) * mainRatio);
    payment.electronicKop += sign * Math.round(num(row.electronic_kop) * mainRatio);
    const otherRaw = num(row.prepaid_kop) + num(row.postpaid_kop) + num(row.counterclaims_kop);
    payment.otherKop += sign * Math.round(otherRaw * mainRatio);

    if (template.categoriesMode === 'payment') {
      if (type === 'Income') {
        const cashPart = Math.round(num(row.cash_kop) * mainRatio);
        const electronicPart = Math.round(num(row.electronic_kop) * mainRatio);
        paymentCategories.cash.turnoverKop += cashPart;
        paymentCategories.electronic.turnoverKop += electronicPart;
        const cashCounted = electronicPart > cashPart;
        const target = cashCounted ? paymentCategories.electronic : paymentCategories.cash;
        target.receiptCount += 1;
        target.guestCount += 1;
      } else {
        paymentCategories.returns.turnoverKop += mainTotalKop;
        paymentCategories.returns.receiptCount += 1;
        paymentCategories.returns.guestCount += 1;
      }
    } else {
      const category = ensureCategory(deriveKktCategory(row));
      category.turnoverKop += sign * mainTotalKop;
      category.receiptCount += 1;
      category.guestCount += 1;
    }

    totalReceiptCount += 1;
    totalGuestCount += 1;
  }

  const orderedRates = [...template.vatRates];
  for (const extra of ['22', '20', '10', '7', '5']) {
    if (orderedRates.includes(extra)) continue;
    const extraRow = vatRows.get(extra);
    if (extraRow && (extraRow.turnoverKop !== 0 || extraRow.vatKop !== 0)) {
      const noneIndex = orderedRates.indexOf('none');
      if (noneIndex >= 0) orderedRates.splice(noneIndex, 0, extra);
      else orderedRates.push(extra);
    }
  }
  const resultVatRows = orderedRates.map((rate) => ensureVatRow(rate));
  const vatTotals = {
    turnoverKop: resultVatRows.reduce((sum, row) => sum + row.turnoverKop, 0),
    vatKop: resultVatRows.reduce((sum, row) => sum + row.vatKop, 0),
    receiptCount: resultVatRows.reduce((sum, row) => sum + row.receiptCount, 0),
    guestCount: resultVatRows.reduce((sum, row) => sum + row.guestCount, 0)
  };

  const categories =
    template.categoriesMode === 'payment'
      ? [paymentCategories.cash, paymentCategories.electronic, paymentCategories.returns]
      : [...categoryMap.values()].sort((a, b) => a.label.localeCompare(b.label, 'ru'));

  return {
    template: {
      id: template.id,
      label: template.label,
      attachment: template.attachment,
      attachmentTop: template.attachmentTop,
      attachmentBottom: template.attachmentBottom,
      tenant: template.tenant,
      brand: template.brand,
      contract: template.contract,
      paymentOtherHeader: template.paymentOtherHeader,
      showSection4: template.showSection4,
      signatures: template.signatures
    },
    period: {
      month: period.month,
      monthLabel: period.monthLabel,
      year: period.year,
      from: period.monthStart,
      to: period.nextMonthStart
    },
    presentationDate: formatDateRu(presentationIso),
    presentationDateIso: presentationIso,
    generatedAt: new Date().toISOString(),
    vatRows: resultVatRows,
    vatTotals,
    categories,
    paymentForms: payment,
    section4: template.showSection4 ? section4 : null,
    totals: {
      turnoverKop: vatTotals.turnoverKop,
      receiptCount: totalReceiptCount,
      guestCount: totalGuestCount
    }
  };
}

module.exports = {
  TURNOVER_TEMPLATES,
  parseMonth,
  defaultReportMonth,
  mapVatRate,
  buildTurnoverReport
};
