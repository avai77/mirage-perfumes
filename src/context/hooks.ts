/** Contexts and the hooks that read them. The providers are in StoreProvider.tsx. */
import { createContext, useContext } from 'react';
import type { Product } from '../types/product';
import type { CartContextValue } from './cartTypes';

export interface FavoritesValue {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
}

export const ProductsContext = createContext<Product[] | null>(null);
export const CartContext = createContext<CartContextValue | null>(null);
export const FavoritesContext = createContext<FavoritesValue | null>(null);

function required<T>(value: T | null, name: string): T {
  if (value === null) throw new Error(`${name} must be used inside <StoreProvider>`);
  return value;
}

/** The whole catalog: `const products = useProducts();` */
export const useProducts = () => required(useContext(ProductsContext), 'useProducts()');
/** The cart: `const { items, addItem } = useCart();` */
export const useCart = () => required(useContext(CartContext), 'useCart()');
/** Saved perfumes: `const { has, toggle } = useFavorites();` */
export const useFavorites = () => required(useContext(FavoritesContext), 'useFavorites()');
