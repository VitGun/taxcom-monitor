'use strict';

const { buildTurnoverReport, parseMonth, mapVatRate } = require('../src/turnover-report');

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: ожидалось ${expected}, получено ${actual}`);
  }
}

assertEqual(parseMonth('2026-11').monthLabel, 'Ноябрь', 'месяц');
assertEqual(parseMonth('2026-11').nextMonthStart, '2026-12-01', 'начало следующего месяца');
assertEqual(mapVatRate('3'), '20', 'ставка 20/120');
assertEqual(mapVatRate('1'), '20', 'ставка 20');
assertEqual(mapVatRate('2'), '10', 'ставка 10');
assertEqual(mapVatRate('7'), '5', 'ставка 5');
assertEqual(mapVatRate('5'), 'none', 'ставка 0%');
assertEqual(mapVatRate('6'), 'none', 'без НДС');

const rows = [
  {
    accounting_type: 'Income',
    total_kop: 120000,
    cash_kop: 120000,
    electronic_kop: 0,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Товар 20', '1043': 120000, '1199': '3', '1200': 20000, '1023': '1' }]
  },
  {
    accounting_type: 'Income',
    total_kop: 50000,
    cash_kop: 0,
    electronic_kop: 50000,
    kkt_name: 'ККТ-2',
    kkt_is_mobile: true,
    items: [{ '1030': 'Товар 10', '1043': 50000, '1199': '2', '1200': 4545, '1023': '1' }]
  },
  {
    accounting_type: 'IncomeReturn',
    total_kop: 10000,
    cash_kop: 10000,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Возврат', '1043': 10000, '1199': '3', '1200': 1667, '1023': '1' }]
  },
  {
    accounting_type: 'Income',
    total_kop: 40000,
    cash_kop: 40000,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Услуга без НДС', '1043': 40000, '1199': '6', '1200': 0, '1023': '1' }]
  },
  {
    accounting_type: 'Income',
    total_kop: 50000,
    cash_kop: 50000,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Продажи по ВПД', '1043': 50000, '1199': '6', '1023': '5' }]
  }
];

const form1 = buildTurnoverReport({ templateId: 'form1', month: '2026-11', rows });
assertEqual(form1.period.monthLabel, 'Ноябрь', 'форма 1 месяц');
assertEqual(form1.presentationDate, '01.12.2026', 'дата предоставления');
assertEqual(form1.vatTotals.turnoverKop, 250000, 'форма 1 товарооборот');
assertEqual(form1.vatTotals.vatKop, 22878, 'форма 1 НДС');
assertEqual(form1.paymentForms.totalKop, 250000, 'форма 1 формы оплаты');
assertEqual(form1.categories.length, 2, 'форма 1 категории');
const mobile = form1.categories.find((row) => row.label === 'Мобильная касса');
const main = form1.categories.find((row) => row.label === 'Основная касса');
assertEqual(mobile.turnoverKop, 50000, 'мобильная касса');
assertEqual(main.turnoverKop, 200000, 'основная касса');

const form2 = buildTurnoverReport({ templateId: 'form2', month: '2026-11', rows });
assertEqual(form2.vatTotals.turnoverKop, 200000, 'форма 2 товарооборот без ВПД');
assertEqual(form2.paymentForms.totalKop, 200000, 'форма 2 итого оплат');
assertEqual(form2.paymentForms.cashKop, 150000, 'форма 2 наличные');
assertEqual(form2.paymentForms.electronicKop, 50000, 'форма 2 безналичные');
assertEqual(form2.section4.turnoverKop, 50000, 'форма 2 ВПД');
assertEqual(form2.section4.guestCount, 5, 'форма 2 гости ВПД');
assertEqual(form2.categories.find((row) => row.label === 'Возвраты').turnoverKop, 10000, 'возвраты');

const zeroVat = buildTurnoverReport({
  templateId: 'form2',
  month: '2026-11',
  rows: [
    {
      accounting_type: 'Income',
      total_kop: 100000,
      cash_kop: 100000,
      kkt_is_mobile: false,
      items: [{ '1030': 'Услуга 0%', '1043': 100000, '1199': '5', '1200': 100000, '1023': '1' }]
    }
  ]
});
assertEqual(zeroVat.vatTotals.turnoverKop, 100000, 'оборот по ставке 0%');
assertEqual(zeroVat.vatTotals.vatKop, 0, 'НДС по ставке 0% не считается');

const vat20 = buildTurnoverReport({
  templateId: 'form2',
  month: '2026-11',
  rows: [
    {
      accounting_type: 'Income',
      total_kop: 120000,
      cash_kop: 120000,
      items: [{ '1030': 'Товар 20', '1043': 120000, '1199': '1', '1200': 20000, '1023': '1' }]
    }
  ]
});
assertEqual(vat20.vatTotals.vatKop, 20000, 'НДС по ставке 20% (код 1)');
assertEqual(vat20.vatRows.find((row) => row.rate === '20').turnoverKop, 120000, 'оборот 20% (код 1)');

const mixedDoc = buildTurnoverReport({
  templateId: 'form2',
  month: '2026-11',
  rows: [
    {
      accounting_type: 'Income',
      total_kop: 3818400,
      cash_kop: 0,
      electronic_kop: 3818400,
      nds10_kop: 324945,
      nds5_kop: 11619
    }
  ]
});
assertEqual(mixedDoc.vatTotals.vatKop, 336564, 'НДС по документу с 10% и 5%');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '10').turnoverKop, 3574395, 'оборот 10% по полям документа');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '5').turnoverKop, 243999, 'оборот 5% по полям документа');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '5').vatKop, 11619, 'НДС 5% по полям документа');

console.log('turnover-report tests passed');
