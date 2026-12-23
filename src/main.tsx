/**
 * Entry point in the browser: loads the catalog, then mounts the React app
 * into <div id="root">. Until then visitors see the ready-made HTML of the page.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom';
import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/manrope/wght.css';
import { routes } from './App';
import { StoreProvider } from './context/StoreProvider';
import { getProducts } from './services/productService';
import './styles/global.css';

// Links from the first version of the site looked like /#/catalog. Keep them working.
const isPreview = import.meta.env.MODE === 'preview';
if (!isPreview && location.hash.startsWith('#/')) {
  history.replaceState(null, '', location.hash.slice(1));
}

// `--mode preview` builds a copy that can be opened from any folder.
const router = isPreview ? createHashRouter(routes) : createBrowserRouter(routes);
const products = await getProducts();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider products={products}>
      <RouterProvider router={router} />
    </StoreProvider>
  </StrictMode>,
);
