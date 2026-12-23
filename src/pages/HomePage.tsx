/**
 * HOME PAGE
 *  1. Hero            4. Scent finder
 *  2. Brands          5. How ordering works
 *  3. Bestsellers     6. Reviews (or Instagram while there are none)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroScene } from '../components/HeroScene';
import { ProductCard } from '../components/ProductCard';
import { SITE } from '../config/site';
import { useProducts } from '../context/hooks';
import { REVIEWS } from '../data/reviews';
import { FAMILIES, FAMILY_IDS } from '../lib/scent';
import { whatsappLink } from '../services/orderService';
import { brandsOf } from '../services/productService';
import type { Product } from '../types/product';
import { publicUrl } from '../utils/format';

/** Tabs of the featured section. Each tab is a filter function. */
const TABS: { id: string; label: string; test: (p: Product) => boolean }[] = [
  { id: 'best', label: 'Хиты', test: (p) => !!p.isBestseller },
  { id: 'female', label: 'Для неё', test: (p) => p.gender === 'female' },
  { id: 'male', label: 'Для него', test: (p) => p.gender === 'male' },
  { id: 'unisex', label: 'Унисекс', test: (p) => p.gender === 'unisex' },
];
const FEATURED_LIMIT = 4;

export function HomePage() {
  const products = useProducts();
  const [tab, setTab] = useState(TABS[0]);
  const featured = products.filter(tab.test).slice(0, FEATURED_LIMIT);

  return (
    <>
      {/* ---------- 1. HERO ---------- */}
      <section className="hero">
        <HeroScene />
        <div className="container hero__inner">
          <h1>Ароматы мировых домов по&nbsp;честной цене</h1>
          <p>Нишевая и дизайнерская парфюмерия. Бесплатно доставим по всему Кыргызстану за {SITE.delivery.time}.</p>
          <div className="actions">
            <Link to="/catalog" className="btn btn--gold">Смотреть каталог</Link>
            <Link to="/finder" className="btn btn--glass">Подобрать аромат</Link>
          </div>
        </div>
      </section>

      {/* ---------- 2. BRANDS ---------- */}
      <section className="brand-row" aria-labelledby="brands-title">
        <div className="container">
          <h2 id="brands-title" className="visually-hidden">Бренды</h2>
          <ul className="brands">
            {brandsOf(products).map(({ name, count }) => (
              <li key={name}>
                {/* Opens the catalog already filtered by this brand */}
                <Link to={`/catalog?brand=${encodeURIComponent(name)}`}>{name}<sup>{count}</sup></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 3. FEATURED ---------- */}
      <section className="section" aria-labelledby="featured-title">
        <div className="container">
          <div className="section__head">
            <h2 id="featured-title">Избранное Mirage</h2>
            <div className="tabs" role="group" aria-label="Категории">
              {TABS.map((t) => (
                <button key={t.id} type="button" aria-pressed={tab.id === t.id} onClick={() => setTab(t)}>{t.label}</button>
              ))}
            </div>
          </div>
          <div className="grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <p className="section__more"><Link to="/catalog" className="btn btn--line">Все ароматы: {products.length}</Link></p>
        </div>
      </section>

      {/* ---------- 4. SCENT FINDER ---------- */}
      <section className="section section--dark" aria-labelledby="finder-title">
        <div className="container">
          <div className="split">
            <h2 id="finder-title">С чего начинается ваш аромат?</h2>
            <p>Выберите, что вам ближе. Ещё три коротких вопроса, и покажем подходящие ароматы.</p>
          </div>
          <ul className="families">
            {FAMILY_IDS.map((f) => (
              <li key={f}>
                {/* A small mirage: the sky and sun are CSS, the object is a cut-out picture, shown twice for the reflection */}
                <Link to={`/finder?family=${f}`} className={`family family--${f}`}>
                  <span className="family__sun" />
                  <img className="family__mirror" src={publicUrl(`/notes/${f}.webp`)} alt="" width="720" height="720" loading="lazy" />
                  <img className="family__object" src={publicUrl(`/notes/${f}.webp`)} alt="" width="720" height="720" loading="lazy" />
                  <span className="family__name">{FAMILIES[f].label}</span>
                  <span className="family__hint">{FAMILIES[f].hint}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- 5. HOW IT WORKS ---------- */}
      <section className="section section--sand" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title">Заказ без регистрации и онлайн-оплаты</h2>
          <ol className="steps">
            <li><h3>Соберите корзину</h3><p>Выберите ароматы и объём, укажите имя, телефон и город.</p></li>
            <li><h3>Отправьте в WhatsApp</h3><p>Готовый текст заказа откроется сам. Мы подтвердим наличие и ответим на вопросы.</p></li>
            <li><h3>Получите посылку</h3><p>{SITE.delivery.price} {SITE.delivery.area} за {SITE.delivery.time}. Оплата через Mbank, O!Деньги или переводом по номеру телефона.</p></li>
          </ol>
        </div>
      </section>

      {/* ---------- 6. REVIEWS ---------- */}
      <section className="section section--tight" aria-labelledby="reviews-title">
        <div className="container">
          {REVIEWS.length > 0 ? (
            <>
              <h2 id="reviews-title">Отзывы покупателей</h2>
              <div className="reviews">
                {REVIEWS.map((r) => (
                  <figure key={r.id}>
                    <blockquote>«{r.text}»</blockquote>
                    <figcaption>{r.author}, {r.city}{r.product && <span>{r.product}</span>}</figcaption>
                  </figure>
                ))}
              </div>
            </>
          ) : (
            <div className="split">
              <h2 id="reviews-title">Отзывы и новинки смотрите в Instagram</h2>
              <div>
                <p>Нас читают больше 6&nbsp;000 человек. Уже заказывали у нас? Расскажите, как вам аромат.</p>
                <div className="actions">
                  <a className="btn btn--dark" href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">{SITE.instagramHandle}</a>
                  <a className="btn btn--line" href={whatsappLink('Здравствуйте! Хочу оставить отзыв о заказе: ')} target="_blank" rel="noopener noreferrer">Оставить отзыв</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
