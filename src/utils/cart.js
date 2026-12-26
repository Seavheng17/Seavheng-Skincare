import { couponDiscount } from './store.js';

export const MAX_QTY = 10;

const clamp = (n) => Math.min(MAX_QTY, Math.max(1, Math.round(n)));

export function addItem(items, id, qty = 1) {
  const found = items.find((i) => i.id === id);
  if (!found) return [...items, { id, qty: clamp(qty) }];
  return items.map((i) => (i.id === id ? { id, qty: clamp(i.qty + qty) } : i));
}

export const setQty = (items, id, qty) => items.map((i) => (i.id === id ? { id, qty: clamp(qty) } : i));

export const removeItem = (items, id) => items.filter((i) => i.id !== id);

/** Join cart entries to catalogue data, working in integer cents to avoid float drift. */
export function cartLines(items, byId) {
  return items
    .filter((i) => byId[i.id])
    .map((i) => ({ ...i, product: byId[i.id], lineTotal: (Math.round(byId[i.id].price * 100) * i.qty) / 100 }));
}

export function cartTotals(lines, deliveryFee = 0, coupon = null) {
  const subtotalCents = lines.reduce((sum, l) => sum + Math.round(l.lineTotal * 100), 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const discount = couponDiscount(coupon, subtotalCents / 100);
  return {
    count,
    subtotal: subtotalCents / 100,
    discount,
    delivery: deliveryFee,
    total: (subtotalCents - Math.round(discount * 100) + Math.round(deliveryFee * 100)) / 100,
  };
}
