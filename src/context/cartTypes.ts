/**
 * Cart types, kept in their own file so both the cart and the
 * order service can use them without importing React code.
 */
import type { Concentration, Product, ProductVariant } from '../types/product';

/** What we remember in the browser: only WHICH bottle and HOW MANY. */
export interface SavedLine {
  productId: string;
  volumeMl: number;
  quantity: number;
}

/**
 * One line in the cart as shown on the page and sent in the order.
 * Name and price always come fresh from the catalog, so an old cart
 * can never order at yesterday's price.
 */
export interface CartItem extends SavedLine {
  slug: string;
  brand: string;
  name: string;
  concentration: Concentration;
  price: number;
  image?: string;
  illustration?: string;
}

export interface CartContextValue {
  items: CartItem[];
  /** Total number of bottles (for the badge on the cart icon). */
  count: number;
  /** Total price in som. */
  total: number;
  /** Adds a bottle and opens the quick cart. */
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  /** Titles of saved bottles that have sold out since. Shown once, then dismissed. */
  soldOut: string[];
  dismissSoldOut: () => void;
  /** Puts a sent order back into the cart. */
  restore: (lines: SavedLine[]) => void;
  setQuantity: (productId: string, volumeMl: number, quantity: number) => void;
  removeItem: (productId: string, volumeMl: number) => void;
  clear: () => void;
  /** Quick cart panel. */
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}
