import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronDown, ChevronRight, Moon, Sun } from 'lucide-react';
import Price, { ShelfBadge } from '../components/products/Price.jsx';
import ProductArt, { hasPhoto } from '../components/products/ProductArt.jsx';
import { FavoriteButton, ProductGrid } from '../components/products/ProductCard.jsx';
import { PHOTO_CREDITS } from '../data/photoCredits.js';
import ProductReviews from '../components/products/ProductReviews.jsx';
import Photo from '../components/common/Photo.jsx';
import { QuantityStepper, RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useRoutine } from '../contexts/RoutineContext.jsx';
import { useUI } from '../contexts/UIContext.jsx';
import { useAddToBag } from '../hooks/useAddToBag.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReveal } from '../hooks/useMotion.js';
import { BRANDS, CATEGORIES, CONCERNS, COUNTRIES, INGREDIENTS, SENSITIVITIES, SKIN_TYPES } from '../data/taxonomy.js';
import { allowedCategories, isRoutineCategory, upsertStep, uniqueProductIds } from '../utils/routine.js';
import { sizeLabel } from '../utils/catalog.js';

const TEXTURES = { cleanser: 'foam-hands', toner: 'texture-gel', serum: 'texture-gel', moisturizer: 'texture-cream', sunscreen: 'texture-dab' }; // patches and makeup have no texture photo

/** Cleansers and moisturizers go morning and night; serums and toners start in the evening. */
function periodsFor(product) {
  if (['cleanser', 'moisturizer'].includes(product.category)) return product.slots;
  if (product.category === 'sunscreen') return ['am'];
  return product.slots.includes('pm') ? ['pm'] : product.slots;
}

function Section({ title, children, open }) {
  return (
    <details className="group border-b border-line" open={open}>
      <summary className="flex min-h-14 items-center justify-between gap-4">
        <h2 className="font-sans text-sm font-bold">{title}</h2>
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="pb-5 text-sm">{children}</div>
    </details>
  );
}

