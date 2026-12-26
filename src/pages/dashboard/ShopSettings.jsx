import { useState } from 'react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { PAYMENT_METHODS } from '../../data/config.js';
import { cleanContact } from '../../utils/store.js';
import { Card, ChipSet, ConfirmButton, Input } from './ui.jsx';

const FIELDS = {
  phone: { type: 'tel', inputMode: 'tel' },
  email: { type: 'email', inputMode: 'email', autoCapitalize: 'none' },
  telegram: { example: '@yourshop' },
  facebook: { example: 'yourshop' },
  instagram: { example: '@yourshop' },
  tiktok: { example: '@yourshop' },
};

function Form() {
  const { t } = usePrefs();
  const { shop, saveSettings } = useStore();
  const { notify } = useUI();
  const [draft, setDraft] = useState({ name: shop.name, ...Object.fromEntries(Object.keys(FIELDS).map((k) => [k, shop.contact[k] || ''])), en: shop.announcement.en, km: shop.announcement.km, payments: shop.payments });
  const [errors, setErrors] = useState({});
  const set = (key, value) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const bind = (key) => ({ value: draft[key], error: errors[key], onChange: (e) => set(key, e.target.value) });

  const save = (event) => {
    event.preventDefault();
    const contact = {};
    const found = {};
    for (const key of Object.keys(FIELDS)) {
      contact[key] = cleanContact(key, draft[key]);
      if (contact[key] === null) found[key] = t(`dashboard.settings.errors.${FIELDS[key].example ? 'link' : key}`);
    }
    if (!draft.payments.length) found.payments = t('dashboard.settings.errors.payments');
    setErrors(found);
    if (Object.keys(found).length) {
      notify(Object.values(found)[0]);
      return;
    }
    const [name, en, km] = [draft.name, draft.en, draft.km].map((s) => s.trim());
    saveSettings({ name, contact, announcement: { en, km }, payments: draft.payments });
    setDraft({ name, ...contact, en, km, payments: draft.payments });
    notify(t('dashboard.saved'));
  };

  return (
    <form noValidate onSubmit={save} className="space-y-4">
      <Card>
        <div className="grid items-start gap-3 lg:grid-cols-2">
          <Input className="lg:col-span-2" label={t('dashboard.settings.name')} hint={t('dashboard.settings.nameHint')} maxLength={40} {...bind('name')} />
          {Object.entries(FIELDS).map(([key, { example, ...props }]) => (
            <Input key={key} label={t(`dashboard.settings.${key}`)} hint={example && t('dashboard.settings.linkHint', { a: example })} autoComplete="off" spellCheck={false} {...bind(key)} {...props} />
          ))}
        </div>
      </Card>
      <Card>
        <div className="space-y-3">
          <Input as="textarea" rows={2} maxLength={120} label={t('dashboard.settings.bannerEn')} {...bind('en')} />
          <Input as="textarea" rows={2} maxLength={120} lang="km" label={t('dashboard.settings.bannerKm')} hint={t('dashboard.settings.bannerHint')} {...bind('km')} />
        </div>
      </Card>
      <Card>
        <ChipSet legend={t('dashboard.settings.payment')} hint={t('dashboard.settings.paymentHint')} error={errors.payments} value={draft.payments}
          onChange={(v) => set('payments', PAYMENT_METHODS.filter((p) => v.includes(p)))} options={PAYMENT_METHODS.map((p) => [p, t(`checkout.pay.${p}`)[0]])} />
      </Card>
      <button type="submit" className="btn btn-primary w-full">{t('common.save')}</button>
    </form>
  );
}

export default function ShopSettings() {
  const { t } = usePrefs();
  const { allowed, resetStore } = useStore();
  const { notify } = useUI();
  const [version, setVersion] = useState(0);
  const reset = () => {
    resetStore();
    setVersion(version + 1); // start the form again from the emptied settings
    notify(t('dashboard.settings.resetDone'));
  };

  return (
    <>
      <p className="text-sm">{t('dashboard.settings.intro')}</p>
      <Form key={version} />
      {allowed('reset') && (
        <Card title={t('dashboard.settings.resetTitle')}>
          <p className="mb-3 text-sm text-stone">{t('dashboard.settings.resetBody')}</p>
          <ConfirmButton onConfirm={reset}>{t('dashboard.settings.reset')}</ConfirmButton>
        </Card>
      )}
    </>
  );
}
