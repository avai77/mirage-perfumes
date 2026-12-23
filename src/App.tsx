/**
 * ROUTES + LAYOUT shared by all pages.
 * Each address is a normal one (site.kg/catalog). `npm run build` also writes
 * a ready HTML file for each of them, see tools/prerender.mjs.
 */
import { useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation, useParams, type RouteObject } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { usePageMeta } from './components/usePageMeta';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { replayEarlyTaps } from './lib/earlyTaps';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { ContactsPage } from './pages/ContactsPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { ErrorPage } from './pages/ErrorPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { FinderPage } from './pages/FinderPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PerfumePage } from './pages/PerfumePage';

/** `key={slug}` resets the page state (size, quantity) when moving to another perfume. */
function PerfumeRoute() {
  const { slug } = useParams();
  return <PerfumePage key={slug} />;
}

function Layout() {
  usePageMeta();
  useEffect(replayEarlyTaps, []); // the real buttons are on the page now
  const { pathname } = useLocation();
  return (
    <>
      {/* Lets keyboard users jump straight past the header */}
      <a href="#main" className="skip-link">Перейти к содержимому</a>
      <Header />
      <main id="main" tabIndex={-1} className={pathname === '/' ? 'main--home' : undefined}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
      <CartDrawer />
      {/* New page starts at the top, "Back" returns to where you were */}
      <ScrollRestoration />
    </>
  );
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        // If a page breaks, the header and footer stay and the customer can still write to the store
        errorElement: <ErrorPage />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/catalog', element: <CatalogPage /> },
          { path: '/perfume/:slug', element: <PerfumeRoute /> },
          { path: '/finder', element: <FinderPage /> },
          { path: '/favorites', element: <FavoritesPage /> },
          { path: '/cart', element: <CartPage /> },
          { path: '/delivery', element: <DeliveryPage /> },
          { path: '/contacts', element: <ContactsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
