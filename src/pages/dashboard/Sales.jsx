import { RateNote } from '../../components/common/Controls.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { salesSummary } from '../../utils/store.js';
import { Card, Empty } from './ui.jsx';

export default function Sales() {
  const { t, L, money } = usePrefs();
  const { allById } = useCatalog();
  const { orders } = useStore();
  const sales = salesSummary(orders);

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {['today', 'week', 'month', 'total', 'count', 'average'].map((key) => (
          <Card key={key} className="flex flex-col-reverse justify-end">
            <dt className="text-sm">{t(`dashboard.sales.${key}`)}</dt>
            <dd className="font-display text-2xl leading-snug text-forest lining-nums wrap-anywhere sm:text-3xl">{key === 'count' ? sales.count : money(sales[key])}</dd>
          </Card>
        ))}
      </dl>
      <Card title={t('dashboard.sales.top')}>
        {sales.top.length ? (
          <ol className="divide-y divide-line text-sm">
            {sales.top.map(({ id, qty, amount }) => (
              <li key={id} className="flex justify-between gap-3 py-2.5">
                <span className="min-w-0">{allById[id] ? L(allById[id].name) : id}</span>
                <span className="shrink-0 font-semibold tabular-nums">{t('dashboard.sales.sold', { n: qty })} · {money(amount)}</span>
              </li>
            ))}
          </ol>
        ) : <Empty />}
      </Card>
      <p className="text-xs text-stone">{t('dashboard.sales.note')}</p>
      <RateNote />
    </>
  );
}
