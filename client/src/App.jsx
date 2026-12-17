import { lazy, Suspense, useEffect } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Header, { MobileTabBar } from './components/Header';
import Footer from './components/Footer';
import Toasts from './components/Toasts';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Wishlist from './pages/Wishlist';
import { Contact, NotFound, StaticPage } from './pages/Static';
import { useApp } from './context/AppContext';

const AdminRoutes = lazy(() => import('./admin/AdminRoutes'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function StoreLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink">Skip to content</a>
      <Header />
      <main id="main" className="flex-1"><Outlet /></main>
      <Footer />
      {!pathname.startsWith('/product/') && <MobileTabBar />}
    </div>
  );
}

export default function App() {
  const { settings } = useApp();
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<div className="grid min-h-screen place-items-center"><div className="h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-brand" /></div>}><AdminRoutes /></Suspense>} />
        <Route element={settings === null ? <div className="grid min-h-screen place-items-center"><div className="h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-brand" /></div> : <StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="about" element={<StaticPage id="about" />} />
          <Route path="privacy" element={<StaticPage id="privacy" />} />
          <Route path="terms" element={<StaticPage id="terms" />} />
          <Route path="disclosure" element={<StaticPage id="disclosure" />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toasts />
    </>
  );
}
