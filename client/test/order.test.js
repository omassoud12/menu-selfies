import assert from 'node:assert/strict';
import { test } from 'node:test';
import { T } from '../src/i18n.js';
import { menu } from '../src/menu.js';
import { MAX_QTY, aboutOf, addLine, nameOf, noteOf, orderMessage, totalOf, unitPrice, validLines, whatsappUrl } from '../src/order.js';

const cheese = { type: 'burger', id: 'cheese', meat: 'chicken', off: ['pickles'], combo: true, dip: 'cheddar-sauce', qty: 2 };
const fries = { type: 'extra', id: 'fries', size: 'm', qty: 1 };

test('prices: burger + combo + extra sauce, and sizes', () => {
  assert.equal(unitPrice(menu, cheese), 700 + 300 + 60);
  assert.equal(totalOf(menu, [cheese, fries]), 2 * 1060 + 450);
});

test('the WhatsApp message lists every line in Arabic with the total', () => {
  const message = orderMessage(menu, [fries, cheese], { name: ' Omar ', address: ' Tripoli ' }, T.ar);
  assert.equal(message, [
    'طلب جديد', '',
    '1 × Classic Fries - $4.50', '   وسط',
    '2 × Cheese Burger - $21.20', '   صدر دجاج · كومبو · بلا كبيس · صوص زيادة: Cheddar Sauce', '',
    'المجموع: \u200E$25.70', 'الاسم: Omar', 'العنوان: Tripoli',
  ].join('\n'));
  const dip = { type: 'extra', id: 'bbq-sauce', size: '50', qty: 1 };
  assert.match(orderMessage(menu, [dip], { name: '', address: 'x' }, T.ar), /1 × BBQ Sauce - \$0\.60\n   صغير/);
  assert.doesNotMatch(orderMessage(menu, [fries], { name: ' ', address: 'x' }, T.ar), /الاسم/);
  assert.match(orderMessage(menu, [fries], { name: '', address: 'x', note: ' 3rd floor ' }, T.ar), /العنوان: x\nملاحظة: 3rd floor$/);
  assert.doesNotMatch(orderMessage(menu, [fries], { name: '', address: 'x', note: '  ' }, T.ar), /ملاحظة/);
  assert.equal(whatsappUrl('96181120070', 'a b'), 'https://wa.me/96181120070?text=a%20b');
});

test('the same item twice becomes one line, up to the maximum', () => {
  const { qty, ...line } = fries;
  const order = addLine(addLine([], line), line, 2);
  assert.deepEqual(order, [{ ...line, qty: 3 }]);
  assert.equal(addLine(order, line, 100)[0].qty, MAX_QTY);
});

test('a saved order keeps only lines that still exist on the menu', () => {
  const saved = [cheese, fries, null, { ...fries, size: 'xl' }, { ...fries, qty: 0 }, { ...cheese, off: ['gold'] },
    { type: 'burger', id: 'classic-beef', meat: 'chicken', off: [], qty: 1 }, { ...fries, id: 'gone' }];
  assert.deepEqual(validLines(menu, saved), [cheese, fries]);
  assert.deepEqual(validLines(menu, 'junk'), []);
});

test('every word used for an ingredient or meat exists in both languages', () => {
  const words = new Set(menu.burgers.flatMap((b) => [...b.parts, b.meat, b.meatLabel].filter(Boolean)));
  for (const lang of ['ar', 'en']) for (const w of words) assert.ok(T[lang][w], `${lang}: ${w}`);
  assert.deepEqual(Object.keys(T.ar).sort(), Object.keys(T.en).sort());
});

test('the order counter counts items, with Arabic plurals', () => {
  assert.deepEqual([1, 2, 3, 10, 11, 25].map(T.ar.items), ['قطعة وحدة', 'قطعتين', '3 قطع', '10 قطع', '11 قطعة', '25 قطعة']);
  assert.deepEqual([1, 3].map(T.en.items), ['1 item', '3 items']);
});

test('the one-line ingredients come from the menu, in both languages', () => {
  const cheese = menu.burgers.find((b) => b.id === 'cheese');
  assert.equal(aboutOf(cheese, T.en), 'Beef or chicken breast, cheese, lettuce, tomato, pickles, special sauce');
  assert.equal(aboutOf(cheese, T.ar), 'لحم بقري أو صدر دجاج، جبنة، خس، بندورة، كبيس، صوص خاص');
});

test('Arabic names on screen, English names for the kitchen', () => {
  for (const x of [...menu.burgers, ...menu.extras]) assert.match(x.ar ?? '', /[\u0600-\u06FF]/, `${x.id} has an Arabic name`);
  const cheese = menu.burgers.find((b) => b.id === 'cheese');
  assert.equal(nameOf(cheese, T.ar), 'تشيز برغر');
  assert.equal(nameOf(cheese, T.en), 'Cheese Burger');
  const line = { type: 'burger', id: 'cheese', meat: 'beef', off: [], combo: false, dip: 'bbq-sauce' };
  assert.equal(noteOf(menu, line, T.ar), 'صوص زيادة: صوص باربكيو');
  const message = orderMessage(menu, [{ ...line, qty: 1 }], { name: '', address: 'x' }, T.ar);
  assert.match(message, /1 × Cheese Burger - \$7\.60\n   صوص زيادة: BBQ Sauce/);
});
