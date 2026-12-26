import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Dialog, { DialogHeader } from '../common/Dialog.jsx';
import { RateNote } from '../common/Controls.jsx';
import CartLines, { CheckoutLink, useCartSummary } from '../checkout/CartLines.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';

export default function CartDrawer() {
  const { t, money } = usePrefs();
  const { overlay, close } = useUI();
  const { lines, totals, blocked } = useCartSummary();
  const { pathname } = useLocation();
  const onClose = () => close('cart');

  useEffect(() => close('cart'), [pathname, close]);

  return (
    <Dialog open={overlay === 'cart'} onClose={onClose} side="right" label={t('cart.title')}>
      <DialogHeader title={t('cart.title')} onClose={onClose} />
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <p className="display-md font-display">{t('cart.emptyTitle')}</p>
          <p className="mt-2 text-sm text-stone">{t('cart.emptyBody')}</p>
          <Link to="/shop" onClick={onClose} className="btn btn-primary mt-6">{t('cart.browse')}</Link>
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <CartLines lines={lines} onNavigate={onClose} />
          </div>
          <div className="shrink-0 border-t border-line px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="flex justify-between font-semibold">
              <span>{t('cart.subtotal')}</span>
              <span className="tabular-nums">{money(totals.subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-stone">{t('cart.delivery')}: {t('cart.deliveryLater')}</p>
            <RateNote className="mt-1" />
            <CheckoutLink blocked={blocked} onClick={onClose} className="mt-4" />
            <Link to="/cart" onClick={onClose} className="btn btn-secondary mt-2 w-full">{t('cart.viewBag')}</Link>
          </div>
        </>
      )}
    </Dialog>
  );
}
