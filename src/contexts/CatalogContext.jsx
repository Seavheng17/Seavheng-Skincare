import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { listProducts } from '../services/catalogService.js';
import { addedProduct } from '../data/products.js';
import { applyChange } from '../utils/store.js';
import { useStore } from './StoreContext.jsx';

const CatalogContext = createContext(null);

const index = (list) => Object.fromEntries(list.map((p) => [p.id, p]));

export function CatalogProvider({ children }) {
  const { changes } = useStore();
  const [state, setState] = useState({ status: 'loading', products: [] });

  const load = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }));
    listProducts()
      .then((products) => setState({ status: 'ready', products }))
      .catch(() => setState({ status: 'error', products: [] }));
  }, []);

  useEffect(load, [load]);

  /** `products`/`byId`: what shoppers see. `all`/`allById`: hidden ones too. `original`: before any dashboard change. */
  const value = useMemo(() => {
    const added = Object.keys(changes).filter((id) => changes[id].added).map(addedProduct);
    const listed = [...added, ...state.products];
    const all = listed.map((p) => applyChange(p, changes[p.id]));
    const products = all.filter((p) => !p.hidden);
    return { status: state.status, products, byId: index(products), all, allById: index(all), original: index(listed), reload: load };
  }, [state, changes, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
