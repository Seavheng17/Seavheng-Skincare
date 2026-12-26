import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

import en from '../src/locales/en.js';
import km from '../src/locales/km.js';
import { PRODUCTS, addedProduct } from '../src/data/products.js';
import { SHELVES, SHELF_IDS } from '../src/data/shelves.js';
import { PHOTO_CREDITS } from '../src/data/photoCredits.js';
import { BRANDS, CATEGORIES, CONCERNS, INGREDIENTS, SKIN_TYPES } from '../src/data/taxonomy.js';
import { addItem, cartLines, cartTotals, setQty, MAX_QTY } from '../src/utils/cart.js';
import { filterProducts, searchProducts, sizeLabel, sortProducts } from '../src/utils/catalog.js';
import { formatMoney, toKhr } from '../src/utils/money.js';
import { BUDGET_CAPS, isSuitable, pickWithinBudget, totalOf } from '../src/utils/recommend.js';
import { allowedCategories, fitRoutineToBudget, routineTotal, upsertStep } from '../src/utils/routine.js';
import { ROLES, SECTIONS, can, sectionsFor } from '../src/data/roles.js';
import { applyChange, canReview, cleanContact, couponDiscount, couponProblem, isExpiring, isLow, lineProblem, mergeChange, moveStock, nextStage, routineSet, salesSummary } from '../src/utils/store.js';
import { isValidPhone, normalisePhone, validateDelivery } from '../src/utils/validate.js';

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

const shape = (node, path = '') =>
  typeof node === 'object'
    ? Object.entries(node).flatMap(([k, v]) => shape(v, `${path}.${k}`))
    : [path];

test('Khmer and English have the same keys, with no empty strings lost', () => {
  assert.deepEqual(shape(km).sort(), shape(en).sort());
});

test('placeholders match between languages', () => {
  const walk = (a, b, path) => {
    if (typeof a === 'string') {
      const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort();
      assert.deepEqual(tokens(b), tokens(a), path);
    } else Object.keys(a).forEach((k) => walk(a[k], b[k], `${path}.${k}`));
  };
  walk(en, km, 'root');
});

test('catalogue references are valid and bilingual', () => {
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
  for (const p of PRODUCTS) {
    assert.ok(BRANDS[p.brand] && CATEGORIES[p.category], p.id);
    p.concerns.forEach((c) => assert.ok(CONCERNS[c], `${p.id} ${c}`));
    p.skinTypes.forEach((s) => assert.ok(SKIN_TYPES[s], `${p.id} ${s}`));
    p.ingredients.forEach((i) => assert.ok(INGREDIENTS[i], `${p.id} ${i}`));
    for (const field of [p.name, p.description, p.usage]) assert.ok(field.en && field.km, p.id);
    assert.equal(p.verified, false);
    assert.equal(p.reviews.length, 0);
  }
});

test('every product has a real photo, credited unless the shop supplied it', () => {
  const files = readdirSync(new URL('../src/assets/products/', import.meta.url)).filter((f) => f.endsWith('.jpg'));
  assert.deepEqual(files.map((f) => f.replace('.jpg', '')).sort(), PRODUCTS.map((p) => p.id).sort());
  for (const p of PRODUCTS) assert.ok(p.brand === 'cosrx' || PHOTO_CREDITS[p.id], p.id);
  assert.deepEqual(Object.keys(BRANDS).sort(), [...new Set(PRODUCTS.map((p) => p.brand))].sort());
});

test('cart maths stays exact and quantities are clamped', () => {
  let items = addItem([], 'boj-green-plum', 3); // 13
  items = addItem(items, 'skin1004-ampoule-foam', 1); // 14
  items = addItem(items, 'boj-green-plum', 1);
  const totals = cartTotals(cartLines(items, byId), 1.5);
  assert.deepEqual(totals, { count: 5, subtotal: 66, discount: 0, delivery: 1.5, total: 67.5 });
  assert.equal(setQty(items, 'skin1004-ampoule-foam', 99)[1].qty, MAX_QTY);
  assert.equal(setQty(items, 'skin1004-ampoule-foam', 0)[1].qty, 1);
  assert.equal(cartLines([{ id: 'gone', qty: 1 }], byId).length, 0);
});

