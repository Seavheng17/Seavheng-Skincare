/** The shop rules behind the dashboard: stock, expiry, orders, coupons, sales and contact links. No React here. */
import { daysBefore, daysBetween, localDay } from './day.js';
import { rankProducts } from './recommend.js';
import { isValidPhone, normalisePhone } from './validate.js';

export const LOW_STOCK = 5;
export const EXPIRING_DAYS = 90;

/* ── Products ─────────────────────────────────────────────── */

/**
 * Lays the dashboard's changes over a catalogue product.
 * change = { stock, expiry, price, percentOff, groups, hidden, details }; anything missing keeps the catalogue value.
 * `details` holds what the editor can rewrite: name, brand, category, photo, texts, skin types and so on.
 * A product with no stock number has not been counted, and stays on sale.
 */
export function applyChange(product, change = {}, today = localDay()) {
  const { wasPrice, percentOff: listedPercent = 0, ...rest } = product;
  const fullPrice = change.price ?? wasPrice ?? product.price;
  const percentOff = change.percentOff ?? listedPercent;
  const groups = change.groups ?? product.shelves.filter((s) => s !== 'clearance');
  const stock = change.stock ?? null;
  const expiry = change.expiry || null;
  const daysLeft = expiry ? daysBetween(today, expiry) : null;
  const expired = daysLeft != null && daysLeft < 0;
  return {
    ...rest,
    ...change.details,
    price: Math.round(fullPrice * (100 - percentOff)) / 100,
    ...(percentOff > 0 && { percentOff, wasPrice: fullPrice }),
    // A price typed in the dashboard is no longer the one from the brand's website.
    ...(change.price != null && { brandPrice: false }),
    shelves: percentOff > 0 ? [...groups, 'clearance'] : groups,
    stock,
    expiry,
    daysLeft,
    expired,
    expiring: daysLeft != null && !expired && stock !== 0 && daysLeft <= EXPIRING_DAYS,
    low: !expired && stock != null && stock > 0 && stock <= LOW_STOCK,
    soldOut: stock === 0 || expired,
    hidden: Boolean(change.hidden),
  };
}

/** The two dashboard alerts. Low includes sold out; expiring includes expired. */
export const isLow = (p) => !p.hidden && p.stock != null && p.stock <= LOW_STOCK;
export const isExpiring = (p) => !p.hidden && (p.expired || p.expiring);

/** Merges an edit into the saved changes, dropping values that match the catalogue again. */
export function mergeChange(product, saved = {}, patch) {
  const next = { ...saved, ...patch };
  if (next.price === (product.wasPrice ?? product.price)) delete next.price;
  if (next.percentOff === (product.percentOff || 0)) delete next.percentOff;
  const groups = product.shelves.filter((s) => s !== 'clearance');
  if (next.groups && next.groups.length === groups.length && groups.every((g) => next.groups.includes(g))) delete next.groups;
  if (!next.hidden) delete next.hidden;
  if (next.stock == null) delete next.stock;
  if (!next.expiry) delete next.expiry;
  const details = Object.entries({ ...saved.details, ...patch.details }).filter(([k, v]) => JSON.stringify(v ?? null) !== JSON.stringify(product[k] ?? null));
  if (details.length) next.details = Object.fromEntries(details);
  else delete next.details;
  return next;
}

/** Takes an order's items out of counted stock (direction -1) or puts them back (+1). */
export function moveStock(changes, lines, direction) {
  const next = { ...changes };
  for (const { id, qty } of lines) {
    if (next[id]?.stock != null) next[id] = { ...next[id], stock: Math.max(0, next[id].stock + direction * qty) };
  }
  return next;
}

/** Why a bag line cannot be ordered: 'soldOut', 'few' or null. */
export function lineProblem({ product, qty }) {
  if (product.soldOut) return 'soldOut';
  return product.stock != null && qty > product.stock ? 'few' : null;
}

/* ── Orders ───────────────────────────────────────────────── */

export const STAGES = ['new', 'confirmed', 'preparing', 'completed'];
export const ALL_STAGES = [...STAGES, 'cancelled'];
export const nextStage = (stage) => STAGES[STAGES.indexOf(stage) + 1] && stage !== 'cancelled' ? STAGES[STAGES.indexOf(stage) + 1] : null;
export const isOpen = (order) => !['completed', 'cancelled'].includes(order.stage);
export const orderDay = (order) => localDay(new Date(order.createdAt));

