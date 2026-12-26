import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductGrid } from '../components/products/ProductCard.jsx';
import { RateNote } from '../components/common/Controls.jsx';
import { EmptyState } from '../components/common/States.jsx';
import { usePrefs } from '../contexts/PreferencesContext.jsx';
import { useCatalog } from '../contexts/CatalogContext.jsx';
import { useShop } from '../contexts/ShopContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function Favorites() {
  const { t } = usePrefs();
  const { byId } = useCatalog();
  const { favorites } = useShop();
  useDocumentTitle(t('favorites.title'));
  const products = favorites.map((id) => byId[id]).filter(Boolean);

  return (
    <div className="container-page pt-6 lg:pt-10">
      <h1 className="display-xl">{t('favorites.title')}</h1>
      <p className="mt-2 text-stone">{t('favorites.intro')}</p>
      {products.length ? (
        <div className="mt-8">
          <ProductGrid products={products} headingLevel="h2" />
          <RateNote className="mt-6" />
        </div>
      ) : (
        <EmptyState headingLevel="h2" icon={Heart} title={t('favorites.emptyTitle')} body={t('favorites.emptyBody')}>
          <Link to="/shop" className="btn btn-primary">{t('favorites.browse')}</Link>
        </EmptyState>
      )}
    </div>
  );
}
