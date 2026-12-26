import { useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import Stars from '../../components/products/Stars.jsx';
import { Card, Chips, ConfirmButton, Empty, useDates } from './ui.jsx';

export default function Reviews() {
  const { t, L } = usePrefs();
  const { allById } = useCatalog();
  const { reviews, setReviewStatus } = useStore();
  const { notify } = useUI();
  const dates = useDates();
  const [status, setStatus] = useState(() => (reviews.length && !reviews.some((r) => r.status === 'pending') ? 'approved' : 'pending'));
  const shown = reviews.filter((r) => r.status === status);
  const change = (id, next) => setReviewStatus(id, next) && notify(t('dashboard.saved'));

  return (
    <>
      <Chips label={t('dashboard.sections.reviews')} value={status} onChange={setStatus}
        options={['pending', 'approved', 'hidden'].map((value) => ({ value, label: t(`dashboard.reviews.status.${value}`), count: reviews.filter((r) => r.status === value).length }))} />
      {!shown.length && <Card><Empty>{!reviews.length && t('dashboard.reviews.none')}</Empty></Card>}
      {shown.map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <p className="text-sm font-semibold">{allById[r.productId] ? L(allById[r.productId].name) : r.productId}</p>
            <p className="text-xs text-stone">{dates.moment(r.createdAt)}</p>
          </div>
          <div className="mt-1"><Stars value={r.rating} /></div>
          <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line">{r.text}</p>
          <div className="mt-3 flex justify-end gap-2">
            {status !== 'hidden' && <ConfirmButton onConfirm={() => change(r.id, 'hidden')}>{t('dashboard.remove')}</ConfirmButton>}
            {status !== 'approved' && <button type="button" className="btn btn-primary btn-sm" onClick={() => change(r.id, 'approved')}>{t('dashboard.reviews.approve')}</button>}
          </div>
        </Card>
      ))}
    </>
  );
}