test('shop shelves hold real products and clearance lowers the price everywhere', () => {
  for (const id of [...SHELVES.best, ...SHELVES.new, ...Object.keys(SHELVES.clearance)]) assert.ok(byId[id], id);
  for (const shelf of SHELF_IDS) assert.ok(filterProducts(PRODUCTS, { shelf: [shelf] }).length >= 1, shelf);
  for (const [id, percent] of Object.entries(SHELVES.clearance)) {
    const p = byId[id];
    assert.ok(percent > 0 && percent < 100 && p.price < p.wasPrice, id);
    assert.equal(cartLines([{ id, qty: 1 }], byId)[0].lineTotal, p.price);
  }
  assert.equal(byId['cosrx-eye-patch'].price, 18.4); // 23 less 20%
});

test('currency formatting', () => {
  assert.equal(formatMoney(6.5), '$6.50');
  assert.equal(toKhr(6.5), 26700); // 26,650 rounded to the nearest 100
  assert.equal(formatMoney(10, 'KHR'), '៛41,000');
});

test('search works in both languages and filters combine', () => {
  assert.ok(searchProducts(PRODUCTS, 'hyaluronic').length >= 3);
  assert.ok(searchProducts(PRODUCTS, 'ឡេការពារ').some((p) => p.category === 'sunscreen'));
  assert.equal(searchProducts(PRODUCTS, 'zzzz').length, 0);
  const result = filterProducts(PRODUCTS, { concern: ['sensitive'], category: ['cleanser'], brand: ['boj'] });
  assert.deepEqual(result.map((p) => p.id), ['boj-green-plum']);
  const sorted = sortProducts(PRODUCTS, 'priceLow');
  assert.ok(sorted[0].price <= sorted.at(-1).price);
});

test('the starter routine is gentle and fits every budget', () => {
  const beginner = { experience: 'new', sensitivity: 'some' };
  for (const cap of Object.values(BUDGET_CAPS)) {
    const picks = pickWithinBudget(PRODUCTS, ['cleanser', 'moisturizer', 'sunscreen'], beginner, cap);
    for (const [category, p] of Object.entries(picks)) {
      assert.equal(p?.category, category);
      assert.ok(isSuitable(p, beginner) && !p.occasional, p.id);
    }
    assert.ok(cap == null || totalOf(picks) <= cap, `${cap}: ${totalOf(picks)}`);
  }
});

test('makeup is sold but never becomes a skincare step', () => {
  const makeup = PRODUCTS.filter((p) => p.category === 'makeup');
  assert.deepEqual([...new Set(makeup.map((p) => p.brand))].sort(), ['bare', 'phka']);
  for (const p of makeup) {
    assert.equal(BRANDS[p.brand].country, 'KH');
    assert.deepEqual([p.slots, p.concerns, p.skinTypes, p.ingredients], [[], [], [], []], p.id);
    assert.ok(p.brandPrice, p.id);
  }
  for (const period of ['am', 'pm']) assert.ok(!allowedCategories(period).includes('makeup'));
  assert.deepEqual(filterProducts(PRODUCTS, { origin: ['KH'] }).length, makeup.length);
  const t = (key, { n, unit }) => `${n} ${unit}`;
  assert.equal(sizeLabel(byId['phka-lip-matte'], t), ''); // size not published
  assert.equal(sizeLabel(byId['bare-shimmer-balm'], t), '7.5 g');
});

test('routine editing and fitting to budget', () => {
  let routine = upsertStep(null, 'am', 'sunscreen', 'cosrx-aloe-sun');
  routine = upsertStep(routine, 'am', 'cleanser', 'cosrx-lowph-cleanser');
  routine = upsertStep(routine, 'pm', 'cleanser', 'cosrx-lowph-cleanser');
  routine = upsertStep(routine, 'am', 'moisturizer', 'cosrx-ceramide-cream');
  assert.deepEqual(routine.am.map((s) => s.category), ['cleanser', 'moisturizer', 'sunscreen']);
  assert.equal(routineTotal(routine, byId), 55); // the shared cleanser counts once
  const fitted = fitRoutineToBudget(PRODUCTS, routine, {}, 40);
  assert.ok(fitted.fits && routineTotal(fitted.routine, byId) <= 40);
  assert.equal(fitted.routine.am.length, 3);
});

