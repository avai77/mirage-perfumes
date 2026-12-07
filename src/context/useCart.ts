import { useContext } from 'react';
import { CartContext } from './cartContextObject';

/** Use inside any component: `const { items, addItem } = useCart();` */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart() must be used inside <CartProvider>');
  return ctx;
}
