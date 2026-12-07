/**
 * HOME PAGE (landing)
 * Sections, top to bottom:
 *  1. Hero            4. Scent vibes        7. How to order
 *  2. Brand strip     5. Why us             8. Delivery band
 *  3. Featured perfumes with tabs  6. Reviews
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.webp';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { usePageTitle } from '../components/usePageTitle';
import { CardIcon, SparkIcon, StarIcon, TagIcon, TruckIcon } from '../components/Icons';
import { SITE } from '../config/site';
import { REVIEWS } from '../data/reviews';
import { whatsappLink } from '../services/orderService';
import { getBrands, getProducts } from '../services/productService';
import { useAsync } from '../services/useAsync';
import type { Product, Vibe } from '../types/product';
import { VIBE_LABELS } from '../utils/format';

/** Tabs of the "Избранное" section. Each tab is a filter function. */
const TABS: { id: string; label: string; test: (p: Product) => boolean }[] = [
  { id: 'best', label: 'Хиты продаж', test: (p) => !!p.isBestseller },
  { id: 'male', label: 'Для него', test: (p) => p.gender === 'male' },
  { id: 'female', label: 'Для неё', test: (p) => p.gender === 'female' },
  { id: 'unisex', label: 'Унисекс', test: (p) => p.gender === 'unisex' },
];

/** How many cards to show in the featured section. */
const FEATURED_LIMIT = 8;

