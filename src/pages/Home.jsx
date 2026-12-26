import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Moon, Sun } from 'lucide-react';
import Photo from '../components/common/Photo.jsx';
import ProductArt from '../components/products/ProductArt.jsx';
import { ProductGrid } from '../components/products/ProductCard.jsx';
import { RateNote } from '../components/common/Controls.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { MOTION_OK, gsap, useGSAP, useReturning, useReveal } from '../hooks/useMotion.js';
import { BRANDS, CATEGORIES, COLLECTIONS, CONCERNS } from '../data/taxonomy.js';

// Featured products are ones with real photos, so the home page shows no drawings.
const ESSENTIALS = ['roundlab-dokdo-cleanser', 'anua-heartleaf-toner', 'cosrx-snail-92-cream', 'boj-relief-sun'];
const MAKEUP = ['phka-lip-matte', 'bare-blush-powder', 'phka-lip-oil', 'bare-creamy-blush'];
// The product photo on each concern card. Each one must be listed for that concern in products.js.
const CONCERN_PRODUCTS = {
  acne: 'ordinary-salicylic', oily: 'boj-green-plum', dryness: 'roundlab-birch-cream',
  sensitive: 'cosrx-ceramide-cream', darkspots: 'anua-niacinamide-txa', sun: 'skin1004-sun-serum',
};
const MORNING = ['roundlab-dokdo-cleanser', 'cosrx-snail-92-cream', 'boj-relief-sun'];
const EVENING = ['skin1004-cleansing-oil', 'boj-glow-serum', 'boj-dynasty-cream'];

/** A full-width photograph with the message set over its lower edge. */
function Hero() {
  const { t } = usePrefs();
  const scope = useRef(null);
  const returning = useReturning();

  // Whole lines move, never letters or words: splitting Khmer text would break its stacked characters.
  useGSAP(() => {
    const media = gsap.matchMedia();
    if (!returning) {
      media.add(MOTION_OK, () => {
        gsap.timeline({ defaults: { ease: 'power2.out' } })
          .from('.hero-photo > img', { scale: 1.05, duration: 1.6 })
          .from('[data-hero]', { opacity: 0, y: 24, duration: 0.8, stagger: 0.09, clearProps: 'opacity,transform' }, 0.1);
      });
    }
    // Laptops only: tied to the scroll, this would stutter on phones.
    media.add(`${MOTION_OK} and (min-width: 1024px)`, () => {
      gsap.to('.hero-photo > img', {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: scope.current, start: 'top top+=80', end: 'bottom top', scrub: true },
      });
    });
  }, { scope });

  return (
    <section ref={scope} className="relative isolate bg-ivory lg:flex lg:min-h-[min(calc(100dvh-5rem),54rem)] lg:items-center">
      <Photo
        name="hero-products"
        alt={t('home.heroAlt')}
        priority
        large
        position="100% 72%"
        sizes="(min-width: 1024px) 100vw, 180vw"
        className="hero-photo aspect-[6/5] w-full sm:aspect-[16/10] lg:absolute! lg:inset-0 lg:-z-10 lg:aspect-auto lg:h-full"
        imgClassName="h-full w-full object-cover lg:object-[82%_72%]!"
      />
      <div className="container-page pt-8 pb-12 max-lg:text-center lg:w-full lg:py-20">
        <p data-hero className="text-sm font-semibold text-clay">
          <span lang="km">ស្បែក</span> — {t('meta.tagline')}
        </p>
        <h1 className="display-xl mt-3 max-w-3xl max-lg:mx-auto">
          {t('home.hero').map((line) => (
            <span key={line} data-hero className="block">{line}</span>
          ))}
        </h1>
        <p data-hero className="mt-4 max-w-md text-lg text-stone max-lg:mx-auto lg:max-w-sm">{t('home.heroSub')}</p>
        <div data-hero className="mt-6 flex flex-col gap-3 sm:flex-row sm:max-lg:justify-center lg:max-xl:w-56 lg:max-xl:flex-col">
          <Link to="/my-routine" className="btn btn-primary">
            {t('home.ctaRoutine')} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link to="/shop" className="btn btn-secondary">{t('home.ctaExplore')}</Link>
        </div>
        <p data-hero className="mt-4 text-xs text-stone">{t('home.heroNote')}</p>
      </div>
    </section>
  );
}

