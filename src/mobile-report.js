'use strict';

const { parseMonth, defaultReportMonth } = require('./turnover-report');

const MOBILE_REPORT_TEMPLATE = {
  title: 'Ежемесячный отчет',
  contract: 'по Договору оказания услуг №МАО-408-25-Д36 от 31.07.2025г.',
  executor: {
    label: 'Исполнитель',
    name: 'АО "Международный аэропорт "Оренбург""',
    position: 'Исполнительный директор',
    signatory: 'Крицкий А.М.'
  },
  customer: {
    label: 'Заказчик',
    name: 'ООО "ЦАВС"',
    position: 'Генеральный директор',
    signatory: 'Чеурин Д.Б.'
  }
};

function normalizeCashier(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text || 'Не указан';
}

function buildMobileCashierReport({ month, rows = [] } = {}) {
  const period = parseMonth(month || defaultReportMonth());
  const cashiers = new Map();

  for (const row of rows) {
    const type = String(row.accounting_type || '');
    if (type !== 'Income' && type !== 'IncomeReturn') continue;
    const cashier = normalizeCashier(row.cashier);
    if (!cashiers.has(cashier)) {
      cashiers.set(cashier, { cashier, incomeCount: 0, returnCount: 0 });
    }
    const entry = cashiers.get(cashier);
    if (type === 'Income') entry.incomeCount += 1;
    else entry.returnCount += 1;
  }

  const resultRows = [...cashiers.values()].sort((a, b) => a.cashier.localeCompare(b.cashier, 'ru'));
  const totals = resultRows.reduce(
    (acc, row) => {
      acc.incomeCount += row.incomeCount;
      acc.returnCount += row.returnCount;
      acc.totalCount += row.incomeCount + row.returnCount;
      return acc;
    },
    { incomeCount: 0, returnCount: 0, totalCount: 0 }
  );

  return {
    template: MOBILE_REPORT_TEMPLATE,
    period: {
      month: period.month,
      monthLabel: period.monthLabel,
      year: period.year,
      from: period.monthStart,
      to: period.nextMonthStart
    },
    periodLabel: `за ${period.monthLabel} ${period.year} г.`,
    generatedAt: new Date().toISOString(),
    rows: resultRows,
    totals
  };
}

module.exports = {
  MOBILE_REPORT_TEMPLATE,
  buildMobileCashierReport
};
