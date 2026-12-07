/**
 * PLACEHOLDER REVIEWS
 * ------------------------------------------------------------------
 * Replace these with real customer reviews (for example from the
 * "Отзывы" highlight on Instagram). Please only publish real reviews
 * from real customers, with their permission.
 */
export interface Review {
  id: string;
  author: string;
  city: string;
  /** 1 to 5 */
  rating: number;
  text: string;
  /** Which perfume was bought (optional). */
  product?: string;
}

export const REVIEWS: Review[] = [
  {
    id: 'r-1',
    author: 'Имя покупателя',
    city: 'Бишкек',
    rating: 5,
    text: 'Пример отзыва. Замените этот текст настоящим отзывом покупателя из Instagram.',
    product: 'Название аромата',
  },
  {
    id: 'r-2',
    author: 'Имя покупателя',
    city: 'Ош',
    rating: 5,
    text: 'Пример отзыва. Здесь будет рассказ клиента о доставке, упаковке и аромате.',
    product: 'Название аромата',
  },
  {
    id: 'r-3',
    author: 'Имя покупателя',
    city: 'Каракол',
    rating: 5,
    text: 'Пример отзыва. Отзывы лучше брать из реальных сообщений и сторис с согласия клиента.',
    product: 'Название аромата',
  },
];
