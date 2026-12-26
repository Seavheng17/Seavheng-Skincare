import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function Legal({ kind }) {
  const { t } = usePrefs();
  useDocumentTitle(t(`legal.${kind}.title`));
  return (
    <article className="mx-auto w-full max-w-2xl px-5 pt-8 lg:pt-14">
      <h1 className="display-xl">{t(`legal.${kind}.title`)}</h1>
      <p className="mt-4 rounded-xs bg-sand p-4 text-sm">{t('legal.draft')}</p>
      {t(`legal.${kind}.sections`).map(([title, body]) => (
        <section key={title} className="mt-8">
          <h2 className="display-md">{title}</h2>
          <p className="mt-2">{body}</p>
        </section>
      ))}
    </article>
  );
}
