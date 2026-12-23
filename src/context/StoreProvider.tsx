/**
 * STORE: catalog + cart + favourites, available to every component.
 * ------------------------------------------------------------------
 * The cart and favourites are saved in the visitor's browser, so they
 * survive a refresh. A cart line is product id + bottle size, so
 * "Sauvage 60 мл" and "Sauvage 100 мл" are two separate lines.
 */
import { useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { load, save } from '../lib/storage';
import type { Product } from '../types/product';
import type { CartContextValue, CartItem, SavedLine } from './cartTypes';
import { CartContext, FavoritesContext, ProductsContext, type FavoritesValue } from './hooks';

const CART_KEY = 'mirage-cart-v1';
const FAVORITES_KEY = 'mirage-favorites-v1';
const MAX_QUANTITY = 99;

type Action =
  | ({ type: 'add' } & SavedLine)
  | ({ type: 'set' } & SavedLine)
  | { type: 'replace'; lines: SavedLine[] };

/** Pure function: takes the old cart + an action, returns the new cart. */
function cartReducer(state: SavedLine[], action: Action): SavedLine[] {
  if (action.type === 'replace') return action.lines;
  const { productId, volumeMl } = action;
  const same = (l: SavedLine) => l.productId === productId && l.volumeMl === volumeMl;
  const old = state.find(same);
  const quantity = Math.min(action.type === 'add' ? (old?.quantity ?? 0) + action.quantity : action.quantity, MAX_QUANTITY);
  if (quantity <= 0) return state.filter((l) => !same(l));
  if (!old) return [...state, { productId, volumeMl, quantity }];
  return state.map((l) => (same(l) ? { ...l, quantity } : l));
}

/** Joins the saved lines with the catalog. Bottles that are gone or sold out are left out. */
function toItems(lines: SavedLine[], products: Product[]): CartItem[] {
  return lines.flatMap(({ productId, volumeMl, quantity }) => {
    const p = products.find((x) => x.id === productId);
    const v = p?.variants.find((x) => x.volumeMl === volumeMl && x.inStock);
    if (!p || !v) return [];
    const { slug, brand, name, concentration, image, illustration } = p;
    return [{ productId, volumeMl, quantity, slug, brand, name, concentration, image, illustration, price: v.price }];
  });
}

export function StoreProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, [], () => load<SavedLine[]>(CART_KEY, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => load<string[]>(FAVORITES_KEY, []));

  useEffect(() => save(CART_KEY, lines), [lines]);
  useEffect(() => save(FAVORITES_KEY, favorites), [favorites]);

  const cart = useMemo<CartContextValue>(() => {
    const items = toItems(lines, products);
    const available = (l: SavedLine) => items.some((i) => i.productId === l.productId && i.volumeMl === l.volumeMl);
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addItem: (product, variant, quantity = 1) => {
        dispatch({ type: 'add', productId: product.id, volumeMl: variant.volumeMl, quantity });
        setDrawerOpen(true);
      },
      soldOut: lines.filter((l) => !available(l)).map((l) => {
        const p = products.find((x) => x.id === l.productId);
        return p ? `${p.brand} ${p.name}, ${l.volumeMl} мл` : 'аромат, которого больше нет в каталоге';
      }),
      dismissSoldOut: () => dispatch({ type: 'replace', lines: lines.filter(available) }),
      restore: (saved) => dispatch({ type: 'replace', lines: saved.map(({ productId, volumeMl, quantity }) => ({ productId, volumeMl, quantity })) }),
      setQuantity: (productId, volumeMl, quantity) => dispatch({ type: 'set', productId, volumeMl, quantity }),
      removeItem: (productId, volumeMl) => dispatch({ type: 'set', productId, volumeMl, quantity: 0 }),
      clear: () => dispatch({ type: 'replace', lines: [] }),
      drawerOpen,
      setDrawerOpen,
    };
  }, [lines, products, drawerOpen]);

  const favoritesValue = useMemo<FavoritesValue>(
    () => ({
      ids: favorites,
      has: (id) => favorites.includes(id),
      toggle: (id) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [id, ...f])),
    }),
    [favorites],
  );

  return (
    <ProductsContext.Provider value={products}>
      <FavoritesContext.Provider value={favoritesValue}>
        <CartContext.Provider value={cart}>{children}</CartContext.Provider>
      </FavoritesContext.Provider>
    </ProductsContext.Provider>
  );
}
