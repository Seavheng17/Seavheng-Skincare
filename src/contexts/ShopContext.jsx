import { createContext, useContext, useMemo, useState } from 'react';
import { useCatalog } from './CatalogContext.jsx';
import { useStoredState } from '../hooks/useStoredState.js';
import { addItem, removeItem, setQty } from '../utils/cart.js';

/** Shopping state: bag, saved products, comparison and the last demo order. */
const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [storedItems, setItems] = useStoredState('cart', []);
  const [storedFavorites, setFavorites] = useStoredState('favorites', []);
  // Ignore saved ids whose product has left the catalogue.
  const { status, byId } = useCatalog();
  const ready = status === 'ready';
  const items = useMemo(() => (ready ? storedItems.filter((i) => byId[i.id]) : storedItems), [storedItems, ready, byId]);
  const favorites = useMemo(() => (ready ? storedFavorites.filter((id) => byId[id]) : storedFavorites), [storedFavorites, ready, byId]);
  const [lastOrder, setLastOrder] = useStoredState('lastOrder', null);
  const [coupon, setCoupon] = useStoredState('coupon', '');
  const [compare, setCompare] = useState([]);

  const value = useMemo(
    () => ({
      items,
      add: (id, qty = 1) => setItems((list) => addItem(list, id, qty)),
      setQty: (id, qty) => setItems((list) => setQty(list, id, qty)),
      remove: (id) => setItems((list) => removeItem(list, id)),
      emptyCart: () => setItems([]),
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: (id) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
      compare,
      toggleCompare: (id) =>
        setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 3 ? [...c, id] : c)),
      clearCompare: () => setCompare([]),
      coupon,
      setCoupon,
      lastOrder,
      setLastOrder,
      resetShop: () => {
        setItems([]);
        setFavorites([]);
        setLastOrder(null);
        setCoupon('');
        setCompare([]);
      },
    }),
    [items, favorites, compare, coupon, lastOrder, setItems, setFavorites, setCoupon, setLastOrder],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
