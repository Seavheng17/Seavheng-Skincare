import { Link } from 'react-router-dom';
import { Check, Heart, Plus } from 'lucide-react';
import ProductArt from './ProductArt.jsx';
import Price, { ShelfBadge } from './Price.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useShop } from '../../contexts/ShopContext.jsx';
import { useAddToBag } from '../../hooks/useAddToBag.js';
import { BRANDS, CATEGORIES } from '../../data/taxonomy.js';

export function FavoriteButton({ product, className = '' }) {
  const { isFavorite, toggleFavorite } = useShop();
  const { t, L } = usePrefs();
  const saved = isFavorite(product.id);
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      aria-pressed={saved}
      aria-label={t(saved ? 'common.unsaveProduct' : 'common.saveProduct', { name: L(product.name) })}
      onClick={() => toggleFavorite(product.id)}
    >
      <Heart size={19} strokeWidth={1.5} aria-hidden="true" className={saved ? 'fill-clay text-clay' : ''} />
    </button>
  );
}

export default function ProductCard({ product, comparable = false, headingLevel: Heading = 'h3' }) {
  const { t, L } = usePrefs();
  const { compare, toggleCompare } = useShop();
  const addToBag = useAddToBag();
  const comparing = compare.includes(product.id);
  const name = L(product.name);

  return (
    <article className="flex h-full flex-col">
      <div className="relative">
        <Link to={`/product/${product.id}`} className="zoom-on-hover frame block aspect-[4/5]" tabIndex={-1} aria-hidden="true">
          <ProductArt product={product} />
        </Link>
        <ShelfBadge product={product} className="pointer-events-none absolute top-3 left-3" />
        <FavoriteButton product={product} className="absolute top-1.5 right-1.5" />
      </div>
      <div className="flex flex-1 items-start justify-between gap-2 pt-3">
        <div className="min-w-0">
          <p className="text-xs text-stone">
            {BRANDS[product.brand].name} · {L(CATEGORIES[product.category].label)}
          </p>
          <Heading className="mt-0.5 font-sans text-[0.95rem] leading-snug font-semibold max-[359px]:text-[0.84rem]">
            <Link to={`/product/${product.id}`} className="-my-2 block py-2 hover:underline hover:underline-offset-4">
              {name}
            </Link>
          </Heading>
          <p className="mt-1 text-sm"><Price product={product} /></p>
        </div>
        <button
          type="button"
          className="icon-btn border border-forest/30 text-forest hover:border-forest disabled:opacity-35"
          disabled={product.soldOut}
          onClick={() => addToBag(product)}
          aria-label={`${t(product.soldOut ? 'common.soldOut' : 'common.addToBag')}: ${name}`}
          title={t(product.soldOut ? 'common.soldOut' : 'common.addToBag')}
        >
          <Plus size={19} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      {comparable && (
        <button
          type="button"
          aria-pressed={comparing}
          disabled={!comparing && compare.length >= 3}
          onClick={() => toggleCompare(product.id)}
          aria-label={t(comparing ? 'compare.removeLabel' : 'compare.addLabel', { name })}
          className="mt-1 inline-flex min-h-10 items-center gap-2 self-start text-xs font-semibold text-stone hover:text-ink"
        >
          <span className={`grid size-4 place-items-center rounded-xs border ${comparing ? 'border-forest bg-forest text-ivory' : 'border-stone/60'}`}>
            {comparing && <Check size={11} strokeWidth={3} aria-hidden="true" />}
          </span>
          {t(comparing ? 'compare.added' : 'compare.add')}
        </button>
      )}
    </article>
  );
}

/** `reveal` lets the cards rise in as they scroll into view, on pages that call useReveal. */
export function ProductGrid({ ref, products, comparable, headingLevel, reveal, className = 'grid-cols-2 lg:grid-cols-4' }) {
  return (
    <ul ref={ref} className={`grid gap-x-3 gap-y-9 sm:gap-x-5 lg:gap-x-7 lg:gap-y-12 ${className}`}>
      {products.map((p) => (
        <li key={p.id} data-reveal={reveal || undefined}>
          <ProductCard product={p} comparable={comparable} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
