/**
 * DEMO ORDERS ONLY. Nothing is sent anywhere and no payment is attempted.
 *
 * A real implementation must, on the server:
 *   1. re-price the cart from the database (never trust client totals),
 *   2. check stock and reserve it,
 *   3. create the order, and for KHQR confirm payment through the provider's
 *      verified callback before marking it paid.
 *
 * The returned record deliberately contains no name, phone or street address,
 * because it is kept in localStorage.
 */
export async function placeDemoOrder({ lines, totals, delivery, payment, coupon }) {
  return {
    ref: `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: 'demo',
    paid: false,
    payment,
    ...(totals.discount > 0 && { coupon }),
    deliveryOption: delivery.method,
    province: delivery.province,
    lines: lines.map((l) => ({ id: l.id, qty: l.qty, lineTotal: l.lineTotal })),
    totals,
  };
}
