/**
 * CART
 * ------------------------------------------------------------------
 * Keeps the cart in React state and saves it to localStorage, so it
 * survives a page refresh. Any component can read or change the cart
 * with the `useCart()` hook (see useCart.ts).
 *
 * A cart line is identified by product id + bottle size, so
 * "Sauvage 60 мл" and "Sauvage 100 мл" are two separate lines.
 */
import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { CartContext } from './cartContextObject';
import type { CartContextValue, CartItem } from './cartTypes';

const STORAGE_KEY = 'mirage-cart-v1';

type Action =
  | { type: 'add'; item: Omit<CartItem, 'quantity'>; quantity: number }
  | { type: 'set'; productId: string; volumeMl: number; quantity: number }
  | { type: 'remove'; productId: string; volumeMl: number }
  | { type: 'clear' };

const sameLine = (a: { productId: string; volumeMl: number }, id: string, ml: number) =>
  a.productId === id && a.volumeMl === ml;

/** Pure function: takes the old cart + an action, returns the new cart. */
function cartReducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case 'add': {
      const existing = state.find((i) => sameLine(i, action.item.productId, action.item.volumeMl));
      if (existing) {
        return state.map((i) =>
          i === existing ? { ...i, quantity: Math.min(i.quantity + action.quantity, 99) } : i,
        );
      }
      return [...state, { ...action.item, quantity: action.quantity }];
    }
    case 'set':
      if (action.quantity <= 0) {
        return state.filter((i) => !sameLine(i, action.productId, action.volumeMl));
      }
      return state.map((i) =>
        sameLine(i, action.productId, action.volumeMl)
          ? { ...i, quantity: Math.min(action.quantity, 99) }
          : i,
      );
    case 'remove':
      return state.filter((i) => !sameLine(i, action.productId, action.volumeMl));
    case 'clear':
      return [];
  }
}

/** Reads the saved cart. Wrapped in try/catch because storage can be blocked. */
function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [], loadCart);

  // Save on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable (private mode etc.) — the cart still works in memory */
    }
  }, [items]);

  // useMemo: only rebuild this object when `items` changes.
  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addItem: (item, quantity = 1) => dispatch({ type: 'add', item, quantity }),
      setQuantity: (productId, volumeMl, quantity) =>
        dispatch({ type: 'set', productId, volumeMl, quantity }),
      removeItem: (productId, volumeMl) => dispatch({ type: 'remove', productId, volumeMl }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
