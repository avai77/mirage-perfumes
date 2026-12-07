/**
 * Cart types, kept in their own file so both the cart and the
 * order service can use them without importing React code.
 */
import type { Concentration } from '../types/product';

/**
 * One line in the cart. We copy the product details we need
 * (brand, name, price...) so the cart still shows correctly
 * even if the catalog changes later.
 */
export interface CartItem {
  productId: string;
  slug: string;
  brand: string;
  name: string;
  concentration: Concentration;
  volumeMl: number;
  price: number;
  quantity: number;
  image?: string;
  accent?: string;
}

export interface CartContextValue {
  items: CartItem[];
  /** Total number of bottles (for the badge on the cart icon). */
  count: number;
  /** Total price in som. */
  total: number;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  setQuantity: (productId: string, volumeMl: number, quantity: number) => void;
  removeItem: (productId: string, volumeMl: number) => void;
  clear: () => void;
}
