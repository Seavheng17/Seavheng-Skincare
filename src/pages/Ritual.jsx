import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Moon, Plus, Repeat2, Sun, Trash2 } from 'lucide-react';
import ProductArt from '../components/products/ProductArt.jsx';
import Photo from '../components/common/Photo.jsx';
import SkinTypeSets from '../components/routine/SkinTypeSets.jsx';
import ProductPicker from '../components/routine/ProductPicker.jsx';
import { CurrencySwitch, RateNote } from '../components/common/Controls.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useRoutine } from '../contexts/RoutineContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useUI } from '../contexts/UIContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { BRANDS, CATEGORIES } from '../data/taxonomy.js';
import { BUDGET_CAPS, normaliseAnswers, pickWithinBudget } from '../utils/recommend.js';
import { allowedCategories, fitRoutineToBudget, isRoutineCategory, removeStep, routineTotal, stepCount, uniqueProductIds, upsertStep } from '../utils/routine.js';

const currentPeriod = () => {
  const h = new Date().getHours();
  return h >= 4 && h < 15 ? 'am' : 'pm';
};

// Neutral starting point for matching products to a routine step.
const answers = normaliseAnswers();

function EmptyRitual() {
  const { t } = usePrefs();
  const { products } = useCatalog();
  const { setRoutine } = useRoutine();

  const startBasic = () => {
    const picks = pickWithinBudget(products.filter((p) => !p.soldOut), ['cleanser', 'moisturizer', 'sunscreen'], { experience: 'new', sensitivity: 'some' }, BUDGET_CAPS.b40);
    const steps = (categories) => categories.filter((c) => picks[c]).map((category) => ({ category, productId: picks[category].id }));
    setRoutine({ am: steps(['cleanser', 'moisturizer', 'sunscreen']), pm: steps(['cleanser', 'moisturizer']) });
  };

  /** Each product goes to the times of day it is made for; the serum starts in the evening. */
  const useSet = (set) =>
    setRoutine(
      set.reduce((routine, { category, product }) => {
        const periods = category === 'serum' && product.slots.includes('pm') ? ['pm'] : product.slots;
        return periods.reduce((r, period) => (allowedCategories(period).includes(category) ? upsertStep(r, period, category, product.id) : r), routine);
      }, { am: [], pm: [] }),
    );

  return (
    <>
      <div className="container-page grid items-center gap-10 py-8 lg:grid-cols-2 lg:py-14">
        <Photo name="apply-cream" sizes="(min-width: 1024px) 50vw, 100vw" priority className="aspect-[4/3] rounded-xs lg:aspect-[4/5] lg:max-h-[36rem] lg:w-full" />
        <div className="lg:pl-10">
          <p className="eyebrow">{t('ritual.eyebrow')}</p>
          <h1 className="display-xl mt-3">{t('ritual.emptyTitle')}</h1>
          <p className="mt-4 max-w-md text-stone">{t('ritual.emptyBody')}</p>
          <div className="mt-8 flex max-w-sm flex-col gap-3">
            <button type="button" className="btn btn-primary" onClick={startBasic}>{t('ritual.startBasic')}</button>
            <Link to="/shop" className="btn btn-secondary">{t('home.ctaExplore')}</Link>
          </div>
        </div>
      </div>
      <SkinTypeSets onUse={useSet} />
    </>
  );
}

