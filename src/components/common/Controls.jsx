import { Minus, Plus } from 'lucide-react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { CURRENCY } from '../../data/config.js';
import { MAX_QTY } from '../../utils/cart.js';

function Segmented({ label, value, onChange, options, dark }) {
  return (
    <div role="group" aria-label={label} className={`inline-flex rounded-xs border ${dark ? 'border-ivory/30' : 'border-line'} p-0.5`}>
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            lang={o.lang}
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`min-h-9 min-w-11 rounded-xs px-2.5 text-xs font-bold transition-colors ${
              active ? (dark ? 'bg-ivory text-forest' : 'bg-forest text-ivory') : dark ? 'text-ivory/85 hover:text-ivory' : 'text-stone hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function LanguageSwitch({ dark }) {
  const { lang, setLang, t } = usePrefs();
  return (
    <Segmented
      dark={dark}
      label={t('nav.language')}
      value={lang}
      onChange={setLang}
      options={[{ value: 'km', label: 'ខ្មែរ', lang: 'km' }, { value: 'en', label: 'EN', lang: 'en' }]}
    />
  );
}

export function CurrencySwitch({ dark }) {
  const { currency, setCurrency, t } = usePrefs();
  return (
    <Segmented
      dark={dark}
      label={t('nav.currency')}
      value={currency}
      onChange={setCurrency}
      options={[{ value: 'USD', label: 'USD $' }, { value: 'KHR', label: 'KHR ៛' }]}
    />
  );
}

export function RateNote({ className = '' }) {
  const { currency, t } = usePrefs();
  if (currency !== 'KHR') return null;
  return <p className={`text-xs text-stone ${className}`}>{t('common.rateNote', { rate: CURRENCY.khrPerUsd.toLocaleString('en-US') })}</p>;
}

export function QuantityStepper({ value, onChange, label }) {
  const { t } = usePrefs();
  return (
    <div role="group" aria-label={label || t('common.quantity')} className="inline-flex items-center rounded-xs border border-line">
      <button type="button" className="icon-btn" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t('common.decrease')}>
        <Minus size={15} aria-hidden="true" className={value <= 1 ? 'opacity-30' : ''} />
      </button>
      <span className="min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="icon-btn" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={t('common.increase')}>
        <Plus size={15} aria-hidden="true" className={value >= MAX_QTY ? 'opacity-30' : ''} />
      </button>
    </div>
  );
}
