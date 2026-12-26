// The three groups at the top of the shop. EDIT THESE LISTS: they are examples, not sales data.
//  · best: put your real best sellers here once you have orders to count.
//  · new: put products here when they arrive, and take them out after a month or two.
//  · clearance: percent off the normal price in products.js. The shop, bag and routine totals all follow it.
export const SHELVES = {
  best: ['boj-relief-sun', 'cosrx-snail-essence', 'anua-heartleaf-toner', 'roundlab-dokdo-cleanser', 'ordinary-hyaluronic', 'skin1004-ampoule'],
  new: ['bare-shimmer-balm', 'phka-lip-oil', 'skin1004-sun-serum', 'anua-niacinamide-txa', 'roundlab-birch-cream', 'cosrx-propolis-toner'],
  clearance: { 'cosrx-snail-gel-cleanser': 20, 'cosrx-aha-bha-toner': 20, 'cosrx-centella-toner': 20, 'cosrx-eye-patch': 20, 'anua-pore-foam': 20, 'anua-cleansing-oil': 20 },
};

export const SHELF_IDS = ['best', 'new', 'clearance'];

/** Adds the shelves a product is on and, for clearance, the lower price and the price before it. */
export function withShelf(product) {
  const percentOff = SHELVES.clearance[product.id] || 0;
  const shelves = SHELF_IDS.filter((s) => (s === 'clearance' ? percentOff > 0 : SHELVES[s].includes(product.id)));
  if (!percentOff) return { ...product, shelves };
  return { ...product, shelves, percentOff, wasPrice: product.price, price: Math.round(product.price * (100 - percentOff)) / 100 };
}
