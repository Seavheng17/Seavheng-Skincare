import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { MobileMenu, MobileTabBar } from './MobileNav.jsx';
import CartDrawer from './CartDrawer.jsx';
import SearchOverlay from './SearchOverlay.jsx';
import Toast from './Toast.jsx';
import { ScrollTrigger } from '../../hooks/useMotion.js';
import { ErrorBoundary, PageSkeleton } from '../common/States.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';

// How far down each visited page was, so Back returns to the same place.
const positions = new Map();

/**
 * A new page starts at the top, or at the #section its link names. Back and
 * forward return to where the shopper was. Changes within one page that replace
 * the address (shop filters) or go back a step (checkout) are left alone.
 */
function useScrollOnNavigate(ready) {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const last = useRef(null);

  useEffect(() => {
    // Set through GSAP, which would otherwise put it back to 'auto' each time it measures the page.
    ScrollTrigger.clearScrollMemory('manual');
    return () => ScrollTrigger.clearScrollMemory('auto');
  }, []);

  useEffect(() => {
    if (!ready) return;
    const samePage = last.current === pathname;
    last.current = pathname;
    if (samePage && type !== 'PUSH') return;
    if (type === 'POP' && positions.has(key)) {
      window.scrollTo({ top: positions.get(key), behavior: 'instant' });
      return;
    }
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 60);
    return () => clearTimeout(timer);
  }, [pathname, hash, key, type, ready]);

  useEffect(() => {
    const save = () => positions.set(key, window.scrollY);
    if (ready) save();
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [key, ready]);
}

/** Pages change height after they open (photos, language, filters), so scroll animations measure again, never mid-scroll. */
function useFreshMeasurements(main) {
  useEffect(() => {
    const observer = new ResizeObserver(() => ScrollTrigger.getAll().length && ScrollTrigger.refresh(true));
    observer.observe(main.current);
    return () => observer.disconnect();
  }, [main]);
}

export default function Layout() {
  const { t, lang } = usePrefs();
  const { announcement } = useStore().shop;
  const banner = announcement[lang] || announcement.en || announcement.km;
  const { status, reload } = useCatalog();
  const { pathname } = useLocation();
  const main = useRef(null);
  useScrollOnNavigate(status === 'ready');
  useFreshMeasurements(main);

  return (
    <div className="flex min-h-dvh flex-col pb-[var(--tabbar)]">
      <a href="#main" className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">{t('nav.skip')}</a>
      {banner && <p className="bg-forest-deep px-5 py-2 text-center text-xs font-semibold text-ivory">{banner}</p>}
      <Header />
      <main ref={main} id="main" tabIndex={-1} className="flex-1 scroll-mt-20 outline-none">
        <ErrorBoundary key={pathname} t={t}>
          {status === 'loading' && <PageSkeleton label={t('common.loading')} />}
          {status === 'error' && (
            <div className="container-page py-20 text-center">
              <p>{t('common.errorBody')}</p>
              <button type="button" className="btn btn-primary mt-4" onClick={reload}>{t('common.retry')}</button>
            </div>
          )}
          {status === 'ready' && (
            <Suspense fallback={<PageSkeleton label={t('common.loading')} />}>
              <div key={pathname} className="page-enter">
                <Outlet />
              </div>
            </Suspense>
          )}
        </ErrorBoundary>
      </main>
      <Footer />
      <MobileTabBar />
      <MobileMenu />
      <CartDrawer />
      <SearchOverlay />
      <Toast />
    </div>
  );
}
