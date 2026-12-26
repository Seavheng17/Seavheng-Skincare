import { useState } from 'react';
import ProductArt from '../../components/products/ProductArt.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { BRANDS, CATEGORIES, SKIN_TYPES } from '../../data/taxonomy.js';
import { routineSet } from '../../utils/store.js';
import { Card, Input } from './ui.jsx';

function SetForm({ skin }) {
  const { t, L, money } = usePrefs();
  const { products, all } = useCatalog();
  const { sets, saveSet } = useStore();
  const { notify } = useUI();
  const [chosen, setChosen] = useState(sets[skin] || {});
  const steps = routineSet(products, skin, chosen);
  const automatic = routineSet(products, skin);
  const save = (event) => {
    event.preventDefault();
    if (saveSet(skin, chosen)) notify(t('dashboard.saved'));
  };

  return (
    <Card title={L(SKIN_TYPES[skin])}>
      <form onSubmit={save}>
        <div className="grid gap-3 lg:grid-cols-2">
          {steps.map(({ category, product, picked }, i) => (
            <div key={category} className="flex items-start gap-3">
              <span className="mt-6 block aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-xl bg-olive" aria-hidden="true">{product && <ProductArt product={product} />}</span>
              <Input as="select" className="min-w-0 flex-1" label={`${t('dashboard.sets.step', { n: i + 1 })} · ${L(CATEGORIES[category].label)}`} value={chosen[category] || ''}
                error={chosen[category] && !picked ? t('dashboard.sets.unavailable') : undefined}
                onChange={(e) => setChosen({ ...chosen, [category]: e.target.value || undefined })}>
                <option value="">{automatic[i].product ? t('dashboard.sets.auto', { name: L(automatic[i].product.name) }) : t('dashboard.sets.autoNone')}</option>
                {all.filter((p) => p.category === category).map((p) => (
                  <option key={p.id} value={p.id} disabled={p.hidden || p.soldOut}>{BRANDS[p.brand].name} · {L(p.name)}{(p.hidden || p.soldOut) && ` (${t(p.hidden ? 'dashboard.products.hidden' : 'common.soldOut')})`}</option>
                ))}
              </Input>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm">{t('dashboard.sets.total')} <strong className="tabular-nums">{money(steps.reduce((n, s) => n + (s.product?.price || 0), 0))}</strong></p>
          <button type="submit" className="btn btn-primary btn-sm">{t('common.save')}</button>
        </div>
      </form>
    </Card>
  );
}

export default function RoutineSets() {
  const { t } = usePrefs();
  return (
    <>
      <p className="text-sm">{t('dashboard.sets.intro')}</p>
      {Object.keys(SKIN_TYPES).map((skin) => <SetForm key={skin} skin={skin} />)}
    </>
  );
}
