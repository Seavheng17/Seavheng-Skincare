import { useShop } from '../contexts/ShopContext.jsx';
import { useUI } from '../contexts/UIContext.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';

/** One-action add to bag with a confirmation that does not interrupt browsing. */
export function useAddToBag() {
  const { add } = useShop();
  const { notify, open } = useUI();
  const { t, L } = usePrefs();
  return (product, qty = 1) => {
    if (product.soldOut) return;
    add(product.id, qty);
    notify(t('common.addedToBag', { name: L(product.name) }), { label: t('cart.viewBag'), run: () => open('cart') });
  };
}
