import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag } from 'lucide-react';
import CartLines, { DiscountRow, useCartSummary } from '../components/checkout/CartLines.jsx';
import CouponField from '../components/checkout/CouponField.jsx';
import { DeliveryForm, PaymentForm } from '../components/checkout/Forms.jsx';
import ProductArt from '../components/products/ProductArt.jsx';
import { CurrencySwitch, RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useStore } from '../contexts/StoreContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { DELIVERY_OPTIONS } from '../data/config.js';
import { PHNOM_PENH_DISTRICTS, PHNOM_PENH_ID, PROVINCES } from '../data/locations.js';
import { placeDemoOrder } from '../services/orderService.js';
import { normalisePhone, validateDelivery } from '../utils/validate.js';

// Held in memory only: personal details are never written to storage.
const EMPTY = { name: '', phone: '', province: '', district: '', commune: '', address: '', landmark: '', method: 'pp-standard' };

export default function Checkout() {
  const { t, L, money } = usePrefs();
  const { emptyCart, setLastOrder, coupon, setCoupon } = useShop();
  const { shop, recordOrder } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [values, setValues] = useState(EMPTY);
  const [chosenPayment, setPayment] = useState('');
  // The shop can switch a payment choice off while someone is checking out.
  const payment = shop.payments.includes(chosenPayment) ? chosenPayment : '';
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const heading = useRef(null);
  const mounted = useRef(false);
  const placing = useRef(false); // a double tap must not record two orders
  useDocumentTitle(t('checkout.title'));

  const zone = values.province === PHNOM_PENH_ID || !values.province ? 'phnomPenh' : 'province';
  const options = DELIVERY_OPTIONS[zone];
  const option = options.find((o) => o.id === values.method) || options[0];
  const { lines, totals, blocked } = useCartSummary(values.province ? option.fee : 0);

  // The step lives in the URL so the browser's back button works, but never skips ahead of valid data.
  const requested = Number(params.get('step')) || 1;
  const reachable = Object.keys(validateDelivery(values)).length ? 1 : payment ? 3 : 2;
  const step = Math.min(Math.max(requested, 1), reachable);
  const goTo = (n) => {
    setErrors({});
    setParams(n === 1 ? {} : { step: String(n) }, { preventScrollReset: true });
  };

  // After a refresh the typed details are gone, so correct the address too. Left as it was,
  // the page would jump ahead by itself while the last field is being typed.
  useEffect(() => {
    if (requested !== step) setParams(step === 1 ? {} : { step: String(step) }, { replace: true, preventScrollReset: true });
  }, [requested, step]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  if (!lines.length && status !== 'placed') {
    return (
      <EmptyState icon={ShoppingBag} title={t('checkout.emptyTitle')} body={t('checkout.emptyBody')}>
        <Link to="/shop" className="btn btn-primary">{t('cart.browse')}</Link>
      </EmptyState>
    );
  }

  if (blocked && status !== 'placed') {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 pt-8">
        <h1 className="display-lg">{t('checkout.title')}</h1>
        <p role="alert" className="mt-3 font-semibold text-error">{t('cart.blocked')}</p>
        <div className="mt-4 border-t border-forest"><CartLines lines={lines} linked={false} /></div>
      </div>
    );
  }

  const change = (key, value) => {
    setValues((v) => {
      const next = { ...v, [key]: value };
      if (key === 'province') {
        next.district = '';
        next.method = value === PHNOM_PENH_ID ? 'pp-standard' : 'pv-standard';
      }
      return next;
    });
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const focusFirstError = (found) => {
    const first = Object.keys(found)[0];
    requestAnimationFrame(() => document.getElementById(first === 'payment' ? `payment-${shop.payments[0]}` : first)?.focus());
  };

  const submit = async (event) => {
    event.preventDefault();
    if (step === 1) {
      const found = validateDelivery(values);
      setErrors(found);
      if (Object.keys(found).length) return focusFirstError(found);
      return goTo(2);
    }
    if (step === 2) {
      if (!payment) {
        setErrors({ payment: 'choose' });
        return focusFirstError({ payment: 1 });
      }
      return goTo(3);
    }
    if (!agree) {
      setErrors({ agree: 'agree' });
      return focusFirstError({ agree: 1 });
    }
    if (placing.current) return;
    placing.current = true;
    setStatus('placing');
    try {
      const order = await placeDemoOrder({ lines, totals, delivery: values, payment, coupon });
      setStatus('placed');
      setLastOrder(order);
      recordOrder(order);
      setCoupon('');
      emptyCart();
      navigate('/order-confirmation', { replace: true });
    } catch {
      placing.current = false;
      setStatus('failed');
    }
  };

  const steps = t('checkout.steps');
  const province = PROVINCES.find((p) => p.id === values.province);
  const district = values.province === PHNOM_PENH_ID ? L(PHNOM_PENH_DISTRICTS.find((d) => d.id === values.district)?.label) : values.district;
  const title = [t('checkout.deliveryTitle'), t('checkout.paymentTitle'), t('checkout.reviewTitle')][step - 1];
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <div className="container-page pt-6 lg:pt-10">
      <p className="rounded-xs border border-clay/40 bg-sand px-4 py-2.5 text-sm font-semibold">{t('checkout.demo')}</p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display-lg">{t('checkout.title')}</h1>
          <p className="text-sm text-stone">{t('checkout.guest')}</p>
        </div>
        <CurrencySwitch />
      </div>

      <ol aria-label={t('checkout.stepLabel')} className="mt-6 grid grid-cols-3 gap-2">
        {steps.map((label, i) => {
          const n = i + 1;
          return (
            <li key={label} aria-current={n === step ? 'step' : undefined} className={`border-t-2 pt-2 text-xs font-bold sm:text-sm ${n <= step ? 'border-forest text-forest' : 'border-line text-stone'}`}>
              <button type="button" className="flex min-h-10 items-center gap-1.5 text-left disabled:cursor-default!" disabled={n >= step} onClick={() => goTo(n)}>
                {n < step ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true">{n}.</span>}
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <form noValidate onSubmit={submit} className="lg:col-span-7">
          <h2 ref={heading} tabIndex={-1} className="display-md mb-5 outline-none">{title}</h2>
          {hasErrors && <p role="alert" className="mb-4 text-sm font-semibold text-error">{t('checkout.errors.summary')}</p>}

          {step === 1 && <DeliveryForm values={values} errors={errors} onChange={change} options={options} />}

          {step === 2 && <PaymentForm value={payment} error={errors.payment} onChange={(v) => { setPayment(v); setErrors({}); }} />}

          {step === 3 && (
            <div>
              <section className="border-t border-line py-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-sans text-sm font-bold">{t('checkout.deliverTo')}</h3>
                  <button type="button" className="min-h-10 text-xs font-bold underline underline-offset-4" onClick={() => goTo(1)} aria-label={t('checkout.editDelivery')}>{t('checkout.edit')}</button>
                </div>
                <p className="text-sm">{values.name} · {normalisePhone(values.phone)}</p>
                <p className="text-sm text-stone">{[values.address, values.commune, district, province && L(province.label)].filter(Boolean).join(', ')}</p>
                {values.landmark && <p className="text-sm text-stone">{t('checkout.landmark')}: {values.landmark}</p>}
                <p className="mt-1 text-sm">{t('checkout.methods')[option.id]} · {L(option.days)}</p>
              </section>
              <section className="border-t border-line py-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-sans text-sm font-bold">{t('checkout.payWith')}</h3>
                  <button type="button" className="min-h-10 text-xs font-bold underline underline-offset-4" onClick={() => goTo(2)} aria-label={t('checkout.editPayment')}>{t('checkout.edit')}</button>
                </div>
                <p className="text-sm">{t(`checkout.pay.${payment}`)[0]}</p>
              </section>
              <section className="border-t border-line">
                <h3 className="pt-4 font-sans text-sm font-bold">{t('checkout.items')}</h3>
                <CartLines lines={lines} linked={false} />
              </section>
              <dl className="space-y-2 py-4">
                <div className="flex justify-between text-sm"><dt>{t('cart.subtotal')}</dt><dd className="tabular-nums">{money(totals.subtotal)}</dd></div>
                <DiscountRow totals={totals} className="text-sm" />
                <div className="flex justify-between text-sm"><dt>{t('cart.delivery')}</dt><dd className="tabular-nums">{money(totals.delivery)}</dd></div>
                <div className="flex justify-between border-t border-forest pt-3 text-xl font-bold"><dt>{t('common.total')}</dt><dd className="tabular-nums">{money(totals.total)}</dd></div>
              </dl>
              <label className="flex gap-3 text-sm">
                <input type="checkbox" id="agree" className="mt-1 size-4 shrink-0 accent-forest" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors({}); }} aria-invalid={Boolean(errors.agree)} aria-describedby={errors.agree ? 'agree-error' : undefined} />
                {t('checkout.agree')}
              </label>
              {errors.agree && <p id="agree-error" className="mt-1 text-xs font-semibold text-error">{t('checkout.errors.agree')}</p>}
              {status === 'failed' && <p role="alert" className="mt-3 text-sm font-semibold text-error">{t('checkout.failed')}</p>}
            </div>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 1 ? (
              <button type="button" className="btn btn-secondary" onClick={() => goTo(step - 1)}><ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}</button>
            ) : (
              <Link to="/cart" className="btn btn-secondary"><ArrowLeft size={16} aria-hidden="true" /> {t('cart.viewBag')}</Link>
            )}
            <button type="submit" className="btn btn-primary" disabled={status === 'placing'}>
              {step === 1 ? t('checkout.toPayment') : step === 2 ? t('checkout.toReview') : status === 'placing' ? t('checkout.placing') : t('checkout.place')}
            </button>
          </div>
        </form>

        <aside aria-label={t('cart.summary')} className="order-first lg:order-none lg:col-span-4 lg:col-start-9">
          <details className="rounded-sm bg-olive p-4 lg:hidden">
            <summary className="flex min-h-10 items-center justify-between gap-3 text-sm font-bold">
              <span>{t('cart.summary')} ({totals.count})</span>
              <span className="tabular-nums">{money(totals.total)}</span>
            </summary>
            <Summary lines={lines} totals={totals} hasProvince={Boolean(values.province)} />
          </details>
          <div className="hidden rounded-sm bg-olive p-6 lg:sticky lg:top-24 lg:block">
            <h2 className="display-md">{t('cart.summary')}</h2>
            <Summary lines={lines} totals={totals} hasProvince={Boolean(values.province)} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Summary({ lines, totals, hasProvince }) {
  const { t, L, money } = usePrefs();
  return (
    <>
      <ul className="mt-3">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 py-2 text-sm">
            <span className="w-11 shrink-0 overflow-hidden rounded-xs" aria-hidden="true"><ProductArt product={l.product} /></span>
            <span className="min-w-0 flex-1">{L(l.product.name)} <span className="text-stone">× {l.qty}</span></span>
            <span className="tabular-nums">{money(l.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-2 border-t border-forest/25 pt-3 text-sm">
        <div className="flex justify-between"><dt>{t('cart.subtotal')}</dt><dd className="tabular-nums">{money(totals.subtotal)}</dd></div>
        <DiscountRow totals={totals} />
        <div className="flex justify-between gap-3"><dt>{t('cart.delivery')}</dt><dd className="text-right tabular-nums">{hasProvince ? money(totals.delivery) : t('cart.deliveryLater')}</dd></div>
        <div className="flex justify-between text-base font-bold"><dt>{t('common.total')}</dt><dd className="tabular-nums">{money(totals.total)}</dd></div>
      </dl>
      <CouponField subtotal={totals.subtotal} />
      <RateNote className="mt-3" />
    </>
  );
}
