import Dialog, { DialogHeader } from '../common/Dialog.jsx';
import ProductArt from '../products/ProductArt.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { BRANDS, CATEGORIES } from '../../data/taxonomy.js';
import { isSuitable, scoreProduct } from '../../utils/recommend.js';
import { allowedCategories } from '../../utils/routine.js';

/**
 * Two-part dialog: pick a step (when adding), then pick the product for it.
 * picker = { period, category | null }
 */
export default function ProductPicker({ picker, routine, answers, onClose, onCategory, onChoose }) {
  const { t, L, money } = usePrefs();
  const { products, byId } = useCatalog();
  const open = Boolean(picker);
  const period = picker?.period || 'am';
  const category = picker?.category;
  const current = category ? byId[routine?.[period].find((s) => s.category === category)?.productId] : null;
  const missing = allowedCategories(period).filter((c) => !routine?.[period].some((s) => s.category === c));

  const options = category
    ? products
        .filter((p) => p.category === category && p.slots.includes(period) && (!p.soldOut || p.id === current?.id))
        .sort((a, b) => Number(isSuitable(b, answers)) - Number(isSuitable(a, answers)) || scoreProduct(b, answers) - scoreProduct(a, answers) || a.price - b.price)
    : [];

  const title = category ? t('ritual.pickTitle', { category: L(CATEGORIES[category].label).toLocaleLowerCase() }) : t('ritual.pickCategory');

  const difference = (p) => {
    if (!current) return null;
    const d = Math.round((p.price - current.price) * 100) / 100;
    if (d === 0) return t('ritual.same');
    return t(d > 0 ? 'ritual.more' : 'ritual.less', { a: money(Math.abs(d)) });
  };

  return (
    <Dialog open={open} onClose={onClose} label={title} className="max-w-xl!">
      <DialogHeader title={title} onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
        {!category && (
          <ul>
            {missing.map((c) => (
              <li key={c} className="border-b border-line last:border-0">
                <button type="button" className="min-h-14 w-full text-left font-semibold hover:underline" onClick={() => onCategory(c)}>{L(CATEGORIES[c].label)}</button>
              </li>
            ))}
            {!missing.length && <li className="py-6 text-stone">{t('ritual.allAdded')}</li>}
          </ul>
        )}
        {category && (
          <ul>
            {options.map((p) => {
              const selected = current?.id === p.id;
              return (
                <li key={p.id} className="flex items-center gap-4 border-b border-line py-3 last:border-0">
                  <span className="w-16 shrink-0 overflow-hidden rounded-xs" aria-hidden="true"><ProductArt product={p} /></span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold">{L(p.name)}</p>
                    <p className="text-xs text-stone">{BRANDS[p.brand].name}</p>
                    <p className="tabular-nums">
                      {money(p.price)}
                      {!selected && current && <span className="text-xs text-stone"> · {difference(p)}</span>}
                    </p>
                    {!isSuitable(p, answers) && <p className="text-xs text-error">{t('ritual.may')}</p>}
                  </div>
                  {selected ? (
                    <span className="text-xs font-bold text-clay">{t('ritual.current')}</span>
                  ) : (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => onChoose(p)} aria-label={`${t('ritual.choose')}: ${L(p.name)}`}>{t('ritual.choose')}</button>
                  )}
                </li>
              );
            })}
            {!options.length && <li className="py-6 text-stone">{t('ritual.noOptions')}</li>}
          </ul>
        )}
      </div>
    </Dialog>
  );
}
