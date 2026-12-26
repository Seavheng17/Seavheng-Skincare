import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  const { t } = usePrefs();
  useDocumentTitle(t('notFound.title'));
  return (
    <EmptyState title={t('notFound.title')} body={t('notFound.body')}>
      <Link to="/" className="btn btn-primary">{t('notFound.home')}</Link>
    </EmptyState>
  );
}
