import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import FilterPanel, { FILTER_ORDER, useFilterOptions } from '../components/products/FilterPanel.jsx';
import ShelfCards from '../components/products/ShelfCards.jsx';
import Compare from '../components/products/Compare.jsx';
import { ProductGrid } from '../components/products/ProductCard.jsx';
import Dialog, { DialogHeader } from '../components/common/Dialog.jsx';
import { CurrencySwitch, RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useGlide } from '../hooks/useGlide.js';
import { filterProducts, sortProducts } from '../utils/catalog.js';

const SORTS = ['recommended', 'priceLow', 'priceHigh', 'name'];

export default function Shop() {
  const { t, lang } = usePrefs();
  const { products } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [sheet, setSheet] = useState(false);
  const grid = useRef(null);
  const beforeChange = useGlide(grid, params.toString());
  const options = useFilterOptions(products);

  // The URL is the single source of truth, so filtered views can be shared and the back button works.
  const query = params.get('q') || '';
  const sort = SORTS.includes(params.get('sort')) ? params.get('sort') : 'recommended';
  // Unknown values (an old or mistyped link) are ignored rather than emptying the list.
  const filters = Object.fromEntries(FILTER_ORDER.map((k) => [k, params.getAll(k).filter((v) => options[k].some((o) => o.value === v))]));
  const active = FILTER_ORDER.flatMap((k) => filters[k].map((value) => ({ key: k, value, label: options[k].find((o) => o.value === value).label })));
  const results = sortProducts(filterProducts(products, filters, query), sort, lang);
  const countLabel = results.length === 1 ? t('shop.countOne') : t('shop.countMany', { n: results.length });

  const update = (change) => {
    const next = new URLSearchParams(params);
    change(next);
    beforeChange();
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const toggle = (key, value) =>
    update((next) => {
      const values = next.getAll(key);
      next.delete(key);
      (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).forEach((v) => next.append(key, v));
    });
  const clearAll = () => update((next) => [...FILTER_ORDER, 'q'].forEach((k) => next.delete(k)));

  const category = filters.category.length === 1 ? filters.category[0] : null;
  const shelf = filters.shelf.length === 1 ? filters.shelf[0] : null;
  const title = t(shelf ? `shop.shelves.${shelf}.title` : 'shop.title');
  useDocumentTitle(title);
  const pickShelf = (value) =>
    update((next) => {
      next.delete('shelf');
      if (value) next.append('shelf', value);
    });
  const pickCategory = (value) =>
    update((next) => {
      next.delete('category');
      if (value) next.append('category', value);
    });

  return (
    <div className="container-page pt-6 lg:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="display-xl">{title}</h1>
          <p className="mt-2 text-stone">{t(shelf ? `shop.shelves.${shelf}.intro` : 'shop.intro')}</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-stone" />
          <input
            type="search"
            className="field pl-10!"
            value={query}
            onChange={(e) => update((next) => (e.target.value ? next.set('q', e.target.value) : next.delete('q')))}
            placeholder={t('shop.searchPlaceholder')}
            aria-label={t('shop.searchLabel')}
          />
        </div>
      </header>

      <div className="mt-6 lg:mt-8">
        <ShelfCards products={products} active={shelf} onPick={pickShelf} />
      </div>

      <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:px-0">
        {[{ value: null, label: t('shop.all') }, ...options.category].map((o) => (
          <button key={o.value || 'all'} type="button" className="chip shrink-0" aria-pressed={o.value ? category === o.value : filters.category.length === 0} onClick={() => pickCategory(o.value)}>
            {o.label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-2">
        <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setSheet(true)}>
          <SlidersHorizontal size={15} aria-hidden="true" />
          {active.length ? t('shop.filtersCount', { n: active.length }) : t('shop.filters')}
        </button>
        <p className="mr-auto text-sm font-semibold max-sm:order-last max-sm:w-full" role="status">{countLabel}</p>
        <div className="max-sm:hidden"><CurrencySwitch /></div>
        <label className="flex items-center gap-2 text-sm max-sm:ml-auto">
          <span className="text-stone max-sm:sr-only">{t('shop.sort')}</span>
          <select value={sort} onChange={(e) => update((next) => next.set('sort', e.target.value))} className="min-h-10 max-w-44 rounded-xs border border-line bg-paper px-2 text-base font-semibold lg:text-sm">
            {SORTS.map((s) => <option key={s} value={s}>{t(`shop.sortOptions.${s}`)}</option>)}
          </select>
        </label>
      </div>

      {(active.length > 0 || query) && (
        <ul className="mt-3 flex flex-wrap items-center gap-2">
          {active.map((f) => (
            <li key={`${f.key}-${f.value}`}>
              <button type="button" className="chip bg-olive" onClick={() => toggle(f.key, f.value)} aria-label={t('shop.removeFilter', { name: f.label })}>
                {f.label} <X size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="min-h-10 px-2 text-xs font-bold underline underline-offset-4" onClick={clearAll}>{t('shop.clearAll')}</button>
          </li>
        </ul>
      )}

      <div className="mt-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10">
        <aside aria-label={t('shop.filters')} className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2">
            <FilterPanel options={options} filters={filters} onToggle={toggle} />
          </div>
        </aside>

        <section aria-label={countLabel}>
          <h2 className="sr-only">{countLabel}</h2>
          {results.length ? (
            <ProductGrid ref={grid} products={results} comparable className="grid-cols-2 md:grid-cols-3" />
          ) : (
            <EmptyState headingLevel="h3" icon={Search} title={t('shop.emptyTitle')} body={t('shop.emptyBody')}>
              <button type="button" className="btn btn-primary" onClick={clearAll}>{t('shop.clearAll')}</button>
            </EmptyState>
          )}
          <p className="mt-10 text-xs text-stone">{t('common.demoCatalogue')} {t('shop.shelfNote')}</p>
          <RateNote className="mt-1" />
        </section>
      </div>

      <Dialog open={sheet} onClose={() => setSheet(false)} side="right" label={t('shop.filters')}>
        <DialogHeader title={t('shop.filters')} onClose={() => setSheet(false)} />
        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          <FilterPanel options={options} filters={filters} onToggle={toggle} />
          <div className="py-4"><CurrencySwitch /></div>
        </div>
        <div className="flex shrink-0 gap-2 border-t border-line p-4">
          <button type="button" className="btn btn-secondary" onClick={clearAll} disabled={!active.length && !query}>{t('shop.clearAll')}</button>
          <button type="button" className="btn btn-primary flex-1" onClick={() => setSheet(false)}>{t('shop.show', { n: results.length })}</button>
        </div>
      </Dialog>

      <Compare />
    </div>
  );
}
