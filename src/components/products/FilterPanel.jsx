import { ChevronDown } from 'lucide-react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { BRANDS, CATEGORIES, COLLECTIONS, CONCERNS, COUNTRIES, INGREDIENTS, SKIN_TYPES } from '../../data/taxonomy.js';
import { SHELF_IDS } from '../../data/shelves.js';
import { PRICE_RANGES } from '../../utils/catalog.js';

/** Builds the label lists for every filter in the current language and currency. */
export function useFilterOptions(products) {
  const { t, L, money } = usePrefs();
  const priceLabel = {
    under8: t('shop.price.under8', { a: money(8) }),
    from8: t('shop.price.from8', { a: money(8), b: money(11.99) }),
    from12: t('shop.price.from12', { a: money(12), b: money(18) }),
    over18: t('shop.price.over18', { a: money(18) }),
  };
  const used = new Set(products.flatMap((p) => p.ingredients));
  const map = (object, label) => Object.entries(object).map(([value, item]) => ({ value, label: label(item, value) }));

  return {
    concern: map(CONCERNS, (c) => L(c.label)),
    skin: map(SKIN_TYPES, (s) => L(s)),
    category: map(CATEGORIES, (c) => L(c.plural)),
    price: Object.keys(PRICE_RANGES).map((value) => ({ value, label: priceLabel[value] })),
    brand: map(BRANDS, (b) => b.name),
    ingredient: map(INGREDIENTS, (i) => L(i.label)).filter((o) => used.has(o.value)),
    origin: map(COUNTRIES, (c) => L(c)),
    collection: map(COLLECTIONS, (c) => L(c.label)),
    shelf: SHELF_IDS.map((value) => ({ value, label: t(`shop.shelves.${value}.title`) })),
  };
}

export const FILTER_ORDER = ['concern', 'category', 'skin', 'price', 'brand', 'ingredient', 'origin', 'collection', 'shelf'];

export default function FilterPanel({ options, filters, onToggle }) {
  const { t } = usePrefs();
  return (
    <div>
      {FILTER_ORDER.map((key, i) => (
        <details key={key} open={i < 2 || filters[key].length > 0} className="group border-b border-line">
          <summary className="flex min-h-12 items-center justify-between text-sm font-bold">
            <span>
              {t(`shop.groups.${key}`)}
              {filters[key].length > 0 && <span className="ml-1.5 text-clay">({filters[key].length})</span>}
            </span>
            <ChevronDown size={17} aria-hidden="true" className="transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <fieldset className="pb-3">
            <legend className="sr-only">{t(`shop.groups.${key}`)}</legend>
            {options[key].map((o) => (
              <label key={o.value} className="flex min-h-10 items-center gap-3 text-sm">
                <input type="checkbox" className="size-4 shrink-0 accent-forest" checked={filters[key].includes(o.value)} onChange={() => onToggle(key, o.value)} />
                {o.label}
              </label>
            ))}
          </fieldset>
        </details>
      ))}
    </div>
  );
}
