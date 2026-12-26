import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import en from '../locales/en.js';
import km from '../locales/km.js';
import { useStoredState } from '../hooks/useStoredState.js';
import { formatMoney } from '../utils/money.js';

const LOCALES = { en, km };
const PreferencesContext = createContext(null);

const lookup = (dict, path) => path.split('.').reduce((node, key) => node?.[key], dict);

export function PreferencesProvider({ children }) {
  // The shop opens in Khmer. English is the second language, remembered once a visitor picks it.
  const [lang, setLang] = useStoredState('language', 'km');
  const [currency, setCurrency] = useStoredState('currency', 'USD');
  const safeLang = LOCALES[lang] ? lang : 'km';

  useEffect(() => {
    document.documentElement.lang = safeLang;
  }, [safeLang]);

  /** t('a.b', { n: 2 }) — returns a string, or the raw array/object for lists. */
  const t = useCallback(
    (path, vars) => {
      const value = lookup(LOCALES[safeLang], path) ?? lookup(en, path) ?? path;
      if (typeof value !== 'string' || !vars) return value;
      return value.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
    },
    [safeLang],
  );

  const value = useMemo(
    () => ({
      lang: safeLang,
      setLang,
      currency,
      setCurrency,
      t,
      /** Pick the right language from bilingual data: L(product.name) */
      L: (field) => field?.[safeLang] ?? field?.en ?? '',
      money: (usd) => formatMoney(usd, currency),
    }),
    [safeLang, setLang, currency, setCurrency, t],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export const usePrefs = () => useContext(PreferencesContext);
