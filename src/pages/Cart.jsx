import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import CartLines, { CheckoutLink, DiscountRow, useCartSummary } from '../components/checkout/CartLines.jsx';
import CouponField from '../components/checkout/CouponField.jsx';
import { CurrencySwitch, RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { DELIVERY_OPTIONS } from '../data/config.js';

export default function Cart() {
  const { t, money } = usePrefs();
  const { lines, totals, blocked } = useCartSummary();
  useDocumentTitle(t('cart.title'));

  if (!lines.length) {
    return (
      <EmptyState icon={ShoppingBag} title={t('cart.emptyTitle')} body={t('cart.emptyBody')}>
        <Link to="/shop" className="btn btn-primary">{t('cart.browse')}</Link>
      </EmptyState>
    );
  }

  return (
    <div className="container-page pt-6 lg:pt-10">
      <h1 className="display-xl">{t('cart.title')}</h1>
      <p className="mt-1 text-sm text-stone">{totals.count === 1 ? t('cart.itemOne') : t('cart.itemMany', { n: totals.count })}</p>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="border-t border-forest lg:col-span-7">
          <CartLines lines={lines} />
          <Link to="/shop" className="link-line mt-3">{t('cart.keepShopping')}</Link>
        </div>
        <aside aria-label={t('cart.summary')} className="lg:col-span-4 lg:col-start-9">
          <div className="rounded-sm bg-olive p-6 lg:sticky lg:top-24">
            <h2 className="display-md">{t('cart.summary')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt>{t('cart.subtotal')}</dt><dd className="font-bold tabular-nums">{money(totals.subtotal)}</dd></div>
              <DiscountRow totals={totals} />
              <div className="flex justify-between gap-4"><dt>{t('cart.delivery')}</dt><dd className="text-right text-stone">{t('cart.deliveryLater')}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-stone">{t('cart.deliveryNote', { a: money(DELIVERY_OPTIONS.phnomPenh[0].fee), b: money(DELIVERY_OPTIONS.province[0].fee) })}</p>
            <CouponField subtotal={totals.subtotal} />
            <CheckoutLink blocked={blocked} className="mt-5" />
            <div className="mt-4"><CurrencySwitch /></div>
            <RateNote className="mt-2" />
          </div>
        </aside>
      </div>
    </div>
  );
}
