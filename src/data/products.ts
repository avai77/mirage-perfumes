/**
 * PLACEHOLDER CATALOG
 * ------------------------------------------------------------------
 * These products and prices are examples, not real stock.
 * Replace them with your own perfumes. Each entry follows the
 * `Product` type from src/types/product.ts — your editor will warn you
 * if a field is missing or misspelled, and `npm run build` checks the list too.
 *
 * HOW TO REPLACE AN EXAMPLE WITH A REAL PERFUME
 *  1. Put the photo in public/products/, e.g. public/products/sauvage.webp
 *  2. Add  image: '/products/sauvage.webp'  to the product. The photo then
 *     replaces the illustration everywhere.
 *  3. When ALL products and prices are real, set CATALOG_IS_SAMPLE = false below.
 *
 * Later, when a CRM is connected, this file can be deleted: the
 * product list will come from the CRM through services/productService.ts.
 */
import type { Product } from '../types/product';

/**
 * true  = the list below is still an example. The site then tells visitors that
 *         price and stock are confirmed in WhatsApp, and does not send the
 *         example prices to Google.
 * false = everything is real. Google gets prices and stock for rich results.
 */
export const CATALOG_IS_SAMPLE: boolean = true;

export const PRODUCTS: Product[] = [
  {
    id: 'p-001',
    slug: 'dior-sauvage-edp',
    aliases: ['саваж', 'соваж'],
    illustration: 'dior-sauvage-edp',
    brand: 'Dior',
    name: 'Sauvage',
    concentration: 'EDP',
    gender: 'male',
    vibes: ['fresh', 'office'],
    notes: {
      top: ['бергамот', 'перец'],
      heart: ['лаванда', 'бадьян', 'мускатный орех'],
      base: ['амброксан', 'ваниль'],
    },
    description:
      'Свежий и уверенный аромат на каждый день. Сочный бергамот, пряный перец и тёплый амброксан.',
    variants: [
      { volumeMl: 60, price: 5900, inStock: true },
      { volumeMl: 100, price: 7900, oldPrice: 9500, inStock: true },
    ],
    isBestseller: true,
  },
  {
    id: 'p-002',
    slug: 'chanel-allure-homme-sport',
    aliases: ['аллюр', 'алюр', 'спорт'],
    illustration: 'chanel-allure-homme-sport',
    brand: 'Chanel',
    name: 'Allure Homme Sport',
    concentration: 'EDT',
    gender: 'male',
    vibes: ['fresh', 'office'],
    notes: {
      top: ['апельсин', 'морские ноты', 'альдегиды'],
      heart: ['перец', 'нероли', 'кедр'],
      base: ['бобы тонка', 'ваниль', 'белый мускус'],
    },
    description: 'Энергичная свежесть с морским бризом и мягкой ванильной базой.',
    variants: [{ volumeMl: 100, price: 7500, inStock: true }],
    isBestseller: true,
  },
  {
    id: 'p-003',
    slug: 'versace-eros-edt',
    aliases: ['эрос'],
    illustration: 'versace-eros-edt',
    brand: 'Versace',
    name: 'Eros',
    concentration: 'EDT',
    gender: 'male',
    vibes: ['evening', 'gift'],
    notes: {
      top: ['мята', 'зелёное яблоко', 'лимон'],
      heart: ['бобы тонка', 'амбра', 'герань'],
      base: ['ваниль', 'ветивер', 'кедр'],
    },
    description: 'Яркий и притягательный: прохладная мята и сладкая ваниль. Отличный выбор для вечера.',
    variants: [
      { volumeMl: 50, price: 4200, inStock: true },
      { volumeMl: 100, price: 5600, inStock: true },
    ],
  },
  {
    id: 'p-004',
    slug: 'creed-aventus',
    aliases: ['авентус'],
    illustration: 'creed-aventus',
    brand: 'Creed',
    name: 'Aventus',
    concentration: 'EDP',
    gender: 'male',
    vibes: ['office', 'gift'],
    notes: {
      top: ['ананас', 'бергамот', 'чёрная смородина'],
      heart: ['берёза', 'жасмин', 'пачули'],
      base: ['мускус', 'дубовый мох', 'амбра'],
    },
    description: 'Сочный ананас, дымная берёза и благородный мускус.',
    variants: [{ volumeMl: 100, price: 14900, inStock: true }],
    isBestseller: true,
  },
  {
    id: 'p-005',
    slug: 'tom-ford-tobacco-vanille',
    aliases: ['тобакко ваниль', 'табак ваниль'],
    illustration: 'tom-ford-tobacco-vanille',
    brand: 'Tom Ford',
    name: 'Tobacco Vanille',
    concentration: 'EDP',
    gender: 'unisex',
    vibes: ['evening', 'gift'],
    notes: {
      top: ['табачный лист', 'специи'],
      heart: ['ваниль', 'какао', 'бобы тонка'],
      base: ['сухофрукты', 'древесные ноты'],
    },
    description: 'Тёплый, обволакивающий табак с ванилью и какао. Роскошь для холодных вечеров.',
    variants: [{ volumeMl: 50, price: 12500, inStock: true }],
  },
  {
    id: 'p-006',
    slug: 'lattafa-asad',
    aliases: ['асад'],
    illustration: 'lattafa-asad',
    brand: 'Lattafa',
    name: 'Asad',
    concentration: 'EDP',
    gender: 'male',
    vibes: ['evening'],
    notes: {
      top: ['чёрный перец', 'ананас', 'табак'],
      heart: ['кофе', 'ирис', 'пачули'],
      base: ['ваниль', 'амбра', 'бензоин'],
    },
    description: 'Пряный и насыщенный восточный аромат с перцем, кофе и ванилью.',
    variants: [{ volumeMl: 100, price: 2900, inStock: true }],
    isBestseller: true,
  },
  {
    id: 'p-007',
    slug: 'lattafa-khamrah',
    aliases: ['хамра', 'кхамра'],
    illustration: 'lattafa-khamrah',
    brand: 'Lattafa',
    name: 'Khamrah',
    concentration: 'EDP',
    gender: 'unisex',
    vibes: ['evening', 'gift'],
    notes: {
      top: ['корица', 'мускатный орех', 'бергамот'],
      heart: ['финики', 'пралине', 'тубероза'],
      base: ['ваниль', 'бобы тонка', 'мирра'],
    },
    description: 'Сладкий пряный восток: финики, корица и пралине. Тёплый и праздничный.',
    variants: [{ volumeMl: 100, price: 3200, inStock: true }],
    isBestseller: true,
    isNew: true,
  },
  {
    id: 'p-008',
    slug: 'lattafa-yara',
    aliases: ['яра'],
    illustration: 'lattafa-yara',
    brand: 'Lattafa',
    name: 'Yara',
    concentration: 'EDP',
    gender: 'female',
    vibes: ['fresh', 'gift'],
    notes: {
      top: ['орхидея', 'гелиотроп', 'мандарин'],
      heart: ['тропические фрукты', 'гурманские ноты'],
      base: ['ваниль', 'мускус', 'сандал'],
    },
    description: 'Нежный, сливочный и фруктовый. Милый аромат, который хочется носить каждый день.',
    variants: [{ volumeMl: 100, price: 2700, inStock: true }],
    isNew: true,
  },
  {
    id: 'p-009',
    slug: 'chanel-coco-mademoiselle',
    aliases: ['коко мадмуазель'],
    illustration: 'chanel-coco-mademoiselle',
    brand: 'Chanel',
    name: 'Coco Mademoiselle',
    concentration: 'EDP',
    gender: 'female',
    vibes: ['office', 'gift'],
    notes: {
      top: ['апельсин', 'бергамот'],
      heart: ['роза', 'жасмин'],
      base: ['пачули', 'ветивер', 'белый мускус'],
    },
    description: 'Элегантный шипровый аромат с розой и пачули. Классика, уместная везде.',
    variants: [
      { volumeMl: 50, price: 7900, inStock: true },
      { volumeMl: 100, price: 10500, inStock: true },
    ],
    isBestseller: true,
  },
  {
    id: 'p-010',
    slug: 'pdm-delina',
    aliases: ['делина'],
    illustration: 'pdm-delina',
    brand: 'Parfums de Marly',
    name: 'Delina',
    concentration: 'EDP',
    gender: 'female',
    vibes: ['evening', 'gift'],
    notes: {
      top: ['личи', 'ревень', 'бергамот'],
      heart: ['турецкая роза', 'пион'],
      base: ['ваниль', 'кашемировое дерево', 'мускус'],
    },
    description: 'Роскошная роза с личи и ревенем. Женственный и запоминающийся аромат.',
    variants: [{ volumeMl: 75, price: 13900, inStock: true }],
    isNew: true,
  },
  {
    id: 'p-011',
    slug: 'versace-dylan-blue-femme',
    aliases: ['дилан блю'],
    illustration: 'versace-dylan-blue-femme',
    brand: 'Versace',
    name: 'Dylan Blue Pour Femme',
    concentration: 'EDP',
    gender: 'female',
    vibes: ['fresh', 'office'],
    notes: {
      top: ['чёрная смородина', 'зелёное яблоко', 'клевер'],
      heart: ['персик', 'роза', 'жасмин'],
      base: ['мускус', 'пачули', 'стиракс'],
    },
    description: 'Свежий фруктово-цветочный аромат: яблоко, персик и роза.',
    variants: [{ volumeMl: 100, price: 5200, inStock: true }],
  },
  {
    id: 'p-012',
    slug: 'creed-silver-mountain-water',
    aliases: ['сильвер маунтин'],
    illustration: 'creed-silver-mountain-water',
    brand: 'Creed',
    name: 'Silver Mountain Water',
    concentration: 'EDP',
    gender: 'unisex',
    vibes: ['fresh', 'office'],
    notes: {
      top: ['бергамот', 'мандарин'],
      heart: ['зелёный чай', 'чёрная смородина'],
      base: ['мускус', 'сандал', 'гальбанум'],
    },
    description: 'Чистый и прозрачный, как горный ручей. Зелёный чай и цитрусы.',
    variants: [{ volumeMl: 100, price: 13500, inStock: true }],
  },
];
