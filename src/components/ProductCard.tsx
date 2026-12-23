/**
 * Product card used on the home page, in the catalog, favourites and
 * recommendations. Shows brand, name, key notes, sizes, price and a cart button.
 */
import { useState } from 'react';
import { Link, useViewTransitionState } from 'react-router-dom';
import { useCart } from '../context/hooks';
import type { Product } from '../types/product';
import { buildRestockMessage, whatsappLink } from '../services/orderService';
import { formatPrice, GENDER_LABELS } from '../utils/format';
import { FavoriteButton } from './FavoriteButton';
import { BagIcon } from './Icons';
import { ProductImage } from './ProductImage';

interface Props {
  product: Product;
  /** Width of the picture on screen (see ProductImage). */
  sizes?: string;
  /** Extra line, e.g. why this perfume was recommended. */
  note?: string;
}

export function ProductCard({ product, sizes = '(min-width: 1000px) 25vw, 50vw', note }: Props) {
  const { addItem } = useCart();
  // Start with the first size that is in stock.
  const [index, setIndex] = useState(() => Math.max(0, product.variants.findIndex((v) => v.inStock)));
  const variant = product.variants[index];
  const { top, heart, base } = product.notes;
  const badge = !product.variants.some((v) => v.inStock) ? 'Нет в наличии' : product.isNew ? 'Новинка' : product.isBestseller ? 'Хит' : '';

  // While moving to this perfume's page, the picture "flies" to its new place.
  const to = `/perfume/${product.slug}`;
  const flying = useViewTransitionState(to);

  return (
    <article className="card">
      <div className="card__media">
        <Link to={to} viewTransition tabIndex={-1} aria-hidden="true">
          <ProductImage product={product} sizes={sizes} decorative viewTransitionName={flying ? 'perfume' : undefined} />
        </Link>
        {badge && <span className="card__badge">{badge}</span>}
        <FavoriteButton product={product} className="card__favorite" />
      </div>

      <p className="card__brand">{product.brand}</p>
      <h3 className="card__name">
        <Link to={to} viewTransition>{product.name}</Link>
      </h3>
      <p className="card__meta">{product.concentration}, {GENDER_LABELS[product.gender].toLowerCase()}</p>
      <p className="card__notes">{note ?? [top[0], heart[0], base[0]].join(', ')}</p>

      <div className="card__sizes" role="group" aria-label="Объём">
        {product.variants.map((v, i) => (
          <button
            key={v.volumeMl}
            type="button"
            className="size"
            aria-pressed={i === index}
            disabled={!v.inStock}
            onClick={() => setIndex(i)}
          >
            {v.volumeMl} мл
          </button>
        ))}
      </div>

      <div className="card__buy">
        <p className="price">
          <span className="price__now">{formatPrice(variant.price)}</span>
          {variant.oldPrice && <s className="price__old"><span className="visually-hidden">Раньше </span>{formatPrice(variant.oldPrice)}</s>}
        </p>
        {variant.inStock ? (
          <button
            type="button"
            className="card__add"
            onClick={() => addItem(product, variant)}
            aria-label={`В корзину: ${product.brand} ${product.name}, ${variant.volumeMl} мл`}
          >
            <BagIcon size={20} />
            <span className="card__add-text">В корзину</span>
          </button>
        ) : (
          <a className="card__ask" href={whatsappLink(buildRestockMessage(`${product.brand} ${product.name}`, variant.volumeMl))} target="_blank" rel="noopener noreferrer">
            Когда появится?
          </a>
        )}
      </div>
    </article>
  );
}