test('Cambodian phone numbers and delivery validation', () => {
  assert.equal(normalisePhone('+855 12 345 678'), '012345678');
  assert.equal(normalisePhone('០១២ ៣៤៥ ៦៧៨'), '012345678');
  assert.ok(isValidPhone('012-345-678'));
  assert.ok(isValidPhone('0972345678'));
  assert.ok(!isValidPhone('12345'));
  assert.ok(!isValidPhone('abc'));
  assert.deepEqual(Object.keys(validateDelivery({})).sort(), ['address', 'commune', 'district', 'name', 'phone', 'province']);
  assert.deepEqual(validateDelivery({ name: 'A', phone: '012345678', province: 'kep', district: 'x', commune: 'y', address: 'z' }), {});
});

test('each role opens only its own dashboard pages', () => {
  assert.deepEqual(sectionsFor('staff'), ['today', 'orders', 'products', 'reviews']);
  assert.deepEqual(sectionsFor('manager'), SECTIONS.filter((s) => s !== 'team'));
  assert.deepEqual(sectionsFor('owner'), SECTIONS);
  assert.deepEqual(['staff', 'manager', 'owner'].map((r) => can(r, 'team')), [false, false, true]);
  for (const role of [undefined, 'customer', 'constructor']) assert.equal(SECTIONS.some((s) => can(role, s)), false);
  for (const role of ROLES) assert.ok(en.dashboard.roles[role]);
  for (const s of SECTIONS) assert.ok(en.dashboard.sections[s]);
});

test('stock, expiry and price changes reach the shop', () => {
  const p = byId['cosrx-eye-patch']; // 23, listed at 20% off
  const see = (change) => applyChange(p, change, '2026-12-26');
  assert.equal(see().soldOut, false); // not counted means still on sale
  assert.equal(see({ stock: 0 }).soldOut, true);
  assert.equal(see({ stock: 5 }).low, true);
  assert.equal(see({ stock: 9, expiry: '2026-12-25' }).soldOut, true);
  assert.equal(see({ stock: 3, expiry: '2026-12-25' }).low, false); // one alert is enough
  assert.equal(see({ stock: 0, expiry: '2027-01-05' }).expiring, false);
  assert.equal(see({ expiry: '2026-12-26' }).expired, false);
  assert.equal(see({ expiry: '2027-03-26' }).expiring, true);
  assert.equal(see({ expiry: '2027-03-27' }).expiring, false);
  assert.deepEqual([see({ price: 30 }).price, see({ price: 30 }).wasPrice], [24, 30]);
  assert.deepEqual([see({ percentOff: 0 }).price, see({ percentOff: 0 }).wasPrice, see({ percentOff: 0 }).shelves], [23, undefined, []]);
  assert.deepEqual(mergeChange(p, { price: 30 }, { price: 23, percentOff: 20, groups: [], hidden: false, stock: null, expiry: null }), {});
  // Text and photo edits: saved only when they differ from the catalogue.
  const details = { name: { en: 'New name', km: 'ថ្មី' }, photo: null, brand: p.brand };
  const renamed = mergeChange(p, {}, { details });
  assert.deepEqual(renamed, { details: { name: details.name } });
  assert.equal(see(renamed).name.en, 'New name');
  assert.deepEqual(mergeChange(p, renamed, { details: { name: p.name } }), {});
  assert.deepEqual([isLow(see({ stock: 0 })), isLow(see()), isExpiring(see({ expiry: '2026-12-25' })), isLow(see({ stock: 0, hidden: true }))], [true, false, true, false]);
  assert.equal(lineProblem({ product: see({ stock: 2 }), qty: 3 }), 'few');
  assert.equal(lineProblem({ product: see({ stock: 3 }), qty: 3 }), null);
  const lines = [{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }];
  assert.deepEqual(moveStock({ a: { stock: 5 }, b: { price: 3 } }, lines, -1), { a: { stock: 3 }, b: { price: 3 } });
});

