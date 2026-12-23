/**
 * PAGE TITLES, DESCRIPTIONS AND LINK PREVIEWS
 * ------------------------------------------------------------------
 * One function describes every page. It is used twice:
 *   - during `npm run build`, to write them into each page's HTML, so
 *     Google, WhatsApp, Telegram and Instagram can read them;
 *   - in the browser, to update the tab title when the page changes.
 */
import { SITE } from '../config/site';
import { CATALOG_IS_SAMPLE } from '../data/products';
import type { Product } from '../types/product';
import { CONCENTRATION_LABELS, GENDER_LABELS } from '../utils/format';
import { allNotes } from './scent';

export interface PageMeta {
  title: string;
  description: string;
  /** Preview picture, path inside /public. */
  image: string;
  /** Structured data for Google (schema.org). */
  jsonLd?: object[];
  noindex?: boolean;
}

const suffix = ' | Mirage Perfumes';

const PAGES: Record<string, { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'Mirage Perfumes: нишевая и дизайнерская парфюмерия в Кыргызстане',
    description: 'Dior, Chanel, Creed, Tom Ford, Lattafa и другие дома. Бесплатная доставка по всему Кыргызстану за 1–2 дня. Заказ в WhatsApp.',
  },
  '/catalog': {
    title: `Каталог ароматов${suffix}`,
    description: 'Мужские, женские и унисекс ароматы. Поиск по бренду, ноте и настроению, бесплатная доставка по Кыргызстану.',
  },
  '/finder': {
    title: `Подбор аромата${suffix}`,
    description: 'Четыре вопроса, и мы покажем три аромата, которые подходят именно вам.',
  },
  '/delivery': {
    title: `Доставка и оплата${suffix}`,
    description: 'Бесплатно по всему Кыргызстану за 1–2 дня. Mbank, O!Деньги, перевод по номеру телефона или наличные при самовывозе.',
  },
  '/contacts': {
    title: `О нас и контакты${suffix}`,
    description: `WhatsApp ${SITE.phoneDisplay}, Instagram ${SITE.instagramHandle}. Самовывоз: ${SITE.city}, ${SITE.pickupAddress}.`,
  },
  '/favorites': { title: `Избранное${suffix}`, description: 'Сохранённые ароматы.', noindex: true },
  '/cart': { title: `Оформление заказа${suffix}`, description: 'Ваш заказ в Mirage Perfumes.', noindex: true },
};

export function pageMeta(pathname: string, products: Product[]): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/';

  const slug = path.match(/^\/perfume\/([^/]+)$/)?.[1];
  const product = slug && products.find((p) => p.slug === slug);
  if (product) return productMeta(product);

  const page = PAGES[path];
  if (!page) return { title: `Страница не найдена${suffix}`, description: '', image: '/og/home.jpg', noindex: true };
  return { ...page, image: '/og/home.jpg', jsonLd: path === '/' ? [storeJsonLd()] : undefined };
}

function productMeta(p: Product): PageMeta {
  const name = `${p.brand} ${p.name}`;
  const image = p.image ?? (p.illustration ? `/og/${p.illustration}.jpg` : '/og/home.jpg');
  return {
    title: `${name} ${p.concentration}${suffix}`,
    description: `${name}, ${CONCENTRATION_LABELS[p.concentration]}, ${GENDER_LABELS[p.gender].toLowerCase()}. ${p.description} Бесплатная доставка по Кыргызстану.`,
    image,
    // Example prices must never reach Google, so this waits for the real catalog.
    jsonLd: CATALOG_IS_SAMPLE ? undefined : [{
      '@context': 'https://schema.org',
      '@type': 'Product',
      name,
      brand: { '@type': 'Brand', name: p.brand },
      description: p.description,
      image: absolute(image),
      category: allNotes(p).join(', '),
      offers: p.variants.map((v) => ({
        '@type': 'Offer',
        name: `${v.volumeMl} мл`,
        price: v.price,
        priceCurrency: 'KGS',
        availability: `https://schema.org/${v.inStock ? 'InStock' : 'OutOfStock'}`,
      })),
    }],
  };
}

const storeJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  name: SITE.name,
  description: SITE.tagline,
  url: SITE.url || undefined,
  telephone: SITE.phoneDisplay,
  sameAs: [SITE.instagramUrl, SITE.telegramUrl],
  areaServed: 'KG',
});

/** Full address when the site's own address is known, otherwise the path as it is. */
export const absolute = (path: string) => (/^https?:/.test(path) ? path : `${SITE.url}${path}`);
