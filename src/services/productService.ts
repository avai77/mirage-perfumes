/**
 * PRODUCT SERVICE
 * ------------------------------------------------------------------
 * The ONLY place where the site gets product data from.
 *
 * Today it reads the local list in data/products.ts.
 * When you connect a CRM (retailCRM, Bitrix24, amoCRM, your own API...),
 * change only the inside of these functions, e.g.:
 *
 *   export async function getProducts(): Promise<Product[]> {
 *     const res = await fetch('https://your-crm.example/api/products');
 *     const data = await res.json();
 *     return data.items.map(convertCrmProduct); // convert to our Product type
 *   }
 *
 * Every function is already `async` (returns a Promise), so pages are
 * written to "wait" for data. Switching to a real API won't change them.
 */
import { PRODUCTS } from '../data/products';
import type { Gender, Product, Vibe } from '../types/product';

/** Filters the catalog page can ask for. All are optional. */
export interface ProductFilters {
  brand?: string;
  gender?: Gender;
  vibe?: Vibe;
  /** Free-text search over brand, name and notes. */
  query?: string;
}

export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'name';

/** All products. */
export async function getProducts(): Promise<Product[]> {
  return PRODUCTS;
}

/** One product by its slug, or `undefined` if it doesn't exist. */
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return PRODUCTS.find((p) => p.slug === slug);
}

/** Sorted list of unique brand names (used for the brand strip and filters). */
export async function getBrands(): Promise<string[]> {
  return [...new Set(PRODUCTS.map((p) => p.brand))].sort((a, b) => a.localeCompare(b));
}

/* ---------- Helpers that work on any product list ---------- */

/** Lowest price among a product's bottle sizes. */
export function minPrice(product: Product): number {
  return Math.min(...product.variants.map((v) => v.price));
}

/** Applies filters in the browser. A CRM could do this on its server instead. */
export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const q = filters.query?.trim().toLowerCase();
  return products.filter((p) => {
    if (filters.brand && p.brand !== filters.brand) return false;
    if (filters.gender && p.gender !== filters.gender) return false;
    if (filters.vibe && !p.vibes.includes(filters.vibe)) return false;
    if (q) {
      // Search across brand, name and every note.
      const haystack = [
        p.brand,
        p.name,
        ...p.notes.top,
        ...p.notes.heart,
        ...p.notes.base,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortProducts(products: Product[], sort: SortOption): Product[] {
  const list = [...products]; // copy, never mutate the original array
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => minPrice(a) - minPrice(b));
    case 'price-desc':
      return list.sort((a, b) => minPrice(b) - minPrice(a));
    case 'name':
      return list.sort((a, b) => `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`));
    case 'popular':
    default:
      // Bestsellers first, then keep the original order.
      return list.sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller));
  }
}
