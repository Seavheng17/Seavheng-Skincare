import { Star } from 'lucide-react';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';

export default function Stars({ value }) {
  const { t } = usePrefs();
  return (
    <span role="img" aria-label={t('product.stars', { n: value })} className="inline-flex gap-0.5 text-clay">
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} strokeWidth={1.5} aria-hidden="true" className={n <= value ? 'fill-current' : ''} />)}
    </span>
  );
}
