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
assertEqual(mapVatRate('9'), '5', 'ставка 5 (код 9)');
assertEqual(mapVatRate('5'), 'none', 'ставка 0%');
assertEqual(mapVatRate('6'), 'none', 'без НДС');

const rows = [
  {
    accounting_type: 'Income',
    total_kop: 105000,
    cash_kop: 105000,
    electronic_kop: 0,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Товар 5%', '1043': 105000, '1199': '7', '1200': 5000, '1023': '1' }]
  },
  {
    accounting_type: 'Income',
    total_kop: 210000,
    cash_kop: 0,
    electronic_kop: 210000,
    kkt_name: 'ККТ-2',
    kkt_is_mobile: true,
    items: [{ '1030': 'Товар 5%', '1043': 210000, '1199': '9', '1200': 10000, '1023': '1' }]
  },
  {
    accounting_type: 'IncomeReturn',
    total_kop: 10500,
    cash_kop: 10500,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Возврат 5%', '1043': 10500, '1199': '7', '1200': 500, '1023': '1' }]
  },
  {
    accounting_type: 'Income',
    total_kop: 120000,
    cash_kop: 120000,
    kkt_name: 'Основная касса',
    items: [{ '1030': 'Товар 20%', '1043': 120000, '1199': '1', '1200': 20000, '1023': '1' }]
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
    total_kop: 3818400,
    cash_kop: 0,
    electronic_kop: 3818400,
    nds10_kop: 324945,
    nds5_kop: 11619,
    nds5_calc_kop: 11619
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
assertEqual(form1.vatRows.length, 3, 'форма 1 три строки ставок');
assertEqual(form1.vatRows[0].label, '20%', 'форма 1 строка 20%');
assertEqual(form1.vatRows[1].label, '10%', 'форма 1 строка 10%');
assertEqual(form1.vatRows[2].label, '5%', 'форма 1 строка 5%');
assertEqual(form1.vatRows[0].turnoverKop, 0, 'форма 1 строка 20% пустая');
assertEqual(form1.vatRows[1].turnoverKop, 0, 'форма 1 строка 10% пустая');
assertEqual(form1.vatRows[0].vatKop, 0, 'форма 1 НДС 20% пустой');
assertEqual(form1.vatRows[1].vatKop, 0, 'форма 1 НДС 10% пустой');
assertEqual(form1.vatRows[2].turnoverKop, 548499, 'форма 1 оборот 5%');
assertEqual(form1.vatRows[2].vatKop, 26119, 'форма 1 НДС 5%');
assertEqual(form1.vatRows[2].receiptCount, 4, 'форма 1 чеки 5%');
assertEqual(form1.vatRows[2].guestCount, 4, 'форма 1 гости 5%');
assertEqual(form1.vatTotals.turnoverKop, 4332900, 'форма 1 итого товарооборот по всем чекам');
assertEqual(form1.vatTotals.vatKop, 26119, 'форма 1 итого НДС только 5%');
assertEqual(form1.vatTotals.receiptCount, 7, 'форма 1 итого чеки');
assertEqual(form1.vatTotals.guestCount, 7, 'форма 1 итого гости');
assertEqual(form1.paymentForms.totalKop, 4332900, 'форма 1 формы оплаты');
assertEqual(form1.paymentForms.cashKop, 304500, 'форма 1 наличные');
assertEqual(form1.paymentForms.electronicKop, 4028400, 'форма 1 безнал');
assertEqual(form1.categories.length, 2, 'форма 1 категории');
const mobile = form1.categories.find((row) => row.label === 'Мобильная касса');
const main = form1.categories.find((row) => row.label === 'Основная касса');
assertEqual(mobile.turnoverKop, 210000, 'мобильная касса');
assertEqual(mobile.receiptCount, 1, 'мобильная касса чеки');
assertEqual(main.turnoverKop, 4122900, 'основная касса');
assertEqual(main.receiptCount, 6, 'основная касса чеки');
assertEqual(form1.section4, null, 'форма 1 без раздела 4');

const form2 = buildTurnoverReport({ templateId: 'form2', month: '2026-11', rows });
assertEqual(form2.vatRows.length, 3, 'форма 2 три строки ставок');
assertEqual(form2.vatRows.find((row) => row.rate === '20').turnoverKop, 0, 'форма 2 строка 20% пустая');
assertEqual(form2.vatRows.find((row) => row.rate === '10').turnoverKop, 0, 'форма 2 строка 10% пустая');
assertEqual(form2.vatRows.find((row) => row.rate === '5').turnoverKop, 548499, 'форма 2 оборот 5%');
assertEqual(form2.vatRows.find((row) => row.rate === '5').vatKop, 26119, 'форма 2 НДС 5%');
assertEqual(form2.vatTotals.turnoverKop, 4282900, 'форма 2 товарооборот по всем чекам без ВПД');
assertEqual(form2.vatTotals.vatKop, 26119, 'форма 2 итого НДС только 5%');
assertEqual(form2.vatTotals.receiptCount, 6, 'форма 2 итого чеки');
assertEqual(form2.vatTotals.guestCount, 6, 'форма 2 итого гости');
assertEqual(form2.paymentForms.totalKop, 4282900, 'форма 2 итого оплат');
assertEqual(form2.paymentForms.cashKop, 254500, 'форма 2 наличные');
assertEqual(form2.paymentForms.electronicKop, 4028400, 'форма 2 безналичные');
assertEqual(form2.section4.turnoverKop, 50000, 'форма 2 ВПД');
assertEqual(form2.section4.receiptCount, 1, 'форма 2 чеки ВПД');
assertEqual(form2.section4.guestCount, 5, 'форма 2 гости ВПД');
assertEqual(form2.categories.find((row) => row.label === 'Наличные').turnoverKop, 265000, 'наличные');
assertEqual(form2.categories.find((row) => row.label === 'Наличные').receiptCount, 3, 'наличные чеки');
assertEqual(form2.categories.find((row) => row.label === 'Безналичные').turnoverKop, 4028400, 'безналичные');
assertEqual(form2.categories.find((row) => row.label === 'Безналичные').receiptCount, 2, 'безналичные чеки');
assertEqual(form2.categories.find((row) => row.label === 'Возвраты').turnoverKop, 10500, 'возвраты');
assertEqual(form2.categories.find((row) => row.label === 'Возвраты').receiptCount, 1, 'возвраты чеки');

const form3 = buildTurnoverReport({ templateId: 'form3', month: '2026-11', rows });
assertEqual(form3.template.contract, '№ САИ-39-26-Д20 от 01.07.2026', 'форма 3 договор');
assertEqual(form3.template.brand, 'ООО «ЦАВС»', 'форма 3 бренд');
assertEqual(form3.vatRows.length, 3, 'форма 3 три строки ставок');
assertEqual(
  form3.vatRows.map((row) => row.label).join(','),
  '20%,10%,Без НДС',
  'форма 3 строки как на скриншоте'
);
assertEqual(
  form3.vatRows.every(
    (row) => row.turnoverKop === 0 && row.vatKop === 0 && row.receiptCount === 0 && row.guestCount === 0
  ),
  true,
  'форма 3 строки ставок пустые'
);
assertEqual(form3.vatTotals.turnoverKop, 4332900, 'форма 3 итого товарооборот по всем чекам');
assertEqual(form3.vatTotals.vatKop, 26119, 'форма 3 итого НДС только 5%');
assertEqual(form3.vatTotals.receiptCount, 7, 'форма 3 итого чеки');
assertEqual(form3.vatTotals.guestCount, 7, 'форма 3 итого гости');
assertEqual(form3.paymentForms.totalKop, 4332900, 'форма 3 формы оплаты');
assertEqual(form3.paymentForms.cashKop, 304500, 'форма 3 наличные');
assertEqual(form3.paymentForms.electronicKop, 4028400, 'форма 3 безнал');
assertEqual(form3.paymentForms.otherKop, 0, 'форма 3 прочие');
assertEqual(form3.categories.length, 0, 'форма 3 категории пустые');
assertEqual(form3.template.categoriesMode, 'none', 'форма 3 режим категорий');
assertEqual(form3.section4, null, 'форма 3 без раздела 4');
assertEqual(form3.template.signatures.length, 2, 'форма 3 две подписи');

const onlyForeign = buildTurnoverReport({
  templateId: 'form2',
  month: '2026-11',
  rows: [
    {
      accounting_type: 'Income',
      total_kop: 120000,
      cash_kop: 120000,
      items: [{ '1030': 'Товар 20', '1043': 120000, '1199': '1', '1200': 20000, '1023': '1' }]
    },
    {
      accounting_type: 'Income',
      total_kop: 100000,
      cash_kop: 100000,
      items: [{ '1030': 'Услуга 0%', '1043': 100000, '1199': '5', '1200': 100000, '1023': '1' }]
    }
  ]
});
assertEqual(onlyForeign.vatTotals.turnoverKop, 220000, 'оборот входит в итог по всем чекам');
assertEqual(onlyForeign.vatTotals.vatKop, 0, 'НДС по другим ставкам не засчитывается');
assertEqual(onlyForeign.vatTotals.receiptCount, 2, 'чеки по другим ставкам входят в итог');
assertEqual(onlyForeign.vatTotals.guestCount, 2, 'гости по другим ставкам входят в итог');
assertEqual(onlyForeign.paymentForms.totalKop, 220000, 'формы оплаты по всем чекам');
assertEqual(onlyForeign.categories.find((row) => row.label === 'Наличные').turnoverKop, 220000, 'категории по всем чекам');
assertEqual(onlyForeign.categories.find((row) => row.label === 'Наличные').receiptCount, 2, 'чеки в категориях');
assertEqual(onlyForeign.vatRows.find((row) => row.rate === '5').turnoverKop, 0, 'строка 5% без 5%-операций пустая');
assertEqual(onlyForeign.vatRows.find((row) => row.rate === '20').turnoverKop, 0, 'строка 20% пустая');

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
      nds5_kop: 11619,
      nds5_calc_kop: 11619
    }
  ]
});
assertEqual(mixedDoc.vatTotals.vatKop, 11619, 'НДС по документу с 10% и 5% — только 5%');
assertEqual(mixedDoc.vatTotals.turnoverKop, 3818400, 'оборот по документу целиком');
assertEqual(mixedDoc.vatTotals.receiptCount, 1, 'чек в итоге');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '10').turnoverKop, 0, 'оборот 10% не показывается');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '5').turnoverKop, 243999, 'оборот 5% по полям документа');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '5').vatKop, 11619, 'НДС 5% по полям документа');
assertEqual(mixedDoc.vatRows.find((row) => row.rate === '5').receiptCount, 1, 'чек с 5% в строке 5%');
assertEqual(mixedDoc.paymentForms.electronicKop, 3818400, 'безнал по смешанному чеку целиком');

