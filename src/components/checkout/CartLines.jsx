import { Link } from 'react-router-dom';
import ProductArt from '../products/ProductArt.jsx';
import { QuantityStepper } from '../common/Controls.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useShop } from '../../contexts/ShopContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { BRANDS } from '../../data/taxonomy.js';
import { cartLines, cartTotals } from '../../utils/cart.js';
import { lineProblem } from '../../utils/store.js';
import { sizeLabel } from '../../utils/catalog.js';

export function useCartSummary(deliveryFee = 0) {
  const { items, coupon: code } = useShop();
  const { coupons } = useStore();
  const { byId } = useCatalog();
  const lines = cartLines(items, byId);
  const coupon = coupons.find((c) => c.code === code);
  /** `blocked`: something in the bag is sold out, or there are fewer left than asked for. */
  return { lines, totals: cartTotals(lines, deliveryFee, coupon), blocked: lines.some(lineProblem) };
}

function LineProblem({ product, qty }) {
  const { t } = usePrefs();
  const problem = lineProblem({ product, qty });
  if (!problem) return null;
  return <p className="mt-1 text-xs font-bold text-error">{problem === 'soldOut' ? t('cart.soldOutLine') : t('cart.fewLine', { n: product.stock })}</p>;
}

/** Shown under the subtotal only when a coupon takes something off. */
export function DiscountRow({ totals, className = '' }) {
  const { t, money } = usePrefs();
  const { coupon } = useShop();
  if (!totals.discount) return null;
  return <div className={`flex justify-between gap-4 ${className}`}><dt>{t('cart.discount', { code: coupon })}</dt><dd className="font-semibold text-clay tabular-nums">−{money(totals.discount)}</dd></div>;
}

/** The way to checkout, or what has to be fixed first. */
export function CheckoutLink({ blocked, onClick, className = '' }) {
  const { t } = usePrefs();
  if (!blocked) return <Link to="/checkout" onClick={onClick} className={`btn btn-primary w-full ${className}`}>{t('cart.checkout')}</Link>;
  return (
    <div className={className}>
      <p role="status" className="mb-2 text-sm font-semibold text-error">{t('cart.blocked')}</p>
      <button type="button" className="btn btn-primary w-full" disabled>{t('cart.checkout')}</button>
    </div>
  );
}

/** `linked={false}` keeps checkout on the page so typed details are not lost. */
export default function CartLines({ lines, onNavigate, linked = true }) {
  const { t, L, money } = usePrefs();
  const { setQty, remove } = useShop();
  return (
    <ul>
      {lines.map(({ id, qty, product, lineTotal }) => (
        <li key={id} className="flex gap-4 border-b border-line py-4">
          {linked ? (
            <Link to={`/product/${id}`} onClick={onNavigate} className="w-20 shrink-0 self-start overflow-hidden rounded-xs sm:w-24" tabIndex={-1} aria-hidden="true">
              <ProductArt product={product} />
            </Link>
          ) : (
            <span className="w-20 shrink-0 self-start overflow-hidden rounded-xs sm:w-24" aria-hidden="true"><ProductArt product={product} /></span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-stone">{[BRANDS[product.brand].name, sizeLabel(product, t)].filter(Boolean).join(' · ')}</p>
                {linked ? (
                  <Link to={`/product/${id}`} onClick={onNavigate} className="-my-2 block py-2 text-sm leading-snug font-semibold hover:underline">{L(product.name)}</Link>
                ) : (
                  <p className="text-sm leading-snug font-semibold">{L(product.name)}</p>
                )}
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums">{money(lineTotal)}</p>
            </div>
            <LineProblem product={product} qty={qty} />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <QuantityStepper value={qty} onChange={(n) => setQty(id, n)} label={`${t('common.quantity')}: ${L(product.name)}`} />
              <button type="button" onClick={() => remove(id)} className="min-h-11 text-xs font-semibold text-stone underline underline-offset-4 hover:text-ink" aria-label={`${t('common.remove')}: ${L(product.name)}`}>
                {t('common.remove')}
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
