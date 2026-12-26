import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import Logo from './Logo.jsx';
import { LanguageSwitch } from '../common/Controls.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useShop } from '../../contexts/ShopContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';

export const PRIMARY_LINKS = [
  { to: '/shop', key: 'nav.shop' },
  { to: '/my-routine', key: 'nav.ritual' },
  { to: '/about', key: 'nav.about' },
];

export default function Header() {
  const { t } = usePrefs();
  const { items } = useShop();
  const { open } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const count = items.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-30 border-b bg-ivory transition-colors duration-200 ${scrolled ? 'border-line' : 'border-transparent'}`}>
      <div className="container-page flex h-16 items-center gap-1 lg:h-20">
        <button type="button" className="icon-btn -ml-3 lg:hidden" onClick={() => open('menu')} aria-label={t('nav.menu')}>
          <Menu size={21} strokeWidth={1.5} aria-hidden="true" />
        </button>

        <Link to="/" className="mr-auto flex min-h-11 items-center text-forest lg:mr-12" aria-label={t('nav.logo')}>
          <Logo className="h-6 lg:h-7" />
        </Link>

        <nav aria-label={t('nav.main')} className="mr-auto hidden lg:block">
          <ul className="flex gap-9">
            {PRIMARY_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    `relative flex min-h-11 items-center text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left after:bg-forest after:transition-transform after:duration-300 ${
                      isActive ? 'text-forest after:scale-x-100' : 'text-ink/80 after:scale-x-0 hover:text-forest hover:after:scale-x-100'
                    }`
                  }
                >
                  {t(l.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mr-1 max-[22.5rem]:hidden">
          <LanguageSwitch />
        </div>
        <button type="button" className="icon-btn" onClick={() => open('search')} aria-label={t('nav.search')}>
          <Search size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <Link to="/favorites" className="icon-btn max-lg:hidden!" aria-label={t('nav.saved')}>
          <Heart size={20} strokeWidth={1.5} aria-hidden="true" />
        </Link>
        <Link to="/account" className="icon-btn max-lg:hidden!" aria-label={t('nav.account')}>
          <User size={20} strokeWidth={1.5} aria-hidden="true" />
        </Link>
        <button type="button" className="icon-btn relative -mr-2" onClick={() => open('cart')} aria-label={count ? t('nav.bagCount', { n: count }) : t('nav.bag')}>
          <ShoppingBag size={20} strokeWidth={1.5} aria-hidden="true" />
          {count > 0 && (
            <span className="absolute top-1 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-clay px-1 text-[0.65rem] font-bold text-ivory" aria-hidden="true">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
