import ProductArt from './ProductArt.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { SHELF_IDS } from '../../data/shelves.js';

/** Best sellers, new arrivals and clearance: each card opens that group, and a second press shows everything again. */
export default function ShelfCards({ products, active, onPick }) {
  const { t } = usePrefs();
  return (
    <ul className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-5">
      {SHELF_IDS.map((shelf) => {
        const items = products.filter((p) => p.shelves.includes(shelf));
        if (!items.length) return null;
        const pressed = active === shelf;
        return (
          <li key={shelf}>
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onPick(pressed ? null : shelf)}
              className={`zoom-on-hover flex h-full w-full flex-col-reverse justify-end overflow-hidden rounded-sm text-left transition-colors md:flex-row md:justify-between ${pressed ? 'on-dark bg-forest text-ivory' : 'bg-olive'}`}
            >
              <span className="flex flex-col p-3 sm:p-4 lg:p-6">
                <span className="block text-sm leading-snug font-semibold md:font-display md:text-[1.6rem] md:font-normal [:lang(km)_&]:md:text-xl">{t(`shop.shelves.${shelf}.title`)}</span>
                <span className={`mt-1.5 hidden text-sm md:block ${pressed ? 'text-ivory/80' : 'text-stone'}`}>{t(`shop.shelves.${shelf}.intro`)}</span>
                <span className={`mt-1 block text-xs md:mt-auto md:pt-3 md:text-sm md:font-semibold ${pressed ? 'text-ivory/80' : 'text-stone md:text-forest'}`}>
                  {items.length === 1 ? t('shop.countOne') : t('shop.countMany', { n: items.length })}
                </span>
              </span>
              <span className="relative block aspect-square w-full shrink-0 overflow-hidden md:aspect-[4/5] md:w-[36%]" aria-hidden="true">
                <ProductArt product={items[0]} alt="" className="zoom-target absolute inset-0 object-cover!" />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