test('coupons never take off more than the goods cost', () => {
  const ten = { code: 'TEN', type: 'percent', value: 10, min: 20, active: true };
  assert.equal(couponDiscount(ten, 25.5), 2.55);
  assert.equal(couponProblem(ten, 19.99), 'min');
  assert.equal(couponProblem({ ...ten, active: false }, 50), 'unknown');
  assert.equal(couponProblem(undefined, 50), 'unknown');
  assert.equal(couponDiscount({ type: 'fixed', value: 50, min: 0, active: true }, 12), 12);
});

test('a product added in the dashboard works like the others', () => {
  const base = addedProduct('cosrx-new-1');
  const change = mergeChange(base, {}, { added: true, price: 20, percentOff: 10, groups: ['new'], stock: 3, expiry: null, details: { brand: 'cosrx', category: 'toner', name: { en: 'New toner', km: 'ថូនឺថ្មី' }, skinTypes: ['oily'], photo: 'data:image/jpeg;base64,x' } });
  const p = applyChange(base, change, '2026-12-26');
  assert.deepEqual([p.price, p.wasPrice, p.shelves, p.low, p.brand], [18, 20, ['new', 'clearance'], true, 'cosrx']);
  assert.equal(searchProducts([p], 'new toner').length, 1);
  assert.equal(filterProducts([p], { brand: ['cosrx'], category: ['toner'], skin: ['oily'], origin: ['KR'] }).length, 1);
});

test('sales count from confirmed until cancelled', () => {
  const order = (stage, subtotal, discount = 0, day = 26) => ({ ref: stage, stage, createdAt: new Date(2026, 11, day, 9).toISOString(), lines: [{ id: 'x', qty: 2, lineTotal: subtotal }], totals: { subtotal, discount, delivery: 1.5, total: subtotal - discount + 1.5 } });
  const sales = salesSummary([order('completed', 40, 4), order('confirmed', 10), order('preparing', 14, 0, 15), order('new', 99), order('cancelled', 99)], '2026-12-26');
  assert.deepEqual([sales.today, sales.week, sales.month, sales.total, sales.count, sales.average], [46, 46, 60, 60, 3, 20]);
  assert.deepEqual(sales.top, [{ id: 'x', qty: 6, amount: 64 }]);
  assert.deepEqual(['new', 'confirmed', 'preparing', 'completed', 'cancelled'].map(nextStage), ['confirmed', 'preparing', 'completed', null, null]);
  assert.equal(canReview('x', [order('new', 1)], []), false);
  assert.equal(canReview('x', [order('completed', 1)], []), true);
  assert.equal(canReview('x', [order('completed', 1)], [{ productId: 'x' }]), false);
});

test('every skin type gets four products, and gaps are filled', () => {
  for (const skin of Object.keys(SKIN_TYPES)) assert.ok(routineSet(PRODUCTS, skin).every((s) => s.product), skin);
  const chosen = { cleanser: 'cosrx-lowph-cleanser' };
  assert.equal(routineSet(PRODUCTS, 'oily', chosen)[0].product.id, 'cosrx-lowph-cleanser');
  const soldOut = PRODUCTS.map((p) => (p.id === chosen.cleanser ? { ...p, soldOut: true } : p));
  const [step] = routineSet(soldOut, 'oily', chosen);
  assert.ok(step.product && !step.picked && step.product.id !== chosen.cleanser);
});

test('contact links stay on the right service', () => {
  assert.equal(cleanContact('telegram', '@sbek_shop'), 'https://t.me/sbek_shop');
  assert.equal(cleanContact('telegram', 't.me/sbek_shop'), 'https://t.me/sbek_shop');
  assert.equal(cleanContact('facebook', 'http://www.facebook.com/sbek'), 'https://www.facebook.com/sbek');
  assert.equal(cleanContact('phone', '+855 12 345 678'), '012345678');
  assert.equal(cleanContact('instagram', ''), '');
  assert.equal(cleanContact('tiktok', '@sbek.shop'), 'https://www.tiktok.com/@sbek.shop');
  for (const bad of ['javascript:alert(1)', 'https://evil.example/t.me', 'https://t.me@evil.example/x', 'https://t.me']) assert.equal(cleanContact('telegram', bad), null, bad);
  assert.equal(cleanContact('email', 'nobody'), null);
});
