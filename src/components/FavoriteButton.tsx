import { useFavorites } from '../context/hooks';
import type { Product } from '../types/product';
import { HeartIcon } from './Icons';

/** Heart that saves a perfume to "Избранное". */
export function FavoriteButton({ product, className = '' }: { product: Product; className?: string }) {
  const { has, toggle } = useFavorites();
  const saved = has(product.id);
  return (
    <button
      type="button"
      className={`icon-btn favorite ${className}`}
      aria-pressed={saved}
      aria-label={`${saved ? 'Убрать из избранного' : 'В избранное'}: ${product.brand} ${product.name}`}
      onClick={() => toggle(product.id)}
    >
      <HeartIcon filled={saved} />
    </button>
  );
}
