import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductArt from '../products/ProductArt.jsx';
import { RateNote } from '../common/Controls.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { CATEGORIES, SKIN_TYPES } from '../../data/taxonomy.js';
import { routineSet } from '../../utils/store.js';

/** The four products for each skin type, chosen on the dashboard's Routine sets page. */
export default function SkinTypeSets({ onUse }) {
  const { t, L, money } = usePrefs();
  const { products } = useCatalog();
  const { sets } = useStore();
  const [skin, setSkin] = useState('normal');
  const steps = routineSet(products, skin, sets[skin]).filter((s) => s.product);

  return (
    <section aria-labelledby="sets-title" className="mt-6 bg-olive py-12 lg:py-20">
      <div className="container-page">
        <h2 id="sets-title" className="display-lg">{t('ritual.skinTitle')}</h2>
        <p className="mt-2 text-stone">{t('ritual.skinBody')}</p>
        <div role="group" aria-labelledby="sets-title" className="mt-5 flex flex-wrap gap-2">
          {Object.entries(SKIN_TYPES).map(([id, label]) => (
            <button key={id} type="button" className="chip border-forest/30" aria-pressed={skin === id} onClick={() => setSkin(id)}>{L(label)}</button>
          ))}
        </div>
        <ol className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
          {steps.map(({ category, product }) => (
            <li key={category}>
              <Link to={`/product/${product.id}`} className="zoom-on-hover group block">
                <span className="frame block aspect-[4/5] rounded-xs"><ProductArt product={product} alt="" className="zoom-target" /></span>
                <span className="mt-3 block text-xs font-bold text-clay">{L(CATEGORIES[category].label)}</span>
                <span className="block text-sm font-semibold group-hover:underline">{L(product.name)}</span>
                <span className="block text-sm tabular-nums">{money(product.price)}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" className="btn btn-primary max-sm:w-full" onClick={() => onUse(steps)} disabled={!steps.length}>{t('ritual.useSet')}</button>
          <p className="text-sm font-semibold tabular-nums">{t('common.total')} {money(steps.reduce((n, s) => n + s.product.price, 0))}</p>
        </div>
        <RateNote className="mt-2" />
      </div>
    </section>
  );
}