/** One card per concern, each showing a real product from the shop that is listed for it. */
function Concerns() {
  const { t, L } = usePrefs();
  const { products, byId } = useCatalog();

  return (
    <section aria-labelledby="concern-title" className="bg-olive py-16 lg:py-24">
      <div className="container-page">
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{t('home.concernEyebrow')}</p>
          <h2 id="concern-title" className="display-lg mt-2">{t('home.concernTitle')}</h2>
        </div>

        <ul className="mt-9 grid gap-3 md:grid-cols-2 lg:mt-12 lg:gap-5 xl:grid-cols-3">
          {Object.entries(CONCERNS).map(([id, c]) => {
            const n = products.filter((p) => p.concerns.includes(id)).length;
            const example = byId[CONCERN_PRODUCTS[id]];
            return (
              <li key={id} data-reveal>
                <Link to={`/shop?concern=${id}`} className="zoom-on-hover group flex h-full overflow-hidden rounded-sm bg-paper transition-shadow duration-300 hover:shadow-[0_18px_40px_-22px_rgb(23_39_31/0.45)]">
                  <span className="flex min-w-0 flex-1 flex-col p-5 lg:p-6">
                    <span className="display-md block font-display leading-tight">{L(c.label)}</span>
                    <span className="mt-2 block text-sm text-stone">{L(c.blurb)}</span>
                    <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold text-forest">
                      {n === 1 ? t('shop.countOne') : t('shop.countMany', { n })}
                      <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </span>
                  {example && (
                    <span className="relative w-[38%] shrink-0 overflow-hidden sm:w-[42%]" aria-hidden="true">
                      <span className="block aspect-[4/5]" />
                      <ProductArt product={example} alt="" className="zoom-target absolute inset-0 object-cover!" />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div data-reveal className="mt-10 flex flex-col items-center gap-4 text-center lg:mt-12">
          <h3 className="display-md">{t('home.lifeTitle')}</h3>
          <ul className="flex flex-wrap justify-center gap-2">
            {Object.entries(COLLECTIONS).map(([id, c]) => (
              <li key={id}>
                <Link to={`/shop?collection=${id}`} className="chip border-forest/30">{L(c.label)}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Essentials() {
  const { t } = usePrefs();
  const { byId } = useCatalog();
  const products = ESSENTIALS.map((id) => byId[id]).filter(Boolean);
  return (
    <section aria-labelledby="essentials-title" className="container-page pt-20 lg:pt-32">
      <div data-reveal className="mx-auto max-w-xl text-center">
        <p className="eyebrow">{t('home.essentialsEyebrow')}</p>
        <h2 id="essentials-title" className="display-lg mt-2">{t('home.essentialsTitle')}</h2>
        <p className="mt-3 text-stone">{t('home.essentialsBody')}</p>
        <Link to="/shop" className="link-line mt-3">{t('home.viewAll')}</Link>
      </div>
      <div className="mt-10">
        <ProductGrid products={products} reveal />
      </div>
      <p className="mt-6 text-xs text-stone">{t('common.demoCatalogue')}</p>
      <RateNote className="mt-1" />
    </section>
  );
}

/** Makeup by Cambodian brands, kept apart from the skincare picks above it. */
function KhmerMakeup() {
  const { t } = usePrefs();
  const { byId } = useCatalog();
  const products = MAKEUP.map((id) => byId[id]).filter(Boolean);
  return (
    <section aria-labelledby="makeup-title" className="mt-20 border-y border-line bg-paper py-16 lg:mt-32 lg:py-24">
      <div className="container-page">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div className="max-w-xl">
            <p className="eyebrow">{t('home.makeupEyebrow')}</p>
            <h2 id="makeup-title" className="display-lg mt-2">{t('home.makeupTitle')}</h2>
            <p className="mt-3 text-stone">{t('home.makeupBody')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['phka', 'bare'].map((id) => (
              <Link key={id} to={`/shop?brand=${id}`} className="btn btn-secondary">{t('home.makeupBrand', { name: BRANDS[id].name })}</Link>
            ))}
          </div>
        </div>
        <div className="mt-10">
          <ProductGrid products={products} reveal />
        </div>
        <Link to="/shop?category=makeup" className="link-line mt-8">{t('home.makeupAll')}</Link>
      </div>
    </section>
  );
}

/** Brand names as plain text links. No logos, and no claim of partnership. */
function Brands() {
  const { t } = usePrefs();
  const { products } = useCatalog();
  const count = (id) => products.filter((p) => p.brand === id).length;
  return (
    <section aria-labelledby="brands-title" className="container-page pt-20 lg:pt-32">
      <div data-reveal className="text-center">
        <p className="eyebrow">{t('home.brandsEyebrow')}</p>
        <h2 id="brands-title" className="display-lg mt-2">{t('home.brandsTitle')}</h2>
      </div>
      <ul data-reveal className="mt-8 grid grid-cols-2 gap-px border-y border-line bg-line lg:grid-cols-4">
        {Object.entries(BRANDS).map(([id, b]) => (
          <li key={id} className="bg-ivory last:odd:col-span-2 lg:last:odd:col-span-1">
            <Link to={`/shop?brand=${id}`} className="group flex min-h-28 flex-col items-center justify-center px-3 py-6 text-center transition-colors hover:bg-olive lg:min-h-36">
              <span lang="en" className="font-display text-2xl leading-tight lining-nums lg:text-[2.1rem]">{b.name}</span>
              <span className="mt-1 text-xs text-stone">{count(id) === 1 ? t('shop.countOne') : t('shop.countMany', { n: count(id) })}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-xs text-stone">{t('home.brandsNote')}</p>
    </section>
  );
}

/** Three numbered steps with their real product photos: sand for the morning, dark green for the evening. */
function RitualPanel({ title, icon: Icon, ids, night = false }) {
  const { t, L, money } = usePrefs();
  const { byId } = useCatalog();
  const steps = ids.map((id) => byId[id]).filter(Boolean);
  const total = steps.reduce((sum, p) => sum + p.price, 0);
  return (
    <div data-reveal className={`rounded-sm p-5 sm:p-8 xl:p-10 ${night ? 'on-dark bg-forest-deep text-ivory' : 'bg-sand'}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h3 className="display-md flex items-center gap-3">
          <Icon size={22} strokeWidth={1.4} aria-hidden="true" className={night ? 'text-champagne' : 'text-clay'} /> {title}
        </h3>
        <p className={`text-sm ${night ? 'text-ivory/80' : 'text-stone'}`}>{t('home.ritualSum', { n: steps.length, price: money(total) })}</p>
      </div>
      <ol className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
        {steps.map((p, i) => (
          <li key={p.id}>
            <Link to={`/product/${p.id}`} className="zoom-on-hover group block">
              <span className="block aspect-[4/5] overflow-hidden rounded-xs">
                <ProductArt product={p} alt="" className="zoom-target object-cover!" />
              </span>
              <span className={`mt-4 flex items-center gap-2 text-xs font-bold after:h-px after:flex-1 ${night ? 'text-champagne after:bg-ivory/20' : 'text-clay after:bg-forest/20'}`} aria-hidden="true">{i + 1}</span>
              <span className="mt-2 block text-sm font-semibold sm:text-base">{L(CATEGORIES[p.category].label)}</span>
              <span className={`mt-0.5 line-clamp-2 text-xs group-hover:underline sm:text-sm ${night ? 'text-ivory/75' : 'text-stone'}`}>{L(p.name)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RitualPreview() {
  const { t } = usePrefs();
  return (
    <section aria-labelledby="ritual-title" className="container-page pt-20 lg:pt-32">
      <div data-reveal className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{t('home.ritualEyebrow')}</p>
        <h2 id="ritual-title" className="display-lg mt-2">{t('home.ritualTitle')}</h2>
        <p className="mt-4 text-stone">{t('home.ritualBody')}</p>
      </div>
      <div className="mt-10 grid gap-3 lg:mt-12 lg:grid-cols-2 lg:gap-5">
        <RitualPanel title={t('home.ritualPreview')} icon={Sun} ids={MORNING} />
        <RitualPanel title={t('home.ritualPreviewNight')} icon={Moon} ids={EVENING} night />
      </div>
      <div data-reveal className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-col gap-x-8 gap-y-2.5 sm:flex-row sm:flex-wrap">
          {t('home.ritualPoints').map((point) => (
            <li key={point} className="flex gap-2.5 text-sm font-semibold">
              <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-clay" />
              {point}
            </li>
          ))}
        </ul>
        <Link to="/my-routine" className="btn btn-primary shrink-0">
          {t('home.ritualCta')} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = usePrefs();
  const scope = useRef(null);
  useDocumentTitle(t('meta.homeTitle'));
  useReveal(scope);
  return (
    <div ref={scope}>
      <Hero />
      <Concerns />
      <Essentials />
      <KhmerMakeup />
      <Brands />
      <RitualPreview />
    </div>
  );
}