const vpdAndOwn = buildTurnoverReport({
  templateId: 'form2',
  month: '2026-11',
  rows: [
    {
      accounting_type: 'Income',
      total_kop: 155000,
      cash_kop: 155000,
      items: [
        { '1030': 'Продажи по ВПД', '1043': 50000, '1199': '6', '1023': '2' },
        { '1030': 'Товар 5%', '1043': 105000, '1199': '7', '1200': 5000, '1023': '1' }
      ]
    }
  ]
});
assertEqual(vpdAndOwn.section4.turnoverKop, 50000, 'ВПД в разделе 4');
assertEqual(vpdAndOwn.section4.guestCount, 2, 'гости ВПД');
assertEqual(vpdAndOwn.vatTotals.turnoverKop, 105000, 'оборот без ВПД');
assertEqual(vpdAndOwn.vatTotals.vatKop, 5000, 'НДС 5% без ВПД');
assertEqual(vpdAndOwn.vatTotals.receiptCount, 1, 'чеки без ВПД');
assertEqual(vpdAndOwn.paymentForms.totalKop, 105000, 'оплаты без ВПД');
assertEqual(vpdAndOwn.paymentForms.cashKop, 105000, 'наличные без ВПД');
assertEqual(vpdAndOwn.vatRows.find((row) => row.rate === '5').receiptCount, 1, 'чек 5% без ВПД');
assertEqual(vpdAndOwn.vatRows.find((row) => row.rate === '5').turnoverKop, 105000, 'оборот 5% без ВПД');

console.log('turnover-report tests passed');
