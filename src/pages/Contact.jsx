import { ChevronDown } from 'lucide-react';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useStore } from '../contexts/StoreContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { DELIVERY_OPTIONS } from '../data/config.js';

export default function Contact() {
  const { t, L, money } = usePrefs();
  const { shop } = useStore();
  useDocumentTitle(t('contact.eyebrow'));
  const channels = Object.entries(shop.contact).filter(([, value]) => value);
  const href = (key, value) => (key === 'email' ? `mailto:${value}` : key === 'phone' ? `tel:${value}` : value);
  const zones = [
    ['zonePP', DELIVERY_OPTIONS.phnomPenh],
    ['zoneProvince', DELIVERY_OPTIONS.province],
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-8 lg:pt-14">
      <p className="eyebrow">{t('contact.eyebrow')}</p>
      <h1 className="display-xl mt-3">{t('contact.title')}</h1>

      <section className="mt-10 rounded-sm bg-olive p-6" aria-labelledby="channels">
        <h2 id="channels" className="display-md">{t('contact.channelsTitle')}</h2>
        {channels.length ? (
          <ul className="mt-2">
            {channels.map(([key, value]) => (
              <li key={key}><a href={href(key, value)} rel="noreferrer" className="link-line wrap-anywhere">{t(`dashboard.settings.${key}`)}{['phone', 'email'].includes(key) && `: ${value}`}</a></li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm">{t('contact.none')}</p>
        )}
      </section>

      <section className="mt-12" aria-labelledby="faq">
        <h2 id="faq" className="display-lg">{t('contact.faqTitle')}</h2>
        <div className="mt-4 border-t border-forest">
          {t('contact.faq').map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex min-h-16 items-center justify-between gap-4 py-2 font-semibold">
                {q}
                <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-stone">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="delivery" className="scroll-mt-24 pt-12" aria-labelledby="delivery-title">
        <h2 id="delivery-title" className="display-lg">{t('contact.deliveryTitle')}</h2>
        <p className="mt-2 text-stone">{t('contact.deliveryBody')}</p>
        <table className="mt-5 w-full border-t border-forest text-left text-sm">
          <tbody>
            {zones.flatMap(([zone, options]) =>
              options.map((o) => (
                <tr key={o.id} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-3 font-semibold">
                    {t('checkout.methods')[o.id]}
                    <span className="block text-xs font-normal text-stone">{t(`contact.${zone}`)}</span>
                  </th>
                  <td className="py-3 pr-3">{L(o.days)}</td>
                  <td className="py-3 text-right font-bold tabular-nums">{money(o.fee)}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
