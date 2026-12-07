/**
 * Site-wide settings: contacts, links, delivery and payment info.
 * ------------------------------------------------------------------
 * Change a value here and it updates everywhere on the site
 * (header, footer, cart, delivery page, WhatsApp messages...).
 */

export const SITE = {
  name: 'Mirage Perfumes',
  /** Short line used in the footer and page titles. */
  tagline: 'Нишевая и дизайнерская парфюмерия в Кыргызстане',

  /**
   * WhatsApp number in international format, digits only, no "+".
   * 0703 72 00 70  ->  996 703 72 00 70
   */
  whatsappNumber: '996703720070',
  /** How the phone number is shown to visitors. */
  phoneDisplay: '+996 703 72 00 70',

  instagramUrl: 'https://www.instagram.com/mirage_perfumes.kg/',
  instagramHandle: '@mirage_perfumes.kg',
  telegramUrl: 'https://t.me/mirage_perumes',

  /** Pickup address (there is no showroom, pickup is by arrangement). */
  city: 'Бишкек',
  pickupAddress: 'Джал-23, 37',

  delivery: {
    price: 'Бесплатно',
    time: '1–2 дня',
    area: 'по всему Кыргызстану',
  },

  /** Payment methods shown on the delivery page and in the order form. */
  paymentMethods: [
    'Mbank',
    'O!Деньги',
    'Перевод по номеру телефона',
    'Наличными при самовывозе',
  ],

  /** Cities offered in the order form. "Другой город" lets people type their own. */
  cities: [
    'Бишкек',
    'Ош',
    'Джалал-Абад',
    'Каракол',
    'Токмок',
    'Кара-Балта',
    'Нарын',
    'Талас',
    'Баткен',
    'Чолпон-Ата',
    'Другой город',
  ],
} as const;

/** Currency label used next to every price. */
export const CURRENCY = 'сом';
