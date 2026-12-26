import { Link } from 'react-router-dom';
import { ClipboardCheck, ReceiptText } from 'lucide-react';
import { RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useStore } from '../contexts/StoreContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate } from '../utils/day.js';
import { PROVINCES } from '../data/locations.js';

export default function Confirmation() {
  const { t, L, money, lang } = usePrefs();
  const { allById: byId } = useCatalog();
  const { orders } = useStore();
  const { lastOrder: order } = useShop();
  useDocumentTitle(t(order ? 'confirmation.title' : 'confirmation.noneTitle'));

  if (!order) {
    return (
      <EmptyState icon={ReceiptText} title={t('confirmation.noneTitle')} body={t('confirmation.noneBody')}>
        <Link to="/shop" className="btn btn-primary">{t('confirmation.again')}</Link>
      </EmptyState>
    );
  }

  const stage = orders.find((o) => o.ref === order.ref)?.stage;
  const province = PROVINCES.find((p) => p.id === order.province);
  const date = formatDate(new Date(order.createdAt), lang, { year: true, long: true });

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pt-12">
      <ClipboardCheck size={36} strokeWidth={1.2} className="text-clay" aria-hidden="true" />
      <h1 className="display-xl mt-4">{t('confirmation.title')}</h1>
      <p className="mt-4 rounded-xs border border-clay/40 bg-sand p-4 text-sm font-semibold">{t('confirmation.body')}</p>

      <dl className="mt-8 border-t border-forest">
        {[
          [t('confirmation.ref'), `${order.ref} · ${date}`],
          [t('confirmation.payment'), t(`checkout.pay.${order.payment}`)[0]],
          [t('confirmation.status'), t(`confirmation.statusValue.${order.payment}`)],
          stage && [t('confirmation.progress'), t(`dashboard.stages.${stage}`)],
          [t('confirmation.delivery'), [t('checkout.methods')[order.deliveryOption], province && L(province.label)].filter(Boolean).join(' · ')],
        ].filter(Boolean).map(([term, value]) => (
          <div key={term} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line py-3 text-sm">
            <dt className="text-stone">{term}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="display-md mt-8">{t('confirmation.summary')}</h2>
      <ul className="mt-2">
        {order.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
            <span>{byId[l.id] ? L(byId[l.id].name) : l.id} <span className="text-stone">× {l.qty}</span></span>
            <span className="tabular-nums">{money(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between"><dt>{t('cart.subtotal')}</dt><dd className="tabular-nums">{money(order.totals.subtotal)}</dd></div>
        {order.coupon && <div className="flex justify-between"><dt>{t('cart.discount', { code: order.coupon })}</dt><dd className="tabular-nums">−{money(order.totals.discount)}</dd></div>}
        <div className="flex justify-between"><dt>{t('cart.delivery')}</dt><dd className="tabular-nums">{money(order.totals.delivery)}</dd></div>
        <div className="flex justify-between border-t border-forest pt-3 text-xl font-bold"><dt>{t('common.total')}</dt><dd className="tabular-nums">{money(order.totals.total)}</dd></div>
      </dl>
      <RateNote className="mt-2" />

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/shop" className="btn btn-primary">{t('confirmation.again')}</Link>
        <Link to="/my-routine" className="btn btn-secondary">{t('confirmation.ritual')}</Link>
      </div>
    </div>
  );
}
