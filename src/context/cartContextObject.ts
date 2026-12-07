import { createContext } from 'react';
import type { CartContextValue } from './cartTypes';

/** The React context object itself. Provided by <CartProvider>, read with useCart(). */
export const CartContext = createContext<CartContextValue | null>(null);