export default function Ritual() {
  const { t, L, money } = usePrefs();
  const { products, byId } = useCatalog();
  const { routine, setRoutine, budget, setBudget, checks, toggleCheck } = useRoutine();
  const { favorites, add } = useShop();
  const { notify, open } = useUI();
  const [period, setPeriod] = useState(currentPeriod);
  const [picker, setPicker] = useState(null);
  useDocumentTitle(t('nav.ritual'));

  if (!routine) return <EmptyRitual />;

  const steps = routine[period];
  const done = steps.filter((s) => checks[period].includes(s.category)).length;
  const night = period === 'pm';
  const total = routineTotal(routine, byId);
  const over = budget != null && total > budget ? Math.round((total - budget) * 100) / 100 : 0;

  const choose = (product) => {
    const { category } = picker;
    setRoutine((current) => {
      const previous = current[picker.period].find((s) => s.category === category)?.productId;
      let next = upsertStep(current, picker.period, category, product.id);
      // Keep the other half of the day in step when it used the same product.
      const other = picker.period === 'am' ? 'pm' : 'am';
      if (previous && product.slots.includes(other) && current[other].some((s) => s.productId === previous)) {
        next = upsertStep(next, other, category, product.id);
      }
      return next;
    });
    setPicker(null);
  };

  const fit = () => {
    const result = fitRoutineToBudget(products.filter((p) => !p.soldOut), routine, answers, budget);
    setRoutine(result.routine);
    notify(t(result.fits ? 'ritual.fitted' : 'ritual.fitFail'));
  };

  const addAll = () => {
    uniqueProductIds(routine).filter((id) => !byId[id].soldOut).forEach((id) => add(id, 1));
    notify(t('ritual.addedAll'), { label: t('cart.viewBag'), run: () => open('cart') });
  };

  const addSaved = (product) => {
    const periods = product.category === 'sunscreen' ? ['am'] : ['cleanser', 'moisturizer'].includes(product.category) ? product.slots : product.slots.includes('pm') ? ['pm'] : product.slots;
    setRoutine((current) => periods.reduce((r, p) => upsertStep(r, p, product.category, product.id), current));
    notify(t('product.ritualAdded'));
  };

  const saved = favorites.map((id) => byId[id]).filter(Boolean);

  return (
    <div>
      <div className={`transition-colors duration-300 ${night ? 'on-dark bg-forest-deep text-ivory' : 'bg-sand'}`}>
        <div className="container-page py-8 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className={`eyebrow ${night ? 'text-champagne!' : ''}`}>{t('ritual.eyebrow')}</p>
            <div role="group" aria-label={t('ritual.eyebrow')} className={`inline-flex rounded-xs border p-1 ${night ? 'border-ivory/30' : 'border-forest/30'}`}>
              {['am', 'pm'].map((p) => {
                const Icon = p === 'am' ? Sun : Moon;
                const active = p === period;
                return (
                  <button key={p} type="button" aria-pressed={active} onClick={() => setPeriod(p)}
                    className={`flex min-h-10 items-center gap-2 rounded-xs px-4 text-sm font-bold transition-colors ${active ? (night ? 'bg-ivory text-forest' : 'bg-forest text-ivory') : ''}`}>
                    <Icon size={16} aria-hidden="true" />
                    {t(p === 'am' ? 'ritual.morning' : 'ritual.evening')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-3xl">
            <h1 className="display-xl">{t(night ? 'ritual.eveningTitle' : 'ritual.morningTitle')}</h1>
            <p className="mt-2 opacity-80">{t(night ? 'ritual.eveningBody' : 'ritual.morningBody')}</p>

            {steps.length > 0 && <div className="mt-7 flex items-center gap-4">
              <div className={`h-1 flex-1 overflow-hidden rounded-full ${night ? 'bg-ivory/20' : 'bg-forest/15'}`} aria-hidden="true">
                <div className={`h-full transition-all duration-300 ${night ? 'bg-ivory' : 'bg-forest'}`} style={{ width: `${(done / steps.length) * 100}%` }} />
              </div>
              <p className="text-sm font-semibold" role="status">
                {done === steps.length ? t(night ? 'ritual.allDoneNight' : 'ritual.allDone') : t('ritual.progress', { n: done, total: steps.length })}
              </p>
            </div>}

            <ol className="mt-4">
              {steps.map((s, i) => {
                const product = byId[s.productId];
                if (!product) return null;
                const checked = checks[period].includes(s.category);
                const label = L(CATEGORIES[s.category].label);
                return (
                  <li key={s.category} className="border-t border-current/15 py-4">
                    <div className="flex items-center gap-3 sm:gap-5">
                      <button type="button" aria-pressed={checked} onClick={() => toggleCheck(period, s.category)} aria-label={t(checked ? 'ritual.unmark' : 'ritual.mark', { name: label })}
                        className="grid size-11 shrink-0 place-items-center">
                        <span className={`grid size-8 place-items-center rounded-full border transition-colors duration-200 ${checked ? (night ? 'border-ivory bg-ivory text-forest' : 'border-forest bg-forest text-ivory') : 'border-current/60'}`}>
                          {checked ? <Check size={17} strokeWidth={3} aria-hidden="true" /> : <span className="text-xs font-bold" aria-hidden="true">{i + 1}</span>}
                        </span>
                      </button>
                      <Link to={`/product/${product.id}`} className="w-16 shrink-0 overflow-hidden rounded-xs sm:w-20" tabIndex={-1} aria-hidden="true">
                        <ProductArt product={product} />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <h2 className={`text-[1.6rem] leading-tight [:lang(km)_&]:text-lg ${checked ? 'opacity-60' : ''}`}>{label}</h2>
                        <Link to={`/product/${product.id}`} className="-my-2 block py-2 text-sm font-semibold hover:underline">{L(product.name)}</Link>
                        <p className="text-xs opacity-75">{BRANDS[product.brand].name} · <span className="tabular-nums">{money(product.price)}</span></p>
                      </div>
                    </div>
                    <div className="mt-1 flex justify-end gap-1">
                      <button type="button" className="inline-flex min-h-10 items-center gap-1.5 px-2 text-xs font-bold" onClick={() => setPicker({ period, category: s.category })} aria-label={`${t('ritual.replace')}: ${label}`}>
                        <Repeat2 size={15} aria-hidden="true" /> {t('ritual.replace')}
                      </button>
                      <button type="button" className="inline-flex min-h-10 items-center gap-1.5 px-2 text-xs font-bold opacity-75" onClick={() => setRoutine((r) => removeStep(r, period, s.category))} aria-label={`${t('ritual.remove')}: ${label}`}>
                        <Trash2 size={14} aria-hidden="true" /> {t('ritual.remove')}
                      </button>
                    </div>
                  </li>
                );
              })}
              {!steps.length && <li className="border-t border-current/15 py-8 text-center opacity-80">{t('ritual.emptyPeriod')}</li>}
            </ol>

            {allowedCategories(period).some((c) => !steps.some((s) => s.category === c)) && (
              <button type="button" className={`btn mt-2 w-full border-dashed! ${night ? 'btn-ghost-light' : 'btn-secondary'}`} onClick={() => setPicker({ period, category: null })}>
                <Plus size={16} aria-hidden="true" /> {t('ritual.addStep')}
              </button>
            )}
            <p className="mt-4 text-center text-xs opacity-75">{t('ritual.resets')}</p>
          </div>
        </div>
      </div>

      <div className="container-page grid gap-12 pt-12 lg:grid-cols-12">
        <section aria-labelledby="cost" className="lg:col-span-5">
          <h2 id="cost" className="display-md">{t('ritual.cost')}</h2>
          <p className="mt-3 font-display text-5xl tabular-nums">{money(total)}</p>
          <p className="mt-1 text-sm text-stone">{t('ritual.products', { n: uniqueProductIds(routine).length })} · {t('ritual.costNote')}</p>
          {budget != null && (
            <p className={`mt-2 text-sm font-bold ${over ? 'text-error' : 'text-forest'}`}>{over ? t('ritual.over', { a: money(over) }) : t('ritual.within')}</p>
          )}
          <div className="mt-5">
            <label htmlFor="budget" className="field-label">{t('ritual.budget')}</label>
            <div className="flex flex-wrap gap-2">
              <select id="budget" className="field w-auto! min-w-40 flex-1" value={budget ?? ''} onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : null)}>
                <option value="">{t('ritual.budgetNone')}</option>
                {[...new Set([...Object.values(BUDGET_CAPS), budget].filter(Boolean))].sort((x, y) => x - y).map((b) => <option key={b} value={b}>{t('ritual.upTo', { a: money(b) })}</option>)}
              </select>
              <button type="button" className="btn btn-secondary" onClick={fit} disabled={budget == null || !over}>{t('ritual.fit')}</button>
            </div>
          </div>
          <button type="button" className="btn btn-primary mt-4 w-full" onClick={addAll} disabled={!stepCount(routine)}>{t('ritual.addAll')}</button>
          <div className="mt-4"><CurrencySwitch /></div>
          <RateNote className="mt-2" />
        </section>

        <div className="lg:col-span-6 lg:col-start-7">
          <section aria-labelledby="saved">
            <h2 id="saved" className="display-md">{t('ritual.saved')}</h2>
            {!saved.length && <p className="mt-2 text-stone">{t('ritual.savedEmpty')}</p>}
            <ul className="mt-2">
              {saved.map((p) => (
                <li key={p.id} className="flex items-center gap-4 border-b border-line py-3 last:border-0">
                  <span className="w-14 shrink-0 overflow-hidden rounded-xs" aria-hidden="true"><ProductArt product={p} /></span>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link to={`/product/${p.id}`} className="-my-2 block py-2 font-semibold hover:underline">{L(p.name)}</Link>
                    <p className="text-xs text-stone">{L(CATEGORIES[p.category].label)} · {money(p.price)}</p>
                  </div>
                  {uniqueProductIds(routine).includes(p.id) ? (
                    <span className="text-xs font-bold text-clay">{t('product.inRitual')}</span>
                  ) : isRoutineCategory(p.category) && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => addSaved(p)} aria-label={`${t('ritual.addToRoutine')}: ${L(p.name)}`}>{t('ritual.addToRoutine')}</button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <ProductPicker
        picker={picker}
        routine={routine}
        answers={answers}
        onClose={() => setPicker(null)}
        onCategory={(category) => setPicker((p) => ({ ...p, category }))}
        onChoose={choose}
      />
    </div>
  );
}
