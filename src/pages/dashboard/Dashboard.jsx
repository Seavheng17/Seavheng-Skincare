import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { ChartNoAxesColumn, ExternalLink, LayoutDashboard, LogOut, MessageSquare, Package, Settings, ShoppingBag, Sparkles, Ticket, Users } from 'lucide-react';
import Logo from '../../components/layout/Logo.jsx';
import { ErrorBoundary, PageSkeleton } from '../../components/common/States.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { SECTIONS, SIGN_IN_ENDING, sectionsFor } from '../../data/roles.js';
import { Badge, Input, memberName } from './ui.jsx';
import Today from './Today.jsx';
import Orders from './Orders.jsx';
import Products from './Products.jsx';
import Reviews from './Reviews.jsx';
import Sales from './Sales.jsx';
import Coupons from './Coupons.jsx';
import RoutineSets from './RoutineSets.jsx';
import ShopSettings from './ShopSettings.jsx';
import Team from './Team.jsx';

const PAGES = {
  today: { icon: LayoutDashboard, Page: Today },
  orders: { icon: ShoppingBag, Page: Orders },
  products: { icon: Package, Page: Products },
  reviews: { icon: MessageSquare, Page: Reviews },
  sales: { icon: ChartNoAxesColumn, Page: Sales },
  coupons: { icon: Ticket, Page: Coupons },
  sets: { icon: Sparkles, Page: RoutineSets },
  settings: { icon: Settings, Page: ShopSettings },
  team: { icon: Users, Page: Team },
};

const pathOf = (section) => (section === 'today' ? '/dashboard' : `/dashboard/${section}`);

function LanguageButtons() {
  const { t, lang, setLang } = usePrefs();
  return (
    <div role="group" aria-label={t('nav.language')} className="flex rounded-full bg-olive p-1">
      {[['km', 'ខ្មែរ'], ['en', 'EN']].map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => setLang(code)} className="h-8 rounded-full px-3 text-xs font-bold text-forest aria-pressed:bg-forest aria-pressed:text-ivory">{label}</button>
      ))}
    </div>
  );
}

function Toast() {
  const { toast } = useUI();
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center">
      {toast && <p key={toast.id} className="page-enter rounded-full bg-ink px-5 py-2 text-center text-sm text-ivory shadow-lg">{toast.message}</p>}
    </div>
  );
}

