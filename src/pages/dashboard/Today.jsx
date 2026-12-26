import { Link } from 'react-router-dom';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { isExpiring, isLow, salesSummary } from '../../utils/store.js';
import { Badge, Card, Empty, memberName, useDates } from './ui.jsx';

export default function Today() {
  const { t, L, money } = usePrefs();
  const { all } = useCatalog();
  const { orders, reviews, member, allowed } = useStore();
  const dates = useDates();
  const fresh = orders.filter((o) => o.stage === 'new');
  const underway = orders.filter((o) => ['confirmed', 'preparing'].includes(o.stage));
  const waiting = [...fresh, ...underway];
  const low = all.filter(isLow).sort((a, b) => a.stock - b.stock);
  const expiring = all.filter(isExpiring).sort((a, b) => a.daysLeft - b.daysLeft);

  const tiles = [
    ['new', fresh.length, 'orders?step=new'],
    ['prepare', underway.length, 'orders'],
    ['reviews', reviews.filter((r) => r.status === 'pending').length, 'reviews'],
    ['low', low.length, 'products?show=low'],
    ['expiring', expiring.length, 'products?show=expiring'],
    ...(allowed('sales') ? [['sales', money(salesSummary(orders).today), 'sales']] : []),
  ];

  return (
    <>
      <p>{t('dashboard.today.hello', { name: memberName(member, t) })}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {tiles.map(([key, value, to]) => (
          <Link key={key} to={`/dashboard/${to}`} className="rounded-3xl border border-transparent bg-paper p-4 shadow-[0_6px_24px_rgb(23_39_31/0.07)] transition-colors hover:border-champagne">
            <span className="block font-display text-2xl leading-snug text-forest lining-nums sm:text-3xl">{value}</span>
            <span className="block text-sm">{t(`dashboard.today.${key}`)}</span>
          </Link>
        ))}
      </div>
      <Card title={t('dashboard.today.waiting')} action={<Link to="/dashboard/orders" className="inline-flex min-h-10 items-center text-sm font-semibold text-forest underline underline-offset-4">{t('dashboard.today.all')}</Link>}>
        {waiting.length ? (
          <ul className="divide-y divide-line">
            {waiting.slice(0, 5).map((o) => (
              <li key={o.ref} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span><strong className="tabular-nums">{o.ref}</strong> <span className="text-stone">· {dates.moment(o.createdAt)}</span></span>
                <span className="flex items-center gap-2"><Badge tone={o.stage}>{t(`dashboard.stages.${o.stage}`)}</Badge><strong className="tabular-nums">{money(o.totals.total)}</strong></span>
              </li>
            ))}
          </ul>
        ) : <Empty />}
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {[['low', low, (p) => p.stock], ['expiring', expiring, (p) => dates.day(p.expiry)]].map(([key, list, detail]) => (
          <Card key={key} title={t(`dashboard.today.${key}`)}>
            {list.length ? (
              <ul className="space-y-1.5 text-sm">
                {list.slice(0, 6).map((p) => <li key={p.id} className="flex justify-between gap-3"><span className="min-w-0">{L(p.name)}</span><strong className={`shrink-0 tabular-nums ${p.soldOut ? 'text-error' : ''}`}>{detail(p)}</strong></li>)}
              </ul>
            ) : <Empty />}
          </Card>
        ))}
      </div>
    </>
  );
}
