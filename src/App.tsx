/**
 * APP: routing + layout shared by all pages.
 *
 * We use HashRouter, so addresses look like site.kg/#/catalog.
 * It works on ANY static hosting with zero server setup.
 * If you later host on Netlify/Vercel and want clean addresses
 * (site.kg/catalog), switch HashRouter -> BrowserRouter in main.tsx
 * and add a "rewrite all paths to /index.html" rule on the host.
 */
import { Route, Routes, useParams } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ScrollManager } from './components/ScrollManager';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactsPage } from './pages/ContactsPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PerfumePage } from './pages/PerfumePage';

/** `key={slug}` resets the page state (size, quantity) when moving to another perfume. */
function PerfumeRoute() {
  const { slug } = useParams();
  return <PerfumePage key={slug} />;
}

export default function App() {
  return (
    <>
      {/* Lets keyboard users jump straight past the header */}
      <a href="#main" className="skip-link">Перейти к содержимому</a>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/perfume/:slug" element={<PerfumeRoute />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
