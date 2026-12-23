/**
 * Product picture: the real photo if there is one, otherwise an
 * illustrative render from /public/bottles.
 */
import type { Product } from '../types/product';
import { publicUrl } from '../utils/format';

interface Props {
  product: Pick<Product, 'brand' | 'name' | 'image' | 'illustration'>;
  /** How wide the picture is on screen, so the browser downloads the right file. */
  sizes: string;
  /** true for the main picture of a page: load it first. */
  priority?: boolean;
  /** Empty alt when the name is written right next to the picture. */
  decorative?: boolean;
  viewTransitionName?: string;
}

export function ProductImage({ product, sizes, priority, decorative, viewTransitionName }: Props) {
  const file = `/bottles/${product.illustration ?? 'default'}`;
  const source = product.image
    ? { src: publicUrl(product.image) }
    : {
        src: publicUrl(`${file}.webp`),
        srcSet: `${publicUrl(`${file}-400.webp`)} 400w, ${publicUrl(`${file}.webp`)} 800w`,
        sizes,
      };
  return (
    <img
      className="product-image"
      {...source}
      width="800"
      height="1000"
      alt={decorative ? '' : `${product.brand} ${product.name}`}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      style={viewTransitionName ? { viewTransitionName } : undefined}
    />
  );
}
