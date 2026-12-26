import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Dialog from '../common/Dialog.jsx';
import ProductArt from '../products/ProductArt.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useCatalog } from '../../contexts/CatalogContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { BRANDS, CONCERNS } from '../../data/taxonomy.js';
import { searchProducts } from '../../utils/catalog.js';

export default function SearchOverlay() {
  const { t, L, money } = usePrefs();
  const { products } = useCatalog();
  const { overlay, close } = useUI();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const input = useRef(null);
  const isOpen = overlay === 'search';
  const onClose = () => close('search');

  useEffect(() => close('search'), [pathname, close]);
  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    // wait for showModal() in the dialog's own effect
    const id = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [isOpen]);

  const q = query.trim();
  const found = q ? searchProducts(products, q) : [];

  const submit = (e) => {
    e.preventDefault();
    onClose();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <Dialog open={isOpen} onClose={onClose} side="top" label={t('search.title')}>
      <div className="container-page flex min-h-0 flex-1 flex-col py-4">
        <form role="search" onSubmit={submit} className="flex items-center gap-2 border-b border-forest">
          <Search size={20} strokeWidth={1.5} aria-hidden="true" />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('shop.searchLabel')}
            className="min-h-14 w-full min-w-0 bg-transparent px-2 text-lg outline-offset-0"
            enterKeyHint="search"
          />
          <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label={t('common.close')}>
            <X size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </form>

        <div className="min-h-0 overflow-y-auto pt-5 pb-3" aria-live="polite">
          {!q && (
            <>
              <p className="eyebrow">{t('search.popular')}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {Object.entries(CONCERNS).map(([id, c]) => (
                  <li key={id}>
                    <Link to={`/shop?concern=${id}`} className="chip" onClick={onClose}>{L(c.label)}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          {q && !found.length && <p className="text-stone">{t('search.none', { q })}</p>}

          {found.length > 0 && (
            <>
              <p className="eyebrow">{t('search.products')}</p>
              <ul className="mt-2 grid gap-x-8 md:grid-cols-2">
                {found.slice(0, 6).map((p) => (
                  <li key={p.id} className="border-b border-line">
                    <Link to={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-4 py-3">
                      <span className="w-12 shrink-0 overflow-hidden rounded-xs" aria-hidden="true"><ProductArt product={p} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{L(p.name)}</span>
                        <span className="block text-xs text-stone">{BRANDS[p.brand].name}</span>
                      </span>
                      <span className="text-sm tabular-nums">{money(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to={`/shop?q=${encodeURIComponent(q)}`} onClick={onClose} className="link-line mt-2">{t('search.all')}</Link>
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}
