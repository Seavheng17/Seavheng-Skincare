import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Dialog, { DialogHeader } from '../components/common/Dialog.jsx';
import { CurrencySwitch, LanguageSwitch } from '../components/common/Controls.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useStore } from '../contexts/StoreContext.jsx';
import { useRoutine } from '../contexts/RoutineContext.jsx';
import { useUI } from '../contexts/UIContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { stepCount } from '../utils/routine.js';

function Row({ to, title, detail }) {
  return (
    <li className="border-b border-line">
      <Link to={to} className="group flex min-h-18 items-center justify-between gap-4 py-3">
        <span>
          <span className="block font-semibold group-hover:underline">{title}</span>
          <span className="block text-sm text-stone">{detail}</span>
        </span>
        <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-forest" />
      </Link>
    </li>
  );
}

export default function Account() {
  const { t, money } = usePrefs();
  const { favorites, lastOrder, resetShop } = useShop();
  const { clearOrders } = useStore();
  const { routine, resetRoutine } = useRoutine();
  const { notify } = useUI();
  const [confirm, setConfirm] = useState(false);
  useDocumentTitle(t('account.title'));

  const clear = () => {
    resetShop();
    clearOrders();
    resetRoutine();
    setConfirm(false);
    notify(t('account.cleared'));
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-8">
      <h1 className="display-xl">{t('account.title')}</h1>
      <p className="mt-3 text-stone">{t('account.guest')}</p>
      <p className="text-sm text-stone">{t('account.soon')}</p>

      <Link to="/my-routine" className="on-dark mt-8 flex items-center justify-between gap-4 rounded-sm bg-forest p-6 text-ivory">
        <span>
          <span className="block font-display text-2xl [:lang(km)_&]:text-2xl">{t('account.ritual')}</span>
          <span className="block text-sm text-ivory/75">{stepCount(routine) ? t('account.ritualBody', { n: stepCount(routine) }) : t('account.ritualNone')}</span>
        </span>
        <span className="btn btn-light btn-sm shrink-0">{t(routine ? 'account.open' : 'account.start')}</span>
      </Link>

      <ul className="mt-4">
        <Row to="/favorites" title={t('account.saved')} detail={t('account.savedBody', { n: favorites.length })} />
        <Row to="/order-confirmation" title={t('account.order')} detail={lastOrder ? `${lastOrder.ref} · ${money(lastOrder.totals.total)}` : t('account.orderNone')} />
      </ul>

      <h2 className="display-md mt-12">{t('account.preferences')}</h2>
      <div className="mt-4 flex flex-wrap gap-6">
        <div><p className="field-label">{t('nav.language')}</p><LanguageSwitch /></div>
        <div><p className="field-label">{t('nav.currency')}</p><CurrencySwitch /></div>
      </div>

      <h2 className="display-md mt-12">{t('account.help')}</h2>
      <ul className="mt-2">
        <Row to="/about" title={t('nav.about')} detail={t('meta.tagline')} />
        <Row to="/contact" title={t('footer.support')} detail={t('contact.faqTitle')} />
        <Row to="/dashboard" title={t('account.dashboard')} detail={t('account.dashboardBody')} />
      </ul>

      <h2 className="display-md mt-12">{t('account.clearTitle')}</h2>
      <p className="mt-2 text-sm text-stone">{t('account.clearBody')}</p>
      <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => setConfirm(true)}>{t('account.clear')}</button>

      <Dialog open={confirm} onClose={() => setConfirm(false)} label={t('account.confirmTitle')} className="max-w-md!">
        <DialogHeader title={t('account.confirmTitle')} onClose={() => setConfirm(false)} />
        <div className="p-5">
          <p>{t('account.confirmBody')}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setConfirm(false)}>{t('common.cancel')}</button>
            <button type="button" className="btn btn-primary" onClick={clear}>{t('account.confirm')}</button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
