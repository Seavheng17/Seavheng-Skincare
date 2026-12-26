import { useId, useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useShop } from '../../contexts/ShopContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { cleanCode, couponProblem } from '../../utils/store.js';

/** Coupon box for the bag and checkout. Hidden until the shop has a coupon in use. */
export default function CouponField({ subtotal }) {
  const id = useId();
  const { t, money } = usePrefs();
  const { coupon: applied, setCoupon } = useShop();
  const { coupons } = useStore();
  const [text, setText] = useState('');
  const [tried, setTried] = useState('');
  if (!coupons.some((c) => c.active) && !applied) return null;

  const code = applied || tried;
  const found = coupons.find((c) => c.code === code);
  const problem = code && couponProblem(found, subtotal);
  const message = problem === 'min' ? t('cart.couponMin', { a: money(found.min) }) : problem ? t('cart.couponUnknown') : '';

  const apply = (event) => {
    event.preventDefault();
    const next = cleanCode(text);
    setTried(next);
    if (next && !couponProblem(coupons.find((c) => c.code === next), subtotal)) {
      setCoupon(next);
      setText('');
    }
  };

  return (
    <div className="mt-4 text-sm">
      {applied ? (
        <p className="flex flex-wrap items-center justify-between gap-x-3">
          <span className="font-semibold wrap-anywhere">{problem ? applied : t('cart.couponOn', { code: applied })}</span>
          <button type="button" className="min-h-10 text-xs font-bold underline underline-offset-4" onClick={() => { setCoupon(''); setTried(''); }}>{t('common.remove')}</button>
        </p>
      ) : (
        <form noValidate onSubmit={apply}>
          <label htmlFor={id} className="field-label">{t('cart.coupon')}</label>
          <div className="flex gap-2">
            <input id={id} className="field min-w-0" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={24} value={text} aria-invalid={Boolean(message)} aria-describedby={message ? `${id}-e` : undefined} onChange={(e) => { setText(e.target.value); setTried(''); }} />
            <button type="submit" className="btn btn-secondary px-4!">{t('cart.apply')}</button>
          </div>
        </form>
      )}
      {message && <p id={`${id}-e`} role="alert" className="mt-1 text-xs font-semibold text-error">{message}</p>}
    </div>
  );
}