function Placement({ product }) {
  const { t, L } = usePrefs();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {['am', 'pm'].map((period) => {
        const used = product.slots.includes(period);
        const steps = allowedCategories(period);
        const Icon = period === 'am' ? Sun : Moon;
        return (
          <div key={period} className={`rounded-xs p-4 ${period === 'am' ? 'bg-sand' : 'bg-forest-deep text-ivory'} ${used ? '' : 'opacity-70'}`}>
            <p className="flex items-center gap-2 font-bold">
              <Icon size={15} aria-hidden="true" />
              {t(period === 'am' ? 'product.morning' : 'product.evening')}
              {!used && <span className="font-normal">— {t('product.notUsed')}</span>}
            </p>
            <ol className="mt-2 space-y-1">
              {steps.map((c, i) => {
                const current = used && c === product.category;
                return (
                  <li key={c} aria-current={current ? 'step' : undefined} className={current ? 'font-bold' : 'opacity-75'}>
                    {i + 1}. {L(CATEGORIES[c].label)}
                    {current && <Check size={14} aria-hidden="true" className="ml-1.5 inline" />}
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

function Related({ products }) {
  const { t } = usePrefs();
  const scope = useRef(null);
  useReveal(scope);
  return (
    <section ref={scope} aria-labelledby="related-title" className="pt-20">
      <h2 id="related-title" data-reveal className="display-lg mb-8">{t('product.related')}</h2>
      <ProductGrid products={products} reveal />
    </section>
  );
}

export default function Product() {
  const { id } = useParams();
  const { t, L } = usePrefs();
  const { byId, products } = useCatalog();
  const { routine, setRoutine } = useRoutine();
  const { notify } = useUI();
  const addToBag = useAddToBag();
  const [qty, setQty] = useState(1);
  const [view, setView] = useState('pack');
  const product = byId[id];
  useDocumentTitle(product ? L(product.name) : t('product.notFoundTitle'));

  useEffect(() => {
    setQty(1);
    setView('pack');
  }, [id]);

  if (!product) {
    return (
      <EmptyState title={t('product.notFoundTitle')} body={t('product.notFoundBody')}>
        <Link to="/shop" className="btn btn-primary">{t('favorites.browse')}</Link>
      </EmptyState>
    );
  }

  const brand = BRANDS[product.brand];
  const credit = !product.photo && PHOTO_CREDITS[product.id];
  const name = L(product.name);
  const skincare = isRoutineCategory(product.category);
  const inRitual = uniqueProductIds(routine).includes(product.id);
  const addToRitual = () => {
    setRoutine((current) => periodsFor(product).reduce((r, period) => upsertStep(r, period, product.category, product.id), current));
    notify(t('product.ritualAdded'));
  };

  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.concerns.some((c) => product.concerns.includes(c))))
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  const textureAlt = `${L(CATEGORIES[product.category].label)} — texture`;

  return (
    <div className="container-page pt-2 lg:pt-4">
      <nav aria-label={t('product.breadcrumb')} className="text-xs text-stone">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/shop" className="-mx-2.5 inline-flex min-h-11 items-center px-2.5 hover:underline">{t('nav.shop')}</Link></li>
          <li aria-hidden="true"><ChevronRight size={13} /></li>
          <li><Link to={`/shop?category=${product.category}`} className="inline-flex min-h-11 items-center hover:underline">{L(CATEGORIES[product.category].plural)}</Link></li>
          <li aria-hidden="true"><ChevronRight size={13} /></li>
          <li aria-current="page" className="truncate text-ink">{name}</li>
        </ol>
      </nav>

      <div className="mt-2 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="mx-auto max-w-lg lg:sticky lg:top-24 lg:max-w-[min(32rem,calc((100dvh-13rem)*0.8))]">
            <div className="aspect-[4/5] overflow-hidden rounded-xs">
              {view === 'pack' || !TEXTURES[product.category] ? <ProductArt product={product} sizes="(min-width: 1024px) 45vw, 100vw" priority /> : <Photo name={TEXTURES[product.category]} alt={textureAlt} priority className="h-full w-full" />}
            </div>
            {view === 'pack' && credit && (
              <p className="mt-2 text-xs text-stone">
                <a href={credit.source} target="_blank" rel="noreferrer" className="underline">{t('product.photoBy', { name: credit.author })}</a>
                {credit.license && (
                  <>{' · '}<a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="underline">{credit.license}</a></>
                )}
                {' · '}{t('product.packMayDiffer')}
              </p>
            )}
            <div className="mt-3 flex gap-2" role="group" aria-label={name}>
              {(TEXTURES[product.category] ? ['pack', 'texture'] : []).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} aria-label={v === 'pack' ? name : textureAlt}
                  className={`w-16 overflow-hidden rounded-xs border-2 transition-colors ${view === v ? 'border-forest' : 'border-transparent'}`}>
                  <span className="block aspect-square" aria-hidden="true">
                    {v === 'pack' ? <ProductArt product={product} className="object-cover!" /> : <Photo name={TEXTURES[product.category]} sizes="64px" className="h-full w-full" />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-sm">
            <Link to={`/shop?brand=${product.brand}`} className="font-bold hover:underline">{brand.name}</Link>
          </p>
          <h1 className="display-lg mt-2">{name}</h1>
          <p className="mt-3 flex items-baseline gap-3">
            <Price product={product} className="text-2xl font-semibold" />
            {product.size && <span className="text-sm text-stone">{sizeLabel(product, t)}</span>}
            <ShelfBadge product={product} className="self-center border border-line" />
          </p>
          {product.photoLargerSize && <p className="mt-1 text-sm">{t('product.photoLargerSize', { size: sizeLabel(product, t) })}</p>}
          <RateNote className="mt-1" />
          {L(product.description) && <p className="mt-4">{L(product.description)}</p>}
          {product.real && !product.added && <p className="mt-3 rounded-xs bg-sand p-3 text-xs">{t(product.brandPrice ? 'product.brandPriceNote' : 'product.realNote')}{!hasPhoto(product) && ` ${t('product.drawingNote')}`}</p>}
          {product.concerns.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {product.concerns.map((c) => (
                <li key={c}><Link to={`/shop?concern=${c}`} className="chip">{L(CONCERNS[c].label)}</Link></li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex items-center gap-2">
            <QuantityStepper value={qty} onChange={setQty} />
            <button type="button" className="btn btn-primary flex-1" disabled={product.soldOut} onClick={() => addToBag(product, qty)}>{t(product.soldOut ? 'common.soldOut' : 'common.addToBag')}</button>
            <FavoriteButton product={product} className="size-12! border border-line" />
          </div>
          {product.soldOut && <p className="mt-2 text-sm font-semibold text-clay">{t('product.soldOutNote')}</p>}
          {skincare && (inRitual ? (
            <Link to="/my-routine" className="btn btn-secondary mt-2 w-full"><Check size={16} aria-hidden="true" />{t('product.inRitual')}</Link>
          ) : (
            <button type="button" className="btn btn-secondary mt-2 w-full" onClick={addToRitual}>{t('product.addRitual')}</button>
          ))}

          <div className="mt-8 border-t border-line">
            <Section title={t('product.ingredients')} open>
              <dl className="space-y-2.5">
                {product.ingredients.map((i) => (
                  <div key={i}>
                    <dt className="font-bold">{L(INGREDIENTS[i].label)}</dt>
                    <dd className="text-stone">{L(INGREDIENTS[i].note)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-stone">{t(!product.ingredients.length ? 'product.ingredientsUnknown' : product.real ? 'product.ingredientsNoteReal' : 'product.ingredientsNote')}</p>
            </Section>
            <Section title={t('product.usage')}>
              <p>{L(product.usage)}</p>
            </Section>
            {skincare && (
              <>
                <Section title={t('product.placement')}><Placement product={product} /></Section>
                <Section title={t('product.concerns')}>
                  <p>{product.concerns.map((c) => L(CONCERNS[c].label)).join(' · ')}</p>
                  <p className="mt-3 font-bold">{t('product.skin')}</p>
                  <p>{product.skinTypes.map((s) => L(SKIN_TYPES[s])).join(' · ')}</p>
                </Section>
              </>
            )}
            <Section title={t('product.sensitivities')}>
              {product.sensitivities.length ? (
                <ul className="list-disc space-y-1 pl-5">{product.sensitivities.map((s) => <li key={s}>{L(SENSITIVITIES[s])}</li>)}</ul>
              ) : (
                <p>{t('product.noSensitivities')}</p>
              )}
            </Section>
            <Section title={`${t('product.origin')} · ${t('product.authenticity')}`}>
              <p><span className="font-bold">{t('product.origin')}: </span>{L(COUNTRIES[brand.country])}</p>
              <p className="mt-1"><span className="font-bold">{t('product.authenticity')}: </span>{t(product.verified ? 'product.verified' : product.real ? 'product.notVerifiedReal' : 'product.notVerified')}</p>
            </Section>
            <Section title={t('product.reviews')}>
              <ProductReviews key={product.id} product={product} />
            </Section>
          </div>
        </div>
      </div>

      {related.length > 0 && <Related products={related} />}

      {/* Phones and tablets: keep price and add-to-bag within thumb reach. */}
      <div className="sticky bottom-[var(--tabbar)] z-20 -mx-5 mt-8 flex items-center gap-3 border-t border-line bg-ivory px-5 py-2.5 md:-mx-10 md:px-10 lg:hidden">
        <p className="min-w-0 flex-1">
          <span className="block truncate text-xs text-stone">{name}</span>
          <Price product={product} className="block font-bold" />
        </p>
        <button type="button" className="btn btn-primary btn-sm px-6!" disabled={product.soldOut} onClick={() => addToBag(product, qty)} aria-label={`${t(product.soldOut ? 'common.soldOut' : 'common.addToBag')}: ${name}`}>{t(product.soldOut ? 'common.soldOut' : 'common.addToBag')}</button>
      </div>
    </div>
  );
}
