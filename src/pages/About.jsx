import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Photo from '../components/common/Photo.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReveal } from '../hooks/useMotion.js';
import { BRANDS } from '../data/taxonomy.js';

const OFFER_LINKS = ['/shop', '/my-routine', '/contact'];

export default function About() {
  const { t } = usePrefs();
  const { products } = useCatalog();
  const scope = useRef(null);
  useDocumentTitle(t('nav.about'));
  useReveal(scope);
  return (
    <div ref={scope}>
      <header className="container-page grid gap-x-10 gap-y-5 pt-8 lg:grid-cols-12 lg:items-end lg:pt-16">
        <div className="lg:col-span-7">
          <p className="eyebrow">{t('about.eyebrow')}</p>
          <h1 className="display-xl mt-3">{t('about.title')}</h1>
        </div>
        <p className="max-w-xl text-lg text-stone lg:col-span-5">{t('about.lead')}</p>
      </header>

      <div className="container-page mt-10 lg:mt-14">
        <div className="grid gap-3 sm:aspect-[9/4] sm:grid-cols-12 sm:grid-rows-1 lg:gap-5">
          <Photo name="serum-linen" alt={t('about.imageAlt')} priority position="50% 63%" sizes="(min-width: 640px) 66vw, 100vw" className="aspect-[4/3] rounded-sm sm:col-span-8 sm:aspect-auto sm:h-full" />
          <Photo name="serum-shadow" alt={t('about.imageAlt2')} priority position="50% 45%" sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3] rounded-sm sm:col-span-4 sm:aspect-auto sm:h-full" />
        </div>
      </div>

      <section aria-labelledby="story" className="container-page grid gap-x-10 gap-y-5 pt-16 lg:grid-cols-12 lg:pt-28">
        <h2 id="story" data-reveal className="display-lg lg:col-span-5">{t('about.storyTitle')}</h2>
        <div data-reveal className="max-w-2xl space-y-4 text-stone lg:col-span-7">
          {t('about.story').map((p) => <p key={p}>{p}</p>)}
        </div>
      </section>

      <section aria-labelledby="offer" className="container-page pt-16 lg:pt-28">
        <h2 id="offer" data-reveal className="display-lg">{t('about.offerTitle')}</h2>
        <ul className="mt-8 grid gap-3 md:grid-cols-3 lg:gap-5">
          {t('about.offer').map(([title, body, cta], i) => (
            <li key={title} data-reveal className="flex flex-col rounded-sm bg-olive p-6 lg:p-8">
              <h3 className="display-md">{title}</h3>
              <p className="mt-3 mb-5 text-stone">{body}</p>
              <Link to={OFFER_LINKS[i]} className="group mt-auto flex min-h-10 items-center gap-2 text-sm font-semibold text-forest">
                {cta} <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="principles" className="on-dark mt-16 bg-forest-deep py-16 text-ivory lg:mt-28 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <h2 id="principles" data-reveal className="display-lg lg:col-span-4">{t('about.principlesTitle')}</h2>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {t('about.principles').map(([title, body]) => (
              <div key={title} data-reveal className="border-t border-ivory/25 pt-4">
                <dt className="display-md font-display">{title}</dt>
                <dd className="mt-2 text-ivory/80">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="brands" className="container-page pt-16 text-center lg:pt-24">
        <h2 id="brands" data-reveal className="display-lg">{t('about.brandsTitle', { n: products.length, b: Object.keys(BRANDS).length })}</h2>
        <ul data-reveal className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">
          {Object.entries(BRANDS).map(([id, b]) => (
            <li key={id}><Link to={`/shop?brand=${id}`} lang="en" className="flex min-h-11 items-center justify-center font-display text-xl text-forest hover:underline hover:underline-offset-4">{b.name}</Link></li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-stone">{t('home.brandsNote')}</p>
      </section>

      <section aria-labelledby="honest" className="container-page pt-16 lg:pt-24">
        <div data-reveal className="grid gap-x-10 gap-y-6 rounded-sm bg-sand p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <h2 id="honest" className="display-md">{t('about.honestTitle')}</h2>
            <p className="mt-3 text-sm">{t('about.honest')}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link to="/shop" className="btn btn-primary">{t('home.ctaExplore')} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