export function HomePage() {
  usePageTitle();
  const { data: products = [] } = useAsync(getProducts);
  const { data: brands = [] } = useAsync(getBrands);
  const [tab, setTab] = useState(TABS[0].id);

  const featured = useMemo(() => {
    const t = TABS.find((x) => x.id === tab) ?? TABS[0];
    return products.filter(t.test).slice(0, FEATURED_LIMIT);
  }, [products, tab]);

  return (
    <>
      {/* ---------- 1. HERO ---------- */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="eyebrow">Нишевая и дизайнерская парфюмерия</p>
            <h1 id="hero-title" className="hero__title">
              Ароматы мировых домов по&nbsp;честной цене
            </h1>
            <p className="hero__lead">
              Dior, Chanel, Creed, Tom Ford, Lattafa и другие любимые бренды в одном месте.
              Бесплатная доставка по всему Кыргызстану за {SITE.delivery.time}.
            </p>
            <div className="hero__actions">
              <Link to="/catalog" className="btn btn--gold">
                Смотреть каталог
              </Link>
              <a className="btn btn--ghost-light" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                Написать в WhatsApp
              </a>
            </div>
          </div>
          <div className="hero__visual">
            <img src={logo} alt="Логотип Mirage Perfumes" width="560" height="508" />
          </div>
        </div>
      </section>

      {/* ---------- 2. BRANDS ---------- */}
      <section className="section section--tight brands" aria-labelledby="brands-title">
        <div className="container">
          <h2 id="brands-title" className="section__title section__title--center">
            Выберите любимый дом
          </h2>
          <ul className="brand-strip">
            {brands.map((brand) => (
              <li key={brand}>
                {/* Each brand opens the catalog already filtered by that brand */}
                <Link to={`/catalog?brand=${encodeURIComponent(brand)}`} className="brand-strip__item">
                  {brand}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 3. FEATURED ---------- */}
      <section className="section" id="featured" aria-labelledby="featured-title">
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow eyebrow--dark">Каталог</p>
              <h2 id="featured-title" className="section__title">Избранное Mirage</h2>
            </div>
            <Link to="/catalog" className="link-arrow">Все ароматы →</Link>
          </div>

          <div className="tabs" role="tablist" aria-label="Категории">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls="featured-panel"
                className="tabs__tab"
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div id="featured-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="product-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 4. SCENT VIBES ---------- */}
      <section className="section section--sand" aria-labelledby="vibes-title">
        <div className="container">
          <p className="eyebrow eyebrow--dark">Подбор по настроению</p>
          <h2 id="vibes-title" className="section__title">Не знаете, что выбрать?</h2>
          <div className="vibe-grid">
            {(Object.keys(VIBE_LABELS) as Vibe[]).map((vibe, i) => (
              <Reveal key={vibe} delay={i * 80}>
                <Link to={`/catalog?vibe=${vibe}`} className={`vibe-card vibe-card--${vibe}`}>
                  <h3 className="vibe-card__title">{VIBE_LABELS[vibe].title}</h3>
                  <p className="vibe-card__text">{VIBE_LABELS[vibe].text}</p>
                  <span className="vibe-card__more">Подобрать →</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 5. WHY US ---------- */}
      <section className="section section--dark" aria-labelledby="why-title">
        <div className="container">
          <p className="eyebrow">Mirage Perfumes</p>
          <h2 id="why-title" className="section__title">Почему выбирают нас</h2>
          <ul className="feature-grid">
            <Reveal as="li" className="feature">
              <SparkIcon />
              <h3>Проверяем каждый флакон</h3>
              <p>Перед отправкой осматриваем флакон и упаковку, чтобы аромат пришёл в идеальном состоянии.</p>
            </Reveal>
            <Reveal as="li" className="feature" delay={80}>
              <TagIcon />
              <h3>Честные цены</h3>
              <p>Цены ниже, чем в бутиках, без скрытых наценок.</p>
            </Reveal>
            <Reveal as="li" className="feature" delay={160}>
              <TruckIcon />
              <h3>Бесплатная доставка</h3>
              <p>По всему Кыргызстану за {SITE.delivery.time}. Бишкек, Ош и все регионы.</p>
            </Reveal>
            <Reveal as="li" className="feature" delay={240}>
              <CardIcon />
              <h3>Удобная оплата</h3>
              <p>Mbank, O!Деньги, перевод по номеру телефона или наличными при самовывозе.</p>
            </Reveal>
          </ul>
        </div>
      </section>

      {/* ---------- 6. REVIEWS ---------- */}
      <section className="section" aria-labelledby="reviews-title">
        <div className="container">
          <p className="eyebrow eyebrow--dark">Отзывы</p>
          <h2 id="reviews-title" className="section__title">Нам доверяют более 6&nbsp;000 подписчиков</h2>
          <div className="review-grid">
            {REVIEWS.map((r, i) => (
              <Reveal as="figure" key={r.id} className="review" delay={i * 80}>
                <div className="review__stars" aria-label={`Оценка ${r.rating} из 5`}>
                  {Array.from({ length: r.rating }, (_, k) => (
                    <StarIcon key={k} />
                  ))}
                </div>
                <blockquote className="review__text">«{r.text}»</blockquote>
                <figcaption className="review__author">
                  {r.author}, {r.city}
                  {r.product && <span className="review__product">{r.product}</span>}
                </figcaption>
              </Reveal>
            ))}
          </div>
          <p className="center">
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
              Больше отзывов в Instagram →
            </a>
          </p>
        </div>
      </section>

      {/* ---------- 7. HOW TO ORDER ---------- */}
      <section className="section section--sand" aria-labelledby="how-title">
        <div className="container">
          <p className="eyebrow eyebrow--dark">Просто и быстро</p>
          <h2 id="how-title" className="section__title">Как сделать заказ</h2>
          <ol className="steps">
            <li className="step">
              <span className="step__num">1</span>
              <h3>Выберите аромат</h3>
              <p>Добавьте понравившиеся флаконы в корзину.</p>
            </li>
            <li className="step">
              <span className="step__num">2</span>
              <h3>Заполните форму</h3>
              <p>Имя, телефон и город. Заказ откроется в WhatsApp, останется нажать «Отправить».</p>
            </li>
            <li className="step">
              <span className="step__num">3</span>
              <h3>Получите посылку</h3>
              <p>Подтвердим заказ и бесплатно доставим за {SITE.delivery.time}.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* ---------- 8. DELIVERY BAND ---------- */}
      <section className="cta-band" aria-labelledby="cta-title">
        <div className="container cta-band__inner">
          <div>
            <h2 id="cta-title" className="cta-band__title">Нужна помощь с выбором?</h2>
            <p>Напишите нам, подскажем аромат под ваш вкус и бюджет.</p>
          </div>
          <a className="btn btn--gold" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
            Написать в WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
