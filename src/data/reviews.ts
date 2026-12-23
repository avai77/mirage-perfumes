/**
 * CUSTOMER REVIEWS
 * ------------------------------------------------------------------
 * Empty on purpose: while there are no real reviews, the home page shows
 * a link to Instagram instead. As soon as you add the first one, the
 * reviews section appears by itself. Please publish only real reviews,
 * with the customer's permission. Example:
 *
 *   { id: 'r-1', author: 'Айгерим', city: 'Ош', text: '...', product: 'Lattafa Yara' },
 */
export interface Review {
  id: string;
  author: string;
  city: string;
  text: string;
  /** Which perfume was bought (optional). */
  product?: string;
}

export const REVIEWS: Review[] = [];
