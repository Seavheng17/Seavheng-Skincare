import { useState } from 'react';
import { Link } from 'react-router-dom';
import Dialog, { DialogHeader } from '../common/Dialog.jsx';
import ProductArt from './ProductArt.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useShop } from '../../contexts/ShopContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useAddToBag } from '../../hooks/useAddToBag.js';
import { BRANDS, CATEGORIES, CONCERNS, COUNTRIES, INGREDIENTS, SENSITIVITIES, SKIN_TYPES } from '../../data/taxonomy.js';
import { pricePer10ml, sizeLabel } from '../../utils/catalog.js';

export default function Compare() {
  const { t, L, money } = usePrefs();
  const { compare, toggleCompare, clearCompare } = useShop();
  const { byId } = useCatalog();
  const addToBag = useAddToBag();
  const [open, setOpen] = useState(false);
  const products = compare.map((id) => byId[id]).filter(Boolean);

  if (!products.length) return null;

  const rows = [
    ['price', (p) => money(p.price)],
    ['unit', (p) => (p.unit === 'pcs' || !p.size ? '—' : money(pricePer10ml(p)))],
    ['category', (p) => L(CATEGORIES[p.category].label)],
    ['size', (p) => sizeLabel(p, t) || '—'],
    ['concerns', (p) => p.concerns.map((c) => L(CONCERNS[c].label)).join(', ') || '—'],
    ['skin', (p) => p.skinTypes.map((s) => L(SKIN_TYPES[s])).join(', ') || '—'],
    ['ingredients', (p) => p.ingredients.map((i) => L(INGREDIENTS[i].label)).join(', ') || '—'],
    ['notes', (p) => p.sensitivities.map((s) => L(SENSITIVITIES[s])).join(', ') || t('compare.none')],
    ['origin', (p) => L(COUNTRIES[BRANDS[p.brand].country])],
  ];

  return (
    <>
      <div className="compare-bar fixed inset-x-0 bottom-[var(--tabbar)] z-20 border-t border-line bg-paper">
        <div className="container-page flex items-center gap-3 py-2">
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-bold" aria-live="polite">{t('compare.tray', { n: products.length })}</p>
            {products.length < 2 && <p className="truncate text-xs text-stone">{t('compare.need')}</p>}
          </div>
          <button type="button" className="min-h-11 px-2 text-xs font-semibold underline underline-offset-4" onClick={clearCompare}>{t('compare.clear')}</button>
          <button type="button" className="btn btn-primary btn-sm" disabled={products.length < 2} onClick={() => setOpen(true)}>{t('compare.open')}</button>
        </div>
      </div>

      <Dialog open={open && products.length >= 2} onClose={() => setOpen(false)} label={t('compare.title')}>
        <DialogHeader title={t('compare.title')} onClose={() => setOpen(false)} />
        <div className="min-h-0 flex-1 overflow-auto px-4 pb-5" tabIndex={0} role="region" aria-label={t('compare.title')}>
          <table className="w-full table-fixed border-collapse text-left text-sm" style={{ minWidth: `${4.8 + products.length * 8}rem` }}>
            <thead>
              <tr className="align-top">
                <th className="w-[4.8rem] py-3 sm:w-28" scope="col"><span className="sr-only">{t('compare.product')}</span></th>
                {products.map((p) => (
                  <th key={p.id} scope="col" className="p-2 font-normal">
                    <span className="block max-w-32 overflow-hidden rounded-xs" aria-hidden="true"><ProductArt product={p} /></span>
                    <Link to={`/product/${p.id}`} className="mt-2 block font-semibold hover:underline">{L(p.name)}</Link>
                    <span className="block text-xs text-stone">{BRANDS[p.brand].name}</span>
                    <button type="button" className="btn btn-primary btn-sm mt-2 w-full px-2!" disabled={p.soldOut} onClick={() => { setOpen(false); addToBag(p); }}>{t(p.soldOut ? 'common.soldOut' : 'common.addToBag')}</button>
                    <button type="button" className="min-h-10 text-xs font-semibold text-stone underline underline-offset-4" onClick={() => toggleCompare(p.id)} aria-label={t('compare.removeLabel', { name: L(p.name) })}>{t('common.remove')}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([key, value]) => (
                <tr key={key} className="border-t border-line align-top">
                  <th scope="row" className="py-3 pr-2 text-xs font-bold text-stone">{t(`compare.${key}`)}</th>
                  {products.map((p) => <td key={p.id} className="p-2 py-3">{value(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Dialog>
    </>
  );
}
