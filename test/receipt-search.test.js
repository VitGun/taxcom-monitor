'use strict';

const { parseAmountKopecks, parseNumberInShiftList } = require('../src/queries');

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

const numbers = parseNumberInShiftList('1, 3 5;1,  7');
if (JSON.stringify(numbers) !== JSON.stringify([1, 3, 5, 7])) {
  throw new Error(`Неверный разбор номеров чеков: ${JSON.stringify(numbers)}`);
}
if (parseNumberInShiftList('99999999999999999999').length !== 0) {
  throw new Error('Число вне диапазона integer должно игнорироваться');
}

console.log('receipt-search tests passed');