/** Stands in for a real sign-in, and says plainly that it has no password. */
function SignIn() {
  const { t } = usePrefs();
  const { team, signIn } = useStore();
  const [name, setName] = useState('');
  const [error, setError] = useState(false);
  return (
    <main className="mx-auto w-full max-w-sm space-y-4 px-4 py-10">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="flex min-h-11 items-center text-forest" aria-label={t('nav.logo')}><Logo className="h-7" /></Link>
        <LanguageButtons />
      </div>
      <form noValidate className="space-y-3 rounded-[2rem] bg-olive p-5" onSubmit={(e) => { e.preventDefault(); setError(!signIn(name)); }}>
        <h1 className="text-2xl">{t('dashboard.signInTitle')}</h1>
        <Input label={t('dashboard.signInName')} error={error && t('dashboard.notStaff')} autoComplete="off" autoCapitalize="none" spellCheck={false} value={name} onChange={(e) => { setName(e.target.value); setError(false); }} />
        <button type="submit" className="btn btn-primary w-full">{t('dashboard.signIn')}</button>
      </form>
      <div className="space-y-2">
        <p className="text-center text-xs text-stone">{t('dashboard.demoAccounts')}</p>
        {team.map((m) => (
          <button key={m.id} type="button" onClick={() => signIn(m.id)} className="flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border border-line bg-paper px-4 text-left transition-colors hover:border-forest">
            <span className="min-w-0 text-sm break-all">{m.id}{SIGN_IN_ENDING}</span>
            <Badge>{t(`dashboard.roles.${m.role}.name`)}</Badge>
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-stone">{t('dashboard.gateNote')}</p>
    </main>
  );
}

const navItem = ({ isActive }) =>
  `flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors md:border-transparent ${
    isActive ? 'border-champagne bg-champagne text-ink' : 'border-line bg-paper text-forest md:bg-transparent md:text-ivory md:hover:bg-ivory/10'
  }`;

export default function Dashboard() {
  const { section = 'today' } = useParams();
  const { pathname } = useLocation();
  const { t } = usePrefs();
  const { status } = useCatalog();
  const { member, signOut } = useStore();
  const menu = useRef(null);
  const known = SECTIONS.includes(section);
  useDocumentTitle(member && known ? `${t(`dashboard.sections.${section}`)} · ${t('dashboard.title')}` : t('dashboard.title'));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, member?.id]);

  // On phones the menu scrolls sideways, so keep the open page's button in view.
  useEffect(() => {
    const active = menu.current?.querySelector('[aria-current="page"]');
    if (active) menu.current.scrollLeft = active.offsetLeft - (menu.current.clientWidth - active.clientWidth) / 2;
  });

  if (!member) return <div className="dash"><SignIn /></div>;

  const sections = sectionsFor(member.role);
  const open = sections.includes(section);
  const { Page } = PAGES[section] || {};
  const role = t(`dashboard.roles.${member.role}.name`);

  return (
    <div className="dash min-h-dvh md:grid md:grid-cols-[14rem_1fr]">
      <a href="#main" className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">{t('nav.skip')}</a>

      <aside className="sticky top-0 z-20 border-b border-line bg-ivory md:flex md:h-dvh md:flex-col md:overflow-y-auto md:border-0 md:bg-forest-deep md:text-ivory md:[&_:focus-visible]:outline-ivory">
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2 md:block md:pt-5 md:pb-3">
          <div>
            <Logo className="h-6 text-forest md:text-ivory md:[&_circle:last-child]:fill-champagne" />
            <p className="mt-1 text-xs text-stone md:text-ivory/75">{t('dashboard.title')}</p>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <LanguageButtons />
            <button type="button" onClick={signOut} aria-label={t('dashboard.signOut')} title={t('dashboard.signOut')} className="grid size-10 place-items-center rounded-full border border-line bg-paper text-forest"><LogOut size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <nav ref={menu} aria-label={t('dashboard.menu')} className="no-scrollbar relative flex gap-2 overflow-x-auto px-4 pt-1 pb-3 md:block md:space-y-1 md:overflow-visible md:px-2">
          {sections.map((s) => {
            const Icon = PAGES[s].icon;
            return <NavLink key={s} to={pathOf(s)} end className={navItem}><Icon size={18} aria-hidden="true" className="shrink-0" /> {t(`dashboard.sections.${s}`)}</NavLink>;
          })}
        </nav>
        <a href="/" target="_blank" rel="noreferrer" className="mx-2 mt-4 hidden min-h-10 items-center gap-2 rounded-full px-4 text-sm text-ivory/85 hover:bg-ivory/10 md:flex"><ExternalLink size={16} aria-hidden="true" /> {t('dashboard.viewShop')}</a>
      </aside>

      <div className="min-w-0">
        <header className="hidden items-center justify-end gap-3 border-b border-line px-6 py-3 md:flex">
          {member.name && <span className="min-w-0 truncate text-sm font-semibold text-forest">{member.name}</span>}
          <Badge tone="new">{role}</Badge>
          <LanguageButtons />
          <button type="button" onClick={signOut} className="chip bg-paper"><LogOut size={16} aria-hidden="true" /> {t('dashboard.signOut')}</button>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-4xl space-y-4 px-4 pt-5 pb-20 outline-none md:px-6">
          <div className="flex items-center justify-between gap-3 md:hidden">
            <p className="min-w-0 truncate text-sm text-stone">{member.name && `${member.name} · `}<span className="font-semibold">{role}</span></p>
            <a href="/" target="_blank" rel="noreferrer" className="chip shrink-0 bg-paper text-forest"><ExternalLink size={16} aria-hidden="true" /> {t('dashboard.viewShop')}</a>
          </div>
          <h1 className="text-3xl">{t(known ? `dashboard.sections.${section}` : 'notFound.title')}</h1>
          <ErrorBoundary key={pathname} t={t}>
            {!open ? <p role="alert" className="rounded-3xl bg-olive p-5">{t(known ? 'dashboard.noAccess' : 'notFound.body')}</p>
              : status !== 'ready' ? <PageSkeleton label={t('common.loading')} />
                : <div key={section} className="page-enter space-y-4"><Page /></div>}
          </ErrorBoundary>
        </main>
      </div>
      <Toast />
    </div>
  );
}
