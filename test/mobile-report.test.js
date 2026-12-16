'use strict';

const { buildMobileCashierReport } = require('../src/mobile-report');

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: ожидалось ${expected}, получено ${actual}`);
  }
}

const rows = [
  { cashier: 'Шахматова Анастасия Михайловна', accounting_type: 'Income' },
  { cashier: 'Васильева Ирина Юрьевна', accounting_type: 'Income' },
  { cashier: 'Кузина Айгуль Адаевна', accounting_type: 'Income' },
  { cashier: 'Кузина Айгуль Адаевна', accounting_type: 'Income' },
  { cashier: 'Кузина Айгуль Адаевна', accounting_type: 'IncomeReturn' },
  { cashier: '', accounting_type: 'Income' },
  { cashier: null, accounting_type: 'IncomeReturn' },
  { cashier: '  Васильева  Ирина  Юрьевна ', accounting_type: 'Income' },
  { cashier: 'Петров Пётр', accounting_type: 'Expenditure' },
  { cashier: 'Петров Пётр', accounting_type: 'Income' }
];

const report = buildMobileCashierReport({ month: '2026-11', rows });
assertEqual(report.period.month, '2026-11', 'месяц');
assertEqual(report.periodLabel, 'за Ноябрь 2026 г.', 'подпись периода');
assertEqual(report.template.contract, 'по Договору оказания услуг №МАО-408-25-Д36 от 31.07.2025г.', 'договор');
assertEqual(report.template.executor.name, 'АО "Международный аэропорт "Оренбург""', 'исполнитель');
assertEqual(report.template.executor.signatory, 'Крицкий А.М.', 'подписант исполнителя');
assertEqual(report.template.customer.name, 'ООО "ЦАВС"', 'заказчик');
assertEqual(report.template.customer.signatory, 'Чеурин Д.Б.', 'подписант заказчика');
assertEqual(
  report.rows.map((row) => row.cashier).join('|'),
  'Васильева Ирина Юрьевна|Кузина Айгуль Адаевна|Не указан|Петров Пётр|Шахматова Анастасия Михайловна',
  'сортировка и группировка по кассирам'
);
const vasilieva = report.rows.find((row) => row.cashier === 'Васильева Ирина Юрьевна');
assertEqual(vasilieva.incomeCount, 2, 'приход Васильевой');
assertEqual(vasilieva.returnCount, 0, 'возвраты Васильевой');
const kuzina = report.rows.find((row) => row.cashier === 'Кузина Айгуль Адаевна');
assertEqual(kuzina.incomeCount, 2, 'приход Кузиной');
assertEqual(kuzina.returnCount, 1, 'возвраты Кузиной');
const unknown = report.rows.find((row) => row.cashier === 'Не указан');
assertEqual(unknown.incomeCount, 1, 'приход без кассира');
assertEqual(unknown.returnCount, 1, 'возвраты без кассира');
assertEqual(report.totals.incomeCount, 7, 'общий итог приход');
assertEqual(report.totals.returnCount, 2, 'общий итог возвраты');
assertEqual(report.totals.totalCount, 9, 'общий итог всего');

const empty = buildMobileCashierReport({ month: '2026-11', rows: [] });
assertEqual(empty.rows.length, 0, 'пустой отчёт');
assertEqual(empty.totals.incomeCount, 0, 'пустой итог приход');
assertEqual(empty.totals.returnCount, 0, 'пустой итог возвраты');

console.log('mobile-report tests passed');
