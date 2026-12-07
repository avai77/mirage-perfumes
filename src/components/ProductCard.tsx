/**
 * Product card used on the home page and in the catalog.
 * Shows brand, name, concentration, key notes, size and price,
 * and an "В корзину" button that adds the first available size.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types/product';
import { useCart } from '../context/useCart';
import { formatPrice, GENDER_LABELS } from '../utils/format';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  // Which bottle size is selected on this card (index into product.variants).
  const [variantIndex, setVariantIndex] = useState(() => {
    const i = product.variants.findIndex((v) => v.inStock);
    return i === -1 ? 0 : i;
  });
  const [added, setAdded] = useState(false);

  const variant = product.variants[variantIndex];
  const keyNotes = [...product.notes.top, ...product.notes.heart, ...product.notes.base].slice(0, 3);

  const handleAdd = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      brand: product.brand,
      name: product.name,
      concentration: product.concentration,
      volumeMl: variant.volumeMl,
      price: variant.price,
      image: product.image,
      accent: product.accent,
    });
    // Short "Добавлено" feedback on the button.
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="product-card">
      <Link to={`/perfume/${product.slug}`} className="product-card__media" tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} />
        <span className="product-card__badges">
          {product.isBestseller && <span className="badge">Хит</span>}
          {product.isNew && <span className="badge badge--light">Новинка</span>}
        </span>
      </Link>

      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">
          <Link to={`/perfume/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-card__meta">
          {product.concentration} · {GENDER_LABELS[product.gender]}
        </p>
        <p className="product-card__notes">{keyNotes.join(', ')}</p>

        {/* Size picker only appears when there is more than one size */}
        {product.variants.length > 1 ? (
          <div className="size-picker" role="radiogroup" aria-label="Объём">
            {product.variants.map((v, i) => (
              <button
                key={v.volumeMl}
                type="button"
                role="radio"
                aria-checked={i === variantIndex}
                className="size-picker__option"
                disabled={!v.inStock}
                onClick={() => setVariantIndex(i)}
              >
                {v.volumeMl} мл
              </button>
            ))}
          </div>
        ) : (
          <p className="product-card__size">{variant.volumeMl} мл</p>
        )}

        <div className="product-card__footer">
          <p className="price">
            <span className="price__current">{formatPrice(variant.price)}</span>
            {variant.oldPrice && (
              <s className="price__old">
                <span className="visually-hidden">Было </span>
                {formatPrice(variant.oldPrice)}
              </s>
            )}
          </p>
          <button
            type="button"
            className="btn btn--dark btn--small"
            onClick={handleAdd}
            disabled={!variant.inStock}
            aria-live="polite"
          >
            {!variant.inStock ? 'Нет в наличии' : added ? 'Добавлено ✓' : 'В корзину'}
          </button>
        </div>
      </div>
    </article>
  );
}
