/**
 * Data types for the catalog.
 * ------------------------------------------------------------------
 * These types describe the shape of a product. When a CRM is added
 * later, its API answer just has to be converted into this shape
 * (see services/productService.ts) and the rest of the site keeps working.
 */

/** Perfume concentration. */
export type Concentration = 'EDT' | 'EDP' | 'Parfum' | 'Extrait' | 'EDC';

/** Who the fragrance is marketed for. */
export type Gender = 'male' | 'female' | 'unisex';

/** "Scent vibe" used by the discovery cards on the home page. */
export type Vibe = 'fresh' | 'evening' | 'office' | 'gift';

/** One bottle size with its own price. A product can have several. */
export interface ProductVariant {
  volumeMl: number;
  /** Price in som. */
  price: number;
  /** Optional "was" price, shown crossed out. Leave empty if not needed. */
  oldPrice?: number;
  inStock: boolean;
}

export interface ScentNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Product {
  /** Unique id. When a CRM is connected, use the CRM's product id here. */
  id: string;
  /** Part of the page address: /#/perfume/<slug>. Latin letters, digits, dashes. */
  slug: string;
  brand: string;
  name: string;
  concentration: Concentration;
  gender: Gender;
  vibes: Vibe[];
  notes: ScentNotes;
  /** One or two sentences in Russian. */
  description: string;
  variants: ProductVariant[];
  isBestseller?: boolean;
  isNew?: boolean;
  /**
   * Photo URL. Put photos in /public/products/ and write e.g. "/products/sauvage.webp".
   * If empty, a drawn bottle placeholder is shown instead.
   */
  image?: string;
  /** Colour of the drawn placeholder bottle (only used when there is no photo). */
  accent?: string;
}
