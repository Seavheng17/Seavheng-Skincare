import { useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { cleanCode, isValidCode } from '../../utils/store.js';
import { Card, ConfirmButton, Empty, Input, numberIn } from './ui.jsx';

const EMPTY = { code: '', type: 'percent', value: '', min: '' };
const LIMITS = { percent: { min: 1, max: 90 }, fixed: { min: 0.5, max: 500 } };

export default function Coupons() {
  const { t, money } = usePrefs();
  const { coupons, addCoupon, toggleCoupon, removeCoupon } = useStore();
  const { notify } = useUI();
  const [draft, setDraft] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const bind = (key) => ({
    value: draft[key],
    error: errors[key],
    onChange: (e) => {
      setDraft((d) => ({ ...d, [key]: e.target.value }));
      setErrors((old) => ({ ...old, [key]: undefined, ...(key === 'type' && { value: undefined }) }));
    },
  });

  const create = (event) => {
    event.preventDefault();
    const code = cleanCode(draft.code);
    const value = numberIn(draft.value, LIMITS[draft.type]);
    const min = numberIn(draft.min, { min: 0, max: 10000 });
    const found = {};
    if (!isValidCode(code)) found.code = t('dashboard.coupons.errors.code');
    else if (coupons.some((c) => c.code === code)) found.code = t('dashboard.coupons.errors.exists');
    if (!value) found.value = t(`dashboard.coupons.errors.${draft.type}`);
    if (min === undefined) found.min = t('dashboard.coupons.errors.min');
    setErrors(found);
    if (Object.keys(found).length) return;
    addCoupon({ code, type: draft.type, value, min: min || 0 });
    setDraft(EMPTY);
    notify(t('dashboard.saved'));
  };

  return (
    <>
      <Card>
        {coupons.length ? (
          <ul className="divide-y divide-line">
            {coupons.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <p className="min-w-0">
                  <strong className="block wrap-anywhere">{c.code}</strong>
                  <span className="text-sm">−{c.type === 'percent' ? `${c.value}%` : money(c.value)}{c.min > 0 && ` · ${t('dashboard.coupons.from', { a: money(c.min) })}`}</span>
                </p>
                <div className="flex gap-2">
                  <button type="button" className="chip" aria-pressed={c.active} aria-label={`${c.code}: ${t(c.active ? 'dashboard.coupons.on' : 'dashboard.coupons.off')}`} onClick={() => toggleCoupon(c.code) && notify(t('dashboard.saved'))}>{t(c.active ? 'dashboard.coupons.on' : 'dashboard.coupons.off')}</button>
                  <ConfirmButton label={`${t('dashboard.remove')}: ${c.code}`} onConfirm={() => removeCoupon(c.code) && notify(t('dashboard.saved'))}>{t('dashboard.remove')}</ConfirmButton>
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty />}
      </Card>
      <Card title={t('dashboard.coupons.add')}>
        <form noValidate onSubmit={create} className="grid items-start gap-3 lg:grid-cols-2">
          <Input label={t('dashboard.coupons.code')} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={24} {...bind('code')} />
          <Input as="select" label={t('dashboard.coupons.type')} {...bind('type')}>
            <option value="percent">{t('dashboard.coupons.percent')}</option>
            <option value="fixed">{t('dashboard.coupons.fixed')}</option>
          </Input>
          <Input inputMode="decimal" autoComplete="off" label={`${t('dashboard.coupons.value')} (${draft.type === 'percent' ? '%' : 'USD'})`} {...bind('value')} />
          <Input inputMode="decimal" autoComplete="off" label={t('dashboard.coupons.min')} {...bind('min')} />
          <button type="submit" className="btn btn-primary lg:col-span-2">{t('dashboard.coupons.add')}</button>
        </form>
      </Card>
    </>
  );
}
