/** PRODUCT PAGE: /perfume/:slug */
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Quantity } from '../components/CartLines';
import { FavoriteButton } from '../components/FavoriteButton';
import { ShareIcon, WhatsAppIcon } from '../components/Icons';
import { PriceNote } from '../components/PriceNote';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';
import { SITE } from '../config/site';
import { useCart, useProducts } from '../context/hooks';
import { FAMILIES, scentProfile, similarProducts } from '../lib/scent';
import { buildQuestionMessage, buildRestockMessage, whatsappLink } from '../services/orderService';
import { CONCENTRATION_LABELS, formatPrice, GENDER_LABELS, VIBE_LABELS } from '../utils/format';

/** When each layer of the perfume opens up. General rule, the same for every perfume. */
const LAYERS = [
  { key: 'top', title: 'Верхние ноты', when: 'первые минуты' },
  { key: 'heart', title: 'Ноты сердца', when: 'следующие часы' },
  { key: 'base', title: 'Базовые ноты', when: 'остаются на коже' },
] as const;

export function PerfumePage() {
  const { slug } = useParams();
  const products = useProducts();
  const { addItem } = useCart();
  const product = products.find((p) => p.slug === slug);
  const [index, setIndex] = useState(() => Math.max(0, product?.variants.findIndex((v) => v.inStock) ?? 0));
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);

  // Phones: the fixed buy bar appears only after the main buttons have scrolled away.
  const buyRef = useRef<HTMLDivElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  useEffect(() => {
    if (!buyRef.current) return;
    const observer = new IntersectionObserver(([e]) => setBarVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    observer.observe(buyRef.current);
    return () => observer.disconnect();
  }, []);

  if (!product) {
    return (
      <div className="container page empty">
        <h1>Такого аромата нет</h1>
        <p>Возможно, он закончился или ссылка устарела.</p>
        <div className="actions"><Link to="/catalog" className="btn btn--dark">Открыть каталог</Link></div>
      </div>
    );
  }

  const variant = product.variants[index];
  const title = `${product.brand} ${product.name}`;
  const ask = whatsappLink(variant.inStock ? buildQuestionMessage(title, variant.volumeMl) : buildRestockMessage(title, variant.volumeMl));
  const add = () => addItem(product, variant, quantity);

  /** Phone: the system "share" menu. Computer: copies the link. */
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* the visitor closed the menu */ }
  };

  return (
    <>
      <div className="pdp">
        <div className="pdp__media">
          <ProductImage product={product} sizes="(min-width: 900px) 50vw, 100vw" priority viewTransitionName="perfume" />
          {!product.image && <p className="pdp__caption">Иллюстрация. Настоящий флакон выглядит иначе.</p>}
        </div>

        <div className="pdp__info">
          <nav className="crumbs" aria-label="Вы здесь">
            <Link to="/catalog">Каталог</Link> / <Link to={`/catalog?brand=${encodeURIComponent(product.brand)}`}>{product.brand}</Link>
          </nav>
          <h1><span>{product.brand}</span> {product.name}</h1>
          <p className="pdp__meta">{CONCENTRATION_LABELS[product.concentration]}, {GENDER_LABELS[product.gender].toLowerCase()}</p>
          <p className="pdp__desc">{product.description}</p>

          <div className="volumes" role="group" aria-label="Объём">
            {product.variants.map((v, i) => (
              <button key={v.volumeMl} type="button" aria-pressed={i === index} disabled={!v.inStock} onClick={() => setIndex(i)}>
                <strong>{v.volumeMl} мл</strong>
                <span>{v.inStock ? formatPrice(v.price) : 'нет в наличии'}</span>
              </button>
            ))}
          </div>

          <div className="pdp__price">
            <p className="price">
              <span className="price__now">{formatPrice(variant.price * quantity)}</span>
              {variant.oldPrice && <s className="price__old"><span className="visually-hidden">Раньше </span>{formatPrice(variant.oldPrice * quantity)}</s>}
            </p>
            <Quantity value={quantity} min={1} label={title} onChange={setQuantity} />
          </div>

          <div className="pdp__buy" ref={buyRef}>
            {variant.inStock && <button type="button" className="btn btn--gold" onClick={add}>В корзину</button>}
            <a className={`btn ${variant.inStock ? 'btn--line' : 'btn--gold'}`} href={ask} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} /> <span>{variant.inStock ? 'Спросить' : 'Узнать о поступлении'}</span>
            </a>
          </div>
          <PriceNote />
          <div className="pdp__extra">
            <FavoriteButton product={product} />
            <button type="button" className="icon-btn" onClick={share} aria-label="Поделиться ссылкой"><ShareIcon /></button>
            <span role="status">{copied && 'Ссылка скопирована'}</span>
          </div>

          <p className="pdp__delivery">
            {SITE.delivery.price} доставим {SITE.delivery.area} за {SITE.delivery.time}. <Link to="/delivery">Доставка и оплата</Link>
          </p>
        </div>
      </div>

      <section className="section section--dark" aria-labelledby="scent-title">
        <div className="container scent">
          <div>
            <h2 id="scent-title">Как раскрывается</h2>
            <dl className="layers">
              {LAYERS.map((l) => (
                <div key={l.key}>
                  <dt>{l.title}<span>{l.when}</span></dt>
                  <dd>{product.notes[l.key].join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2>Характер аромата</h2>
            <ul className="profile">
              {scentProfile(product).map(({ family, share }) => (
                <li key={family}>
                  <span>{FAMILIES[family].label}</span>
                  <span className="profile__bar" aria-hidden="true"><i style={{ width: `${Math.round(share * 100)}%` }} /></span>
                  <span className="visually-hidden">{Math.round(share * 100)}% нот</span>
                </li>
              ))}
            </ul>
            <p className="scent__when">Примерно, по списку нот. Когда носить: {product.vibes.map((v) => VIBE_LABELS[v].title.toLowerCase()).join(', ')}.</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="similar-title">
        <div className="container">
          <h2 id="similar-title">Похожие по нотам</h2>
          <div className="grid">
            {similarProducts(product, products).map(({ product: p, shared }) => (
              <ProductCard key={p.id} product={p} note={shared.length ? `Общие ноты: ${shared.slice(0, 3).join(', ')}` : undefined} />
            ))}
          </div>
        </div>
      </section>

      {/* Phones: price and buttons always within reach of the thumb */}
      <div className={`buybar ${barVisible ? 'buybar--on' : ''}`} inert={!barVisible}>
        <p><span>{variant.volumeMl} мл</span><strong>{formatPrice(variant.price * quantity)}</strong></p>
        <a className="icon-btn" href={ask} target="_blank" rel="noopener noreferrer" aria-label="Спросить в WhatsApp"><WhatsAppIcon /></a>
        {variant.inStock
          ? <button type="button" className="btn btn--gold" onClick={add}>В корзину</button>
          : <a className="btn btn--gold" href={ask} target="_blank" rel="noopener noreferrer">Когда появится?</a>}
      </div>
    </>
  );
}
