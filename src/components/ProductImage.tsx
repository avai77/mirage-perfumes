/**
 * Shows the product photo, or — while there are no photos yet — a drawn
 * bottle in the product's accent colour with the brand name on the label.
 */
import type { Product } from '../types/product';
import { publicUrl } from '../utils/format';

interface Props {
  product: Pick<Product, 'brand' | 'name' | 'image' | 'accent'>;
  className?: string;
}

export function ProductImage({ product, className = '' }: Props) {
  if (product.image) {
    return (
      <img
        className={`product-image ${className}`}
        src={publicUrl(product.image)}
        alt={`${product.brand} ${product.name}, флакон`}
        loading="lazy"
      />
    );
  }

  const color = product.accent ?? '#C59C54';
  return (
    <div className={`product-image product-image--placeholder ${className}`}>
      <svg viewBox="0 0 120 160" role="img" aria-label={`${product.brand} ${product.name}, флакон`}>
        {/* cap */}
        <rect x="47" y="14" width="26" height="20" rx="2" fill="#C59C54" />
        <rect x="53" y="34" width="14" height="8" fill="#B08A48" />
        {/* bottle */}
        <path d="M30 44h60l6 92a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8l6-92Z" fill={color} opacity="0.92" />
        {/* glass shine */}
        <path d="M36 52h8l-3 80h-8l3-80Z" fill="#fff" opacity="0.18" />
        {/* label */}
        <rect x="40" y="82" width="40" height="30" rx="1" fill="#F7F3EC" opacity="0.95" />
        <text x="60" y="99" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="8" fill="#1C1A17">
          {product.brand.length > 12 ? product.brand.split(' ').map((w) => w[0]).join('') : product.brand}
        </text>
      </svg>
    </div>
  );
}
