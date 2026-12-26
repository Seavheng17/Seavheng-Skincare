import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ClipboardList, Heart, House, Store, User } from 'lucide-react';
import Dialog, { DialogHeader } from '../common/Dialog.jsx';
import { CurrencySwitch, LanguageSwitch } from '../common/Controls.jsx';
import { PRIMARY_LINKS } from './Header.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';

const TABS = [
  { to: '/', key: 'nav.home', icon: House },
  { to: '/shop', key: 'nav.shop', icon: Store },
  { to: '/my-routine', key: 'nav.ritualShort', icon: ClipboardList },
  { to: '/favorites', key: 'nav.saved', icon: Heart },
  { to: '/account', key: 'nav.profile', icon: User },
];

export function MobileTabBar() {
  const { t } = usePrefs();
  return (
    <nav aria-label={t('nav.tabs')} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
      <ul className="grid h-16 grid-cols-5">
        {TABS.map(({ to, key, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex h-full flex-col items-center justify-center gap-0.5 text-[0.68rem] font-bold ${isActive ? 'text-forest' : 'text-stone'}`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200 ${isActive ? 'bg-olive' : ''}`}>
                    <Icon size={19} strokeWidth={isActive ? 2 : 1.5} aria-hidden="true" />
                  </span>
                  {t(key)}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileMenu() {
  const { t } = usePrefs();
  const { overlay, close } = useUI();
  const { pathname } = useLocation();
  const onClose = () => close('menu');

  useEffect(() => close('menu'), [pathname, close]);

  const links = [
    ...PRIMARY_LINKS,
    { to: '/favorites', key: 'nav.saved' },
    { to: '/contact', key: 'nav.contact' },
  ];

  return (
    <Dialog open={overlay === 'menu'} onClose={onClose} side="left" label={t('nav.menu')}>
      <DialogHeader title={t('nav.menu')} onClose={onClose} />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <ul>
          {links.map((l) => (
            <li key={l.to} className="border-b border-line">
              <Link to={l.to} onClick={onClose} className="display-md flex min-h-14 items-center font-display">
                {t(l.key)}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col items-start gap-3">
          <LanguageSwitch />
          <CurrencySwitch />
        </div>
      </div>
    </Dialog>
  );
}
