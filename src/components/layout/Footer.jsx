import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Logo from './Logo.jsx';
import { CurrencySwitch, LanguageSwitch } from '../common/Controls.jsx';
import { PRIMARY_LINKS } from './Header.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { MOTION_OK, gsap, useGSAP } from '../../hooks/useMotion.js';

gsap.registerPlugin(DrawSVGPlugin);

const contactLinks = (CONTACT) =>
  [
    CONTACT.email && { label: CONTACT.email, href: `mailto:${CONTACT.email}` },
    CONTACT.phone && { label: CONTACT.phone, href: `tel:${CONTACT.phone}` },
    CONTACT.telegram && { label: 'Telegram', href: CONTACT.telegram },
    CONTACT.facebook && { label: 'Facebook', href: CONTACT.facebook },
    CONTACT.instagram && { label: 'Instagram', href: CONTACT.instagram },
    CONTACT.tiktok && { label: 'TikTok', href: CONTACT.tiktok },
  ].filter(Boolean);

function Column({ title, links }) {
  return (
    <div>
      <h2 className="sr-only font-sans text-xs font-bold tracking-widest text-ivory/65 uppercase lg:not-sr-only">{title}</h2>
      <ul className="lg:mt-2">
        {links.map((l) => (
          <li key={l.to} className={l.legal ? 'hidden lg:block' : undefined}>
            <Link to={l.to} className="flex min-h-10 items-center text-sm text-ivory/90 hover:text-ivory hover:underline hover:underline-offset-4">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Phones and tablets get a short version: links side by side, currency beside the logo, privacy and terms in the last row, language left to the header. */
export default function Footer() {
  const { t } = usePrefs();
  const { shop } = useStore();
  const scope = useRef(null);
  const { status } = useCatalog();
  // The logo writes itself the first time the footer is seen. It waits for the page, which pushes the footer down.
  useGSAP(() => {
    if (status !== 'ready') return;
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.timeline({ scrollTrigger: { trigger: '.footer-logo', start: 'top 92%', once: true } })
        .from('.footer-logo :is(path, circle:not(:last-child))', { drawSVG: 0, duration: 0.8, stagger: 0.14, ease: 'power1.inOut' })
        .from('.footer-logo circle:last-child', { scale: 0, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2)' }, '-=0.15');
    });
  }, { scope, dependencies: [status] });
  const social = contactLinks(shop.contact);
  const legal = [
    { to: '/privacy', label: t('footer.privacy'), legal: true },
    { to: '/terms', label: t('footer.terms'), legal: true },
  ];
  // Remove this link if the shop does not want its dashboard to be public.
  const staff = <Link to="/dashboard" className="flex min-h-10 items-center text-ivory/90 underline underline-offset-4 lg:min-h-0">{t('footer.staff')}</Link>;
  return (
    <footer ref={scope} className="on-dark mt-16 bg-forest lg:mt-24 text-ivory">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-3 pt-6 pb-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10 lg:pt-16 lg:pb-8">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-4">
            <Logo className="footer-logo h-8 lg:h-9" />
            <div className="lg:hidden"><CurrencySwitch dark /></div>
          </div>
          <p className="mt-4 hidden font-display text-xl leading-snug lg:block">{t('meta.tagline')}</p>
          <p className="mt-2 hidden max-w-xs text-sm text-ivory/75 lg:block">{t('footer.about')}</p>
          {social.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-x-5 text-sm">
              {social.map((s) => <li key={s.href}><a href={s.href} rel="noreferrer" className="inline-flex min-h-10 items-center underline underline-offset-4">{s.label}</a></li>)}
            </ul>
          )}
        </div>
        <Column title={t('footer.explore')} links={PRIMARY_LINKS.map((l) => ({ to: l.to, label: t(l.key) }))} />
        <Column
          title={t('footer.help')}
          links={[
            { to: '/contact', label: t('footer.support') },
            { to: '/contact#delivery', label: t('footer.delivery') },
            ...legal,
          ]}
        />
        <div className="hidden lg:block">
          <h2 className="font-sans text-xs font-bold tracking-widest text-ivory/65 uppercase">{t('footer.preferences')}</h2>
          <div className="mt-4 flex flex-col items-start gap-3">
            <LanguageSwitch dark />
            <CurrencySwitch dark />
          </div>
        </div>
      </div>
      <div className="container-page">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ivory/20 pt-1 pb-4 text-xs text-ivory/70 lg:py-5">
          <p className="flex w-full gap-x-6 lg:hidden">
            {legal.map((l) => <Link key={l.to} to={l.to} className="flex min-h-10 items-center text-ivory/90 underline underline-offset-4">{l.label}</Link>)}
            {staff}
          </p>
          {shop.name && <p className="font-semibold text-ivory/90">{shop.name}</p>}
          <p>{t('footer.demo')}</p>
          <p>{t('footer.photos')}</p>
          <p className="hidden lg:block">{staff}</p>
        </div>
      </div>
    </footer>
  );
}
