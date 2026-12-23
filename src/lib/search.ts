/**
 * SEARCH
 * ------------------------------------------------------------------
 * People type brand names in different ways. All of these find Dior:
 *   "dior"   normal
 *   "диор"   in Cyrillic (BRAND_ALIASES below + `aliases` of a product)
 *   "вшщк"   forgot to switch the keyboard from Russian to English
 */
import type { Product } from '../types/product';
import { GENDER_LABELS } from '../utils/format';
import { allNotes } from './scent';

/** Cyrillic spellings of brands. Add a line when you add a new brand. */
const BRAND_ALIASES: Record<string, string[]> = {
  Dior: ['диор', 'кристиан диор'],
  Chanel: ['шанель'],
  Versace: ['версаче', 'версачи'],
  Creed: ['крид'],
  'Tom Ford': ['том форд'],
  Lattafa: ['латтафа', 'латафа'],
  'Parfums de Marly': ['марли', 'парфюм де марли'],
};

const RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбю';
const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";

const clean = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const switchLayout = (s: string) =>
  [...s.toLowerCase()].map((ch) => EN_KEYS[RU_KEYS.indexOf(ch)] ?? ch).join('');

function searchText(p: Product): string {
  return clean(
    [p.brand, p.name, p.concentration, GENDER_LABELS[p.gender], ...allNotes(p), ...(BRAND_ALIASES[p.brand] ?? []), ...(p.aliases ?? [])].join(' '),
  );
}

/** Every typed word must start some word of the perfume's text. */
export function searchProducts(products: Product[], query: string): Product[] {
  const find = (q: string) => {
    const words = clean(q).split(' ').filter(Boolean);
    if (!words.length) return [];
    return products.filter((p) => {
      const text = ` ${searchText(p)}`;
      return words.every((w) => text.includes(` ${w}`));
    });
  };
  if (!clean(query)) return products;
  const direct = find(query);
  return direct.length ? direct : find(switchLayout(query));
}
