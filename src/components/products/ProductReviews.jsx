import { useState } from 'react';
import { Star } from 'lucide-react';
import Stars from './Stars.jsx';
import { usePrefs } from '../../contexts/PreferencesContext.jsx';
import { useStore } from '../../contexts/StoreContext.jsx';
import { useUI } from '../../contexts/UIContext.jsx';
import { canReview } from '../../utils/store.js';

/** Approved reviews, and a form for someone whose order with this product is completed. */
export default function ProductReviews({ product }) {
  const { t } = usePrefs();
  const { orders, reviews, addReview } = useStore();
  const { notify } = useUI();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState(false);
  const shown = reviews.filter((r) => r.productId === product.id && r.status === 'approved');

  const send = (event) => {
    event.preventDefault();
    if (!rating || text.trim().length < 10) return setError(true);
    addReview({ productId: product.id, rating, text: text.trim() });
    notify(t('product.reviewSent'));
  };

  return (
    <>
      {shown.length ? (
        <ul className="space-y-4">
          {shown.map((r) => (
            <li key={r.id}>
              <Stars value={r.rating} />
              <p className="mt-1 wrap-anywhere whitespace-pre-line">{r.text}</p>
              <p className="mt-1 text-xs text-stone">{t('product.demoReview')}</p>
            </li>
          ))}
        </ul>
      ) : <p className="text-stone">{t('product.noReviews')}</p>}

      {canReview(product.id, orders, reviews) && (
        <form noValidate onSubmit={send} className="mt-5 rounded-xs bg-sand p-4">
          <p className="font-bold">{t('product.writeReview')}</p>
          <fieldset className="mt-3">
            <legend className="field-label">{t('product.rating')}</legend>
            <div className="-ml-2.5 flex text-clay">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="icon-btn has-focus-visible:outline-2 has-focus-visible:outline-clay">
                  <input type="radio" name={`rating-${product.id}`} className="sr-only" checked={rating === n} onChange={() => { setRating(n); setError(false); }} />
                  <Star size={24} strokeWidth={1.4} aria-hidden="true" className={n <= rating ? 'fill-current' : ''} />
                  <span className="sr-only">{t('product.stars', { n })}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor="review-text" className="field-label mt-3">{t('product.reviewText')}</label>
          <textarea id="review-text" rows={3} maxLength={500} className="field" value={text} aria-invalid={error} aria-describedby={error ? 'review-hint review-error' : 'review-hint'} onChange={(e) => { setText(e.target.value); setError(false); }} />
          <p id="review-hint" className="text-xs text-stone">{t('product.reviewHint')}</p>
          {error && <p id="review-error" role="alert" className="mt-1 text-xs font-semibold text-error">{t('product.reviewError')}</p>}
          <button type="submit" className="btn btn-primary btn-sm mt-3">{t('product.sendReview')}</button>
        </form>
      )}
    </>
  );
}