/** What the goods came to after any coupon, without delivery. */
export const goodsValue = (order) => Math.round((order.totals.subtotal - (order.totals.discount || 0)) * 100) / 100;

/** An order counts as a sale once it is confirmed, until it is cancelled. */
export const isSale = (order) => ['confirmed', 'preparing', 'completed'].includes(order.stage);

/** Dashboard figures, after coupons and without delivery. Nothing is estimated or filled in. */
export function salesSummary(orders, today = localDay()) {
  const sales = orders.filter(isSale);
  const round = (n) => Math.round(n * 100) / 100;
  const sum = (list) => round(list.reduce((n, o) => n + goodsValue(o), 0));
  const lastDays = (days) => sum(sales.filter((o) => orderDay(o) >= daysBefore(today, days - 1)));
  const total = sum(sales);
  const units = {};
  for (const { id, qty, lineTotal } of sales.flatMap((o) => o.lines)) {
    units[id] ??= { id, qty: 0, amount: 0 };
    units[id].qty += qty;
    units[id].amount = round(units[id].amount + lineTotal);
  }
  return {
    today: lastDays(1),
    week: lastDays(7),
    month: lastDays(30),
    total,
    count: sales.length,
    average: sales.length ? round(total / sales.length) : 0,
    top: Object.values(units).sort((a, b) => b.qty - a.qty).slice(0, 5),
  };
}

/* ── Reviews ──────────────────────────────────────────────── */

/** Only a product in a completed order can be reviewed, and only once. */
export const canReview = (productId, orders, reviews) =>
  orders.some((o) => o.stage === 'completed' && o.lines.some((l) => l.id === productId)) && !reviews.some((r) => r.productId === productId);

/* ── Coupons ──────────────────────────────────────────────── */

export const cleanCode = (code = '') => code.toUpperCase().replace(/\s/g, '');
export const isValidCode = (code) => /^[A-Z0-9]{3,20}$/.test(code);

/** null when the coupon can be used, else 'unknown' or 'min'. */
export function couponProblem(coupon, subtotal) {
  if (!coupon?.active) return 'unknown';
  return subtotal < (coupon.min || 0) ? 'min' : null;
}

export function couponDiscount(coupon, subtotal) {
  if (couponProblem(coupon, subtotal)) return 0;
  const cents = coupon.type === 'percent' ? Math.round(subtotal * coupon.value) : Math.round(coupon.value * 100);
  return Math.min(cents, Math.round(subtotal * 100)) / 100;
}

/* ── Routine sets ─────────────────────────────────────────── */

export const SET_STEPS = ['cleanser', 'serum', 'moisturizer', 'sunscreen'];

/** Four products for a skin type: the manager's choice, or the best match when there is none or it is unavailable. */
export function routineSet(products, skinType, chosen = {}) {
  const onSale = products.filter((p) => !p.soldOut);
  return SET_STEPS.map((category) => {
    const picked = onSale.find((p) => p.id === chosen[category] && p.category === category);
    const product = picked || rankProducts(onSale, category, { skinType, sensitivity: 'some', experience: 'new' })[0] || null;
    return { category, product, picked: Boolean(picked) };
  });
}

/* ── Shop details ─────────────────────────────────────────── */

const HOSTS = {
  telegram: ['t.me', 'telegram.me'],
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com', 'm.me'],
  instagram: ['instagram.com', 'www.instagram.com'],
  tiktok: ['www.tiktok.com', 'tiktok.com', 'vt.tiktok.com'],
};

/**
 * Checks one contact detail. Returns the clean value, '' when empty, or null when it is wrong.
 * Links must be https on that service's own site, so nothing else can be put behind a button.
 */
export function cleanContact(kind, raw = '') {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  if (kind === 'phone') return isValidPhone(value) ? normalisePhone(value) : null;
  if (kind === 'email') return /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value) ? value : null;
  const handle = /^@?([\w.]{3,40})$/.exec(value);
  if (handle && !HOSTS[kind].includes(value.toLowerCase())) return `https://${HOSTS[kind][0]}/${kind === 'tiktok' ? '@' : ''}${handle[1]}`;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value.replace(/^http:/i, 'https:') : `https://${value}`);
    return HOSTS[kind].includes(url.hostname) && url.pathname.length > 1 && !url.username ? url.href : null;
  } catch {
    return null;
  }
}
