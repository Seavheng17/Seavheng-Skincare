import { usePrefs } from '../../contexts/PreferencesContext.jsx';

/** The price, with the price before clearance crossed out beside it. */
export default function Price({ product, className = '' }) {
  const { t, money } = usePrefs();
  if (!product.wasPrice) return <span className={`tabular-nums ${className}`}>{money(product.price)}</span>;
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="font-semibold text-clay">{money(product.price)}</span>{' '}
      <s className="ml-1 text-sm font-normal text-stone"><span className="sr-only">{t('common.was')} </span>{money(product.wasPrice)}</s>
    </span>
  );
}

/** One small label per product: sold out first, then clearance, new and best seller. */
export function ShelfBadge({ product, className = '' }) {
  const { t } = usePrefs();
  if (product.soldOut) return <span className={`rounded-xs bg-ink px-2 py-1 text-[0.7rem] leading-none font-bold text-ivory ${className}`}>{t('common.soldOut')}</span>;
  const shelf = ['clearance', 'new', 'best'].find((s) => product.shelves.includes(s));
  if (!shelf) return null;
  return (
    <span className={`rounded-xs px-2 py-1 text-[0.7rem] leading-none font-bold ${shelf === 'clearance' ? 'bg-clay text-ivory' : 'bg-paper text-forest'} ${className}`}>
      {t(`shop.shelves.${shelf}.badge`, { p: product.percentOff })}
    </span>
  );
}
