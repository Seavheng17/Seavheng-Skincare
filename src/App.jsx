import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import { PreferencesProvider } from './contexts/PreferencesContext.jsx';
import { StoreProvider } from './contexts/StoreContext.jsx';
import { CatalogProvider } from './contexts/CatalogContext.jsx';
import { ShopProvider } from './contexts/ShopContext.jsx';
import { RoutineProvider } from './contexts/RoutineContext.jsx';
import { UIProvider } from './contexts/UIContext.jsx';

const Shop = lazy(() => import('./pages/Shop.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Ritual = lazy(() => import('./pages/Ritual.jsx'));
const Favorites = lazy(() => import('./pages/Favorites.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Confirmation = lazy(() => import('./pages/Confirmation.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Legal = lazy(() => import('./pages/Legal.jsx'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <PreferencesProvider>
      <StoreProvider>
        <CatalogProvider>
          <ShopProvider>
            <RoutineProvider>
              <UIProvider>
                <BrowserRouter>
                  <Routes>
                    <Route path="dashboard/:section?" element={<Suspense fallback={null}><Dashboard /></Suspense>} />
                    <Route element={<Layout />}>
                      <Route index element={<Home />} />
                      <Route path="shop" element={<Shop />} />
                      <Route path="product/:id" element={<Product />} />
                      <Route path="my-routine" element={<Ritual />} />
                      <Route path="favorites" element={<Favorites />} />
                      <Route path="cart" element={<Cart />} />
                      <Route path="checkout" element={<Checkout />} />
                      <Route path="order-confirmation" element={<Confirmation />} />
                      <Route path="account" element={<Account />} />
                      <Route path="about" element={<About />} />
                      <Route path="contact" element={<Contact />} />
                      <Route path="privacy" element={<Legal kind="privacy" />} />
                      <Route path="terms" element={<Legal kind="terms" />} />
                      <Route path="*" element={<NotFound />} />
                    </Route>
                  </Routes>
                </BrowserRouter>
              </UIProvider>
            </RoutineProvider>
          </ShopProvider>
        </CatalogProvider>
      </StoreProvider>
    </PreferencesProvider>
  );
}
