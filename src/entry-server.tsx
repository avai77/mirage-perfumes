/**
 * Used only by `npm run build` (tools/prerender.mjs), never in the browser:
 * turns a page address into finished HTML.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider, type StaticHandlerContext } from 'react-router-dom';
import { routes } from './App';
import { StoreProvider } from './context/StoreProvider';
import { SITE } from './config/site';
import { allNotes, familyOf } from './lib/scent';
import { absolute, pageMeta } from './lib/seo';
import { getProducts } from './services/productService';
import type { Product } from './types/product';

export { absolute, getProducts, pageMeta, SITE };

export async function renderPage(path: string, products: Product[]): Promise<string> {
  const { query, dataRoutes } = createStaticHandler(routes);
  const context = (await query(new Request(`http://localhost${path}`))) as StaticHandlerContext;
  return renderToString(
    <StrictMode>
      <StoreProvider products={products}>
        <StaticRouterProvider router={createStaticRouter(dataRoutes, context)} context={context} hydrate={false} />
      </StoreProvider>
    </StrictMode>,
  );
}

/** Catches typical mistakes in the product list before they reach the site. */
export function checkProducts(products: Product[], fileExists: (publicPath: string) => boolean) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  for (const p of products) {
    for (const key of [`id ${p.id}`, `slug ${p.slug}`]) {
      if (seen.has(key)) errors.push(`${p.brand} ${p.name}: ${key} is used twice`);
      seen.add(key);
    }
    if (!/^[a-z0-9-]+$/.test(p.slug)) errors.push(`${p.slug}: a slug may only have a-z, 0-9 and "-"`);
    if (!p.variants.length) errors.push(`${p.slug}: needs at least one size in "variants"`);
    for (const v of p.variants) if (!(v.price > 0)) errors.push(`${p.slug}: ${v.volumeMl} ml has no price`);
    const file = p.image ?? `/bottles/${p.illustration ?? 'default'}.webp`;
    if (file.startsWith('/') && !fileExists(file)) errors.push(`${p.slug}: picture public${file} not found`);
    for (const n of allNotes(p)) if (!familyOf(n)) warnings.push(`note "${n}" (${p.slug}) has no family in src/lib/scent.ts`);
  }
  return { errors, warnings };
}
