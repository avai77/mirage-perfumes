/**
 * SEARCH
 * ------------------------------------------------------------------
 * People type brand names in different ways. All of these find Dior:
 *   "dior"   normal
 *   "диор"   in Cyrillic (BRAND_ALIASES below + `aliases` of a product)
 *   "вшщк"   forgot to switch the keyboard from Russian to English
 *   "диорр"  with a typo
 * Everyday words work too: "мужские духи", "сладкий", "подарок", "100 мл".
 */
import type { Gender, Product, Vibe } from '../types/product';
import { allNotes, familyShare, FAMILIES, FAMILY_IDS, type Family } from './scent';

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

/** Words people use for "who, when and what kind", added to the perfumes they fit. */
const GENDER_WORDS: Record<Gender, string> = {
  male: 'мужской мужские мужчине мужчинам для него',
  female: 'женский женские женщине девушке для нее',
  unisex: 'унисекс',
};
const VIBE_WORDS: Record<Vibe, string> = {
  fresh: 'каждый день повседневный летний',
  evening: 'вечер вечерний свидание',
  office: 'работа офис деловой',
  gift: 'подарок подарочный',
};
const FAMILY_WORDS: Record<Family, string> = {
  fresh: 'свежий свежие свежесть цитрус цитрусовый',
  floral: 'цветочный цветы',
  fruit: 'фруктовый фрукты',
  spice: 'пряный пряности восточный',
  sweet: 'сладкий сладкие сладость',
  wood: 'древесный дерево мускусный',
};
/** Words that say nothing about WHICH perfume, so they are skipped. */
const FILLER = new Set(['духи', 'парфюм', 'парфюмерия', 'аромат', 'ароматы', 'запах', 'вода', 'туалетная', 'парфюмерная', 'для', 'на', 'в', 'с', 'и', 'perfume', 'parfum']);

const RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбю';
const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";

const clean = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();

const switchLayout = (s: string) =>
  [...s.toLowerCase()].map((ch) => EN_KEYS[RU_KEYS.indexOf(ch)] ?? ch).join('');

/** Every word a perfume can be found by. */
function wordsOf(p: Product): string[] {
  return clean([
    p.brand, p.name, p.concentration, GENDER_WORDS[p.gender],
    ...allNotes(p),
    ...(BRAND_ALIASES[p.brand] ?? []), ...(p.aliases ?? []),
    ...p.vibes.map((v) => VIBE_WORDS[v]),
    ...FAMILY_IDS.filter((f) => familyShare(p, f) >= 0.2).map((f) => `${FAMILY_WORDS[f]} ${FAMILIES[f].label}`),
    ...p.variants.map((v) => `${v.volumeMl} мл ml ${v.volumeMl}ml ${v.volumeMl}мл`),
  ].join(' ')).split(' ');
}

/** How many letters must change to turn `a` into `b` (Levenshtein distance). */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const startsWith = (word: string, typed: string) => word.startsWith(typed);

/** Same beginning ("ванильный" and "ваниль") or one or two wrong letters. Never for numbers. */
function looksLike(word: string, typed: string): boolean {
  if (typed.length < 4 || /\d/.test(typed)) return word.startsWith(typed);
  let common = 0;
  while (common < word.length && word[common] === typed[common]) common++;
  if (common >= 5) return true;
  return distance(word, typed) <= (typed.length >= 7 ? 2 : 1);
}

/** Every typed word must match some word of the perfume. */
export function searchProducts(products: Product[], query: string): Product[] {
  if (!query.trim()) return products;

  const find = (q: string, matches: (word: string, typed: string) => boolean) => {
    const typed = clean(q).split(' ').filter((w) => w && !FILLER.has(w));
    // Only "духи" typed: show everything. Only "!!!" typed: nothing to look for.
    if (!typed.length) return clean(q) ? products : [];
    return products.filter((p) => {
      const words = wordsOf(p);
      return typed.every((t) => words.some((w) => matches(w, t)));
    });
  };

  // From strict to forgiving, so a correct query never picks up lookalikes.
  const attempts = [
    () => find(query, startsWith),
    () => find(switchLayout(query), startsWith),
    () => find(query, looksLike),
  ];
  for (const attempt of attempts) {
    const found = attempt();
    if (found.length) return found;
  }
  return [];
}
