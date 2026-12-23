/**
 * PRODUCT SERVICE
 * ------------------------------------------------------------------
 * The ONLY place where the site gets product data from.
 *
 * Today it reads the local list in data/products.ts.
 * When you connect a CRM (retailCRM, Bitrix24, amoCRM, your own API...),
 * change only the inside of getProducts(), e.g.:
 *
 *   export async function getProducts(): Promise<Product[]> {
 *     const res = await fetch('https://your-crm.example/api/products');
 *     const data = await res.json();
 *     return data.items.map(convertCrmProduct); // convert to our Product type
 *   }
 *
 * The list is loaded once when the site opens (src/main.tsx) and handed to
 * every page through useProducts(). Pages never load products themselves.
 */
import { PRODUCTS } from '../data/products';
import { lowestPrice } from '../lib/scent';
import { searchProducts } from '../lib/search';
import type { Gender, Product, Vibe } from '../types/product';

/** All products. */
export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
}

/* ---------- Helpers that work on any product list ---------- */

/** Unique brands with the number of perfumes, A to Z. */
export function brandsOf(products: Product[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
}

/** Filters the catalog page can ask for. All are optional. */
export interface ProductFilters {
  brands?: string[];
  gender?: Gender;
  vibe?: Vibe;
  /** Highest price in som. */
  maxPrice?: number;
  /** Free-text search over brand, name and notes. */
  query?: string;
}

export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'name';

/** Applies filters in the browser. A CRM could do this on its server instead. */
export function filterProducts(products: Product[], f: ProductFilters): Product[] {
  return searchProducts(products, f.query ?? '').filter(
    (p) =>
      (!f.brands?.length || f.brands.includes(p.brand)) &&
      (!f.gender || p.gender === f.gender) &&
      (!f.vibe || p.vibes.includes(f.vibe)) &&
      (!f.maxPrice || lowestPrice(p) <= f.maxPrice),
  );
}

export function sortProducts(products: Product[], sort: SortOption): Product[] {
  const list = [...products]; // copy, never change the original array
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => lowestPrice(a) - lowestPrice(b));
    case 'price-desc':
      return list.sort((a, b) => lowestPrice(b) - lowestPrice(a));
    case 'name':
      return list.sort((a, b) => `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`));
    default:
      // Bestsellers first, then keep the original order.
      return list.sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller));
  }
}
