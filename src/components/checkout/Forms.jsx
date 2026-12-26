import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { PHNOM_PENH_DISTRICTS, PHNOM_PENH_ID, PROVINCES } from '../../data/locations.js';

export function Field({ id, label, error, hint, optional, as: Tag = 'input', children, ...props }) {
  const { t } = usePrefs();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-stone">({t('common.optional')})</span>}
      </label>
      <Tag id={id} name={id} className="field" aria-invalid={Boolean(error)} aria-describedby={describedBy} aria-required={!optional} {...props}>
        {children}
      </Tag>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-stone">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-error">{t(`checkout.errors.${error}`)}</p>}
    </div>
  );
}

export function DeliveryForm({ values, errors, onChange, options }) {
  const { t, L, money } = usePrefs();
  const isPP = values.province === PHNOM_PENH_ID;
  const bind = (key) => ({ id: key, value: values[key], error: errors[key], onChange: (e) => onChange(key, e.target.value) });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field {...bind('name')} label={t('checkout.name')} autoComplete="name" />
      <Field {...bind('phone')} label={t('checkout.phone')} hint={t('checkout.phoneHint')} type="tel" inputMode="tel" autoComplete="tel" />
      <Field {...bind('province')} label={t('checkout.province')} as="select">
        <option value="">{t('checkout.chooseProvince')}</option>
        {PROVINCES.map((p) => <option key={p.id} value={p.id}>{L(p.label)}</option>)}
      </Field>
      {isPP ? (
        <Field {...bind('district')} label={t('checkout.khan')} as="select">
          <option value="">{t('checkout.chooseKhan')}</option>
          {PHNOM_PENH_DISTRICTS.map((d) => <option key={d.id} value={d.id}>{L(d.label)}</option>)}
        </Field>
      ) : (
        <Field {...bind('district')} label={t('checkout.district')} autoComplete="address-level2" />
      )}
      <Field {...bind('commune')} label={t('checkout.commune')} autoComplete="address-level3" />
      <Field {...bind('address')} label={t('checkout.address')} autoComplete="street-address" />
      <div className="sm:col-span-2">
        <Field {...bind('landmark')} label={t('checkout.landmark')} hint={t('checkout.landmarkHint')} optional />
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="field-label">{t('checkout.method')}</legend>
        <div className="grid gap-2">
          {options.map((o) => (
            <label key={o.id} className={`flex min-h-16 items-center gap-3 rounded-xs border px-4 py-3 ${values.method === o.id ? 'border-forest bg-olive' : 'border-line bg-paper'}`}>
              <input type="radio" name="method" className="size-4 shrink-0 accent-forest" checked={values.method === o.id} onChange={() => onChange('method', o.id)} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t('checkout.methods')[o.id]}</span>
                <span className="block text-xs text-stone">{L(o.days)}</span>
              </span>
              <span className="text-sm font-bold tabular-nums">{money(o.fee)}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export function PaymentForm({ value, error, onChange }) {
  const { t } = usePrefs();
  const { shop } = useStore();
  return (
    <fieldset aria-describedby={error ? 'payment-error' : undefined}>
      <legend className="sr-only">{t('checkout.paymentTitle')}</legend>
      <div className="grid gap-3">
        {shop.payments.map((method) => {
          const [title, body] = t(`checkout.pay.${method}`);
          return (
            <label key={method} className={`flex gap-3 rounded-xs border p-4 ${value === method ? 'border-forest bg-olive' : 'border-line bg-paper'}`}>
              <input type="radio" name="payment" id={`payment-${method}`} className="mt-1 size-4 shrink-0 accent-forest" checked={value === method} onChange={() => onChange(method)} />
              <span>
                <span className="block font-bold">{title}</span>
                <span className="mt-0.5 block text-sm text-stone">{body}</span>
              </span>
            </label>
          );
        })}
      </div>
      {error && <p id="payment-error" className="mt-2 text-sm font-semibold text-error">{t(`checkout.errors.${error}`)}</p>}
    </fieldset>
  );
}
