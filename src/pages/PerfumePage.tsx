/** PRODUCT PAGE: /perfume/:slug */
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { usePageTitle } from '../components/usePageTitle';
import { SITE } from '../config/site';
import { useCart } from '../context/useCart';
import { buildQuestionMessage, whatsappLink } from '../services/orderService';
import { getProductBySlug, getProducts } from '../services/productService';
import { useAsync } from '../services/useAsync';
import { CONCENTRATION_LABELS, formatPrice, GENDER_LABELS, VIBE_LABELS } from '../utils/format';

export function PerfumePage() {
  const { slug = '' } = useParams();
  const { data: product, loading } = useAsync(() => getProductBySlug(slug), [slug]);
  const { data: all = [] } = useAsync(getProducts);
  const { addItem } = useCart();
  const [variantIndex, setVariantIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  usePageTitle(product ? `${product.brand} ${product.name}` : undefined);

  if (loading) return <div className="container page section">Загружаем…</div>;
  if (!product) {
    return (
      <div className="container page section empty">
        <h1 className="section__title">Аромат не найден</h1>
        <p><Link to="/catalog" className="link-arrow">Вернуться в каталог →</Link></p>
      </div>
    );
  }

  // Guard: if we navigated from a product with more sizes, reset the index.
  const variant = product.variants[variantIndex] ?? product.variants[0];
  const title = `${product.brand} ${product.name}`;
  // "Похожие": same gender or a shared vibe, excluding this product.
  const related = all
    .filter((p) => p.id !== product.id && (p.gender === product.gender || p.vibes.some((v) => product.vibes.includes(v))))
    .slice(0, 4);

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        brand: product.brand,
        name: product.name,
        concentration: product.concentration,
        volumeMl: variant.volumeMl,
        price: variant.price,
        image: product.image,
        accent: product.accent,
      },
      qty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="page">
      <div className="container section">
        <nav className="breadcrumbs" aria-label="Навигация по разделам">
          <Link to="/">Главная</Link> / <Link to="/catalog">Каталог</Link> /{' '}
          <Link to={`/catalog?brand=${encodeURIComponent(product.brand)}`}>{product.brand}</Link>
        </nav>

        <div className="pdp">
          <div className="pdp__media">
            <ProductImage product={product} className="product-image--large" />
          </div>

          <div className="pdp__info">
            <p className="product-card__brand">{product.brand}</p>
            <h1 className="pdp__title">{product.name}</h1>
            <p className="pdp__meta">
              {CONCENTRATION_LABELS[product.concentration]} · {GENDER_LABELS[product.gender]}
            </p>
            <p className="pdp__desc">{product.description}</p>

            <fieldset className="pdp__sizes">
              <legend className="field__label">Объём</legend>
              <div className="size-picker">
                {product.variants.map((v, i) => (
                  <button
                    key={v.volumeMl}
                    type="button"
                    className="size-picker__option"
                    aria-pressed={i === variantIndex}
                    disabled={!v.inStock}
                    onClick={() => setVariantIndex(i)}
                  >
                    {v.volumeMl} мл
                  </button>
                ))}
              </div>
            </fieldset>

            <p className="price price--large">
              <span className="price__current">{formatPrice(variant.price)}</span>
              {variant.oldPrice && <s className="price__old">{formatPrice(variant.oldPrice)}</s>}
            </p>

            <div className="pdp__buy">
              <div className="qty" aria-label="Количество">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Меньше">−</button>
                <span aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Больше">+</button>
              </div>
              <button type="button" className="btn btn--dark" onClick={handleAdd} disabled={!variant.inStock}>
                {added ? 'Добавлено в корзину ✓' : 'В корзину'}
              </button>
            </div>
            {added && (
              <p className="pdp__added">
                <Link to="/cart" className="link-arrow">Перейти в корзину →</Link>
              </p>
            )}
            <a
              className="btn btn--outline pdp__ask"
              href={whatsappLink(buildQuestionMessage(title, variant.volumeMl))}
              target="_blank"
              rel="noopener noreferrer"
            >
              Спросить в WhatsApp
            </a>

            <dl className="notes">
              <div><dt>Верхние ноты</dt><dd>{product.notes.top.join(', ')}</dd></div>
              <div><dt>Ноты сердца</dt><dd>{product.notes.heart.join(', ')}</dd></div>
              <div><dt>Базовые ноты</dt><dd>{product.notes.base.join(', ')}</dd></div>
            </dl>

            <ul className="pdp__perks">
              <li>Бесплатная доставка {SITE.delivery.area}, {SITE.delivery.time}</li>
              <li>Оплата: {SITE.paymentMethods.join(', ')}</li>
              <li>Подходит: {product.vibes.map((v) => VIBE_LABELS[v].title.toLowerCase()).join(', ')}</li>
            </ul>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--sand" aria-labelledby="related-title">
          <div className="container">
            <h2 id="related-title" className="section__title">Вам также может понравиться</h2>
            <div className="product-grid">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
