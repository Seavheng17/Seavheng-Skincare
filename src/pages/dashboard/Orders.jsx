import { useSearchParams } from 'react-router-dom';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { PROVINCES } from '../../data/locations.js';
import { ALL_STAGES, isOpen, nextStage } from '../../utils/store.js';
import { Badge, Card, Chips, ConfirmButton, Empty, memberName, useDates } from './ui.jsx';

function OrderCard({ order }) {
  const { t, L, money } = usePrefs();
  const { allById } = useCatalog();
  const { setStage, team } = useStore();
  const { notify } = useUI();
  const dates = useDates();
  const next = nextStage(order.stage);
  const province = PROVINCES.find((p) => p.id === order.province);
  const changedBy = team.find((m) => m.id === order.by);
  const move = (stage) => setStage(order.ref, stage) && notify(t('dashboard.orders.moved', { ref: order.ref, stage: t(`dashboard.stages.${stage}`) }));

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-sans text-base font-bold tabular-nums">{order.ref}</h2>
          <p className="text-xs text-stone">{dates.moment(order.createdAt)}</p>
        </div>
        <Badge tone={order.stage}>{t(`dashboard.stages.${order.stage}`)}</Badge>
      </div>
      <p className="mt-2 text-sm">{[province && L(province.label), t('checkout.methods')[order.deliveryOption]].filter(Boolean).join(' · ')}</p>
      <ul className="my-3 space-y-1 border-y border-line py-3 text-sm">
        {order.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-3"><span>{l.qty} × {allById[l.id] ? L(allById[l.id].name) : l.id}</span><span className="tabular-nums">{money(l.lineTotal)}</span></li>
        ))}
        {order.coupon && <li className="flex justify-between gap-3 text-stone"><span>{t('dashboard.orders.coupon', { code: order.coupon })}</span><span className="tabular-nums">−{money(order.totals.discount)}</span></li>}
        <li className="flex justify-between gap-3 text-stone"><span>{t('confirmation.delivery')}</span><span className="tabular-nums">{money(order.totals.delivery)}</span></li>
      </ul>
      <p className="flex justify-between gap-3 font-bold"><span>{t('common.total')} · {t(`checkout.pay.${order.payment}`)[0]}</span><span className="tabular-nums">{money(order.totals.total)}</span></p>
      <p className="mt-1 text-xs text-stone">{t('dashboard.orders.unpaid')}{changedBy && ` · ${t('dashboard.orders.by', { name: memberName(changedBy, t) })}`}</p>
      {order.stage !== 'completed' && (
        <div className="mt-3 flex flex-wrap gap-2">
          {next && <button type="button" className="btn btn-primary btn-sm" onClick={() => move(next)}>{t(`dashboard.orders.next.${next}`)}</button>}
          {isOpen(order) && <ConfirmButton onConfirm={() => move('cancelled')}>{t('dashboard.orders.cancel')}</ConfirmButton>}
          {order.stage === 'cancelled' && <button type="button" className="chip" onClick={() => move('new')}>{t('dashboard.orders.reopen')}</button>}
        </div>
      )}
    </Card>
  );
}

export default function Orders() {
  const { t } = usePrefs();
  const { orders } = useStore();
  const [params, setParams] = useSearchParams();
  const step = ALL_STAGES.includes(params.get('step')) ? params.get('step') : 'all';
  const inStep = (value) => (value === 'all' ? orders : orders.filter((o) => o.stage === value));
  const shown = inStep(step);

  return (
    <>
      <Chips label={t('dashboard.orders.filter')} value={step} onChange={(v) => setParams(v === 'all' ? {} : { step: v }, { replace: true })}
        options={['all', ...ALL_STAGES].map((value) => ({ value, label: t(value === 'all' ? 'dashboard.all' : `dashboard.stages.${value}`), count: inStep(value).length }))} />
      {shown.length ? shown.map((o) => <OrderCard key={o.ref} order={o} />) : <Card><Empty /></Card>}
      <p className="text-xs text-stone">{t('dashboard.orders.privacy')}</p>
    </>
  );
}
