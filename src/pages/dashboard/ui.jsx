import { useEffect, useId, useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { formatDate } from '../../utils/day.js';

/** Small pieces shared by the dashboard pages. Rounded buttons and fields come from `.dash` in index.css. */
export function Card({ title, action, className = '', children }) {
  return (
    <section className={`rounded-3xl bg-paper p-4 shadow-[0_6px_24px_rgb(23_39_31/0.07)] sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
          {title && <h2 className="text-lg">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TONES = {
  new: 'bg-champagne text-ink',
  confirmed: 'bg-forest text-ivory',
  preparing: 'bg-olive text-forest',
  completed: 'bg-[#dcebdc] text-[#1d4a2c]',
  cancelled: 'border border-line text-stone',
};

export const Badge = ({ tone = 'preparing', children }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[tone]}`}>{children}</span>
);

/** options: [{ value, label, count }] */
export function Chips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
      {options.map((o) => (
        <button key={o.value} type="button" className="chip shrink-0" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label} {o.count !== undefined && <span className="tabular-nums opacity-70">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Actions that remove something need a second tap, without a pop-up. */
export function ConfirmButton({ onConfirm, label, children }) {
  const { t } = usePrefs();
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);
  const press = () => {
    setArmed(!armed);
    if (armed) onConfirm();
  };
  return (
    <button type="button" className={`chip ${armed ? 'border-error! text-error' : ''}`} onClick={press} aria-label={!armed && label ? label : undefined}>
      {armed ? t('dashboard.tapAgain') : children}
    </button>
  );
}

export function Empty({ children }) {
  const { t } = usePrefs();
  return <p className="py-6 text-center text-sm text-stone">{children || t('dashboard.empty')}</p>;
}

/** A labelled input, or anything else passed as `as`, with its hint and error read out by screen readers. */
export function Input({ label, hint, error, as: Tag = 'input', className = '', children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}</label>
      <Tag id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props}>{children}</Tag>
      {hint && <p id={`${id}-h`} className="mt-1 text-xs text-stone">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="mt-1 text-xs font-semibold text-error">{error}</p>}
    </div>
  );
}

/** A group of on/off chips. `options` is [[id, label]] and `value` a list of ids. */
export function ChipSet({ legend, hint, error, options, value, onChange }) {
  return (
    <fieldset aria-invalid={Boolean(error)} tabIndex={-1} className="outline-none">
      <legend className="field-label">{legend}</legend>
      {hint && <p className="mb-2 text-xs text-stone">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map(([id, label]) => (
          <button key={id} type="button" className="chip" aria-pressed={value.includes(id)} onClick={() => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])}>{label}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-1 text-xs font-semibold text-error">{error}</p>}
    </fieldset>
  );
}

/** Reads a typed number. '' gives null; anything outside the limits gives undefined. */
export function numberIn(text, { min, max, whole = false }) {
  const value = String(text).trim();
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max && (!whole || Number.isInteger(n)) ? Math.round(n * 100) / 100 : undefined;
}

export function useDates() {
  const { lang } = usePrefs();
  return {
    /** For a YYYY-MM-DD day. */
    day: (day) => formatDate(new Date(`${day}T00:00:00`), lang, { year: true }),
    moment: (iso) => formatDate(new Date(iso), lang, { time: true }),
  };
}

export const memberName = (member, t) => member.name || t(`dashboard.roles.${member.role}.name`);
