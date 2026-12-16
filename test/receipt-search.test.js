'use strict';

const { parseAmountKopecks } = require('../src/queries');

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: ожидалось ${expected}, получено ${actual}`);
  }
}

assertEqual(parseAmountKopecks(''), null, 'пустая сумма');
assertEqual(parseAmountKopecks('1234'), 123400, 'целые рубли');
assertEqual(parseAmountKopecks('1234,56'), 123456, 'запятая');
assertEqual(parseAmountKopecks('1 234.5'), 123450, 'пробел и точка');
assertEqual(parseAmountKopecks('0,01'), 1, 'копейки');

let failed = false;
try {
  parseAmountKopecks('12,345');
} catch {
  failed = true;
}
if (!failed) throw new Error('Сумма с тремя знаками после запятой должна отклоняться');

console.log('receipt-search tests passed');
