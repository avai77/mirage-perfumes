/**
 * SCENT LOGIC
 * ------------------------------------------------------------------
 * Every note belongs to one "family" (fresh, floral, sweet...). From the
 * notes alone the site can then work out:
 *   - the scent profile bars on the perfume page   -> scentProfile()
 *   - "similar by notes" recommendations           -> similarProducts()
 *   - the results of the scent finder              -> findScents()
 *
 * When you add a perfume with a note that is not in the list, add the note
 * to a family below. `npm run build` prints the notes it doesn't know.
 */
import type { Gender, Product, Vibe } from '../types/product';
import { VIBE_LABELS } from '../utils/format';

export type Family = 'fresh' | 'floral' | 'fruit' | 'spice' | 'sweet' | 'wood';

export const FAMILIES: Record<Family, { label: string; hint: string; notes: string[] }> = {
  fresh: {
    label: 'Свежесть',
    hint: 'цитрусы, море, зелень',
    notes: ['бергамот', 'апельсин', 'лимон', 'мандарин', 'нероли', 'морские ноты', 'альдегиды', 'мята',
      'зелёный чай', 'гальбанум', 'клевер', 'лаванда', 'грейпфрут', 'лайм'],
  },
  floral: {
    label: 'Цветы',
    hint: 'роза, жасмин, пион',
    notes: ['роза', 'турецкая роза', 'жасмин', 'пион', 'ирис', 'тубероза', 'орхидея', 'гелиотроп', 'герань',
      'фиалка', 'иланг-иланг', 'ландыш'],
  },
  fruit: {
    label: 'Фрукты',
    hint: 'яблоко, смородина, личи',
    notes: ['зелёное яблоко', 'ананас', 'чёрная смородина', 'личи', 'ревень', 'персик', 'тропические фрукты',
      'груша', 'малина', 'слива'],
  },
  spice: {
    label: 'Пряности',
    hint: 'корица, бадьян, перец',
    notes: ['перец', 'чёрный перец', 'бадьян', 'мускатный орех', 'корица', 'специи', 'табак', 'табачный лист',
      'кардамон', 'шафран', 'имбирь'],
  },
  sweet: {
    label: 'Сладость',
    hint: 'ваниль, пралине, какао',
    notes: ['ваниль', 'бобы тонка', 'какао', 'пралине', 'финики', 'сухофрукты', 'кофе', 'гурманские ноты',
      'карамель', 'мёд', 'бензоин'],
  },
  wood: {
    label: 'Дерево и мускус',
    hint: 'кедр, сандал, амбра',
    notes: ['кедр', 'ветивер', 'сандал', 'пачули', 'берёза', 'дубовый мох', 'древесные ноты', 'кашемировое дерево',
      'мускус', 'белый мускус', 'амбра', 'амброксан', 'мирра', 'стиракс', 'уд', 'кожа', 'ладан'],
  },
};

export const FAMILY_IDS = Object.keys(FAMILIES) as Family[];

const FAMILY_OF = new Map(FAMILY_IDS.flatMap((f) => FAMILIES[f].notes.map((n) => [n, f] as const)));

export const familyOf = (note: string): Family | undefined => FAMILY_OF.get(note.toLowerCase());

export const allNotes = (p: Product): string[] => [...p.notes.top, ...p.notes.heart, ...p.notes.base];

/**
 * Rough character of a perfume: the share of each family among its notes,
 * strongest first, adding up to 1. The first note of each layer counts double,
 * because it is the one people notice most. It is a guide, not a recipe.
 */
export function scentProfile(product: Product): { family: Family; share: number }[] {
  const counts = new Map<Family, number>();
  for (const layer of [product.notes.top, product.notes.heart, product.notes.base]) {
    layer.forEach((note, i) => {
      const f = familyOf(note);
      if (f) counts.set(f, (counts.get(f) ?? 0) + (i === 0 ? 2 : 1));
    });
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0) || 1;
  return [...counts]
    .map(([family, n]) => ({ family, share: n / total }))
    .sort((a, b) => b.share - a.share);
}

export const familyShare = (p: Product, f: Family) => scentProfile(p).find((x) => x.family === f)?.share ?? 0;

/** Perfumes that smell alike: shared notes count most, then a similar family balance. */
export function similarProducts(product: Product, all: Product[], limit = 4) {
  const mine = new Set(allNotes(product));
  return all
    .filter((p) => p.id !== product.id)
    .map((p) => {
      const shared = [...new Set(allNotes(p))].filter((n) => mine.has(n));
      const overlap = FAMILY_IDS.reduce((s, f) => s + Math.min(familyShare(product, f), familyShare(p, f)), 0);
      const sameGender = p.gender === product.gender || p.gender === 'unisex' || product.gender === 'unisex';
      return { product: p, shared, score: shared.length + overlap * 3 + (sameGender ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/* ---------------------------- Scent finder ---------------------------- */

export interface FinderAnswers {
  gender?: Gender | 'any';
  vibe?: Vibe;
  family?: Family;
  /** Highest acceptable price in som. 0 = any. */
  budget?: number;
}

export interface FinderMatch {
  product: Product;
  /** Short Russian reasons shown on the result card. */
  reasons: string[];
  /** What does NOT match the answers. Empty = a full match. */
  misses: string[];
}

export const lowestPrice = (p: Product) => {
  const inStock = p.variants.filter((v) => v.inStock);
  return Math.min(...(inStock.length ? inStock : p.variants).map((v) => v.price));
};

/** A perfume "belongs" to a family when at least this share of its character is from it. */
const FAMILY_MIN = 0.2;

/**
 * Matches for the answers, best first. "For whom", budget and stock are strict.
 * A perfume that misses either the scent or the occasion is still returned, but
 * says so in `misses`; one that misses both is not suggested at all.
 */
export function findScents(all: Product[], a: FinderAnswers, limit = 3): FinderMatch[] {
  return all
    .filter((p) => !a.gender || a.gender === 'any' || p.gender === a.gender || p.gender === 'unisex')
    .filter((p) => !a.budget || lowestPrice(p) <= a.budget)
    .filter((p) => p.variants.some((v) => v.inStock))
    .map((product) => {
      const reasons: string[] = [];
      const misses: string[] = [];
      const share = a.family ? familyShare(product, a.family) : 0;
      if (a.family && share >= FAMILY_MIN) {
        const notes = allNotes(product).filter((n) => familyOf(n) === a.family);
        reasons.push([...new Set(notes)].slice(0, 3).join(', '));
      } else if (a.family) {
        misses.push(`здесь главное ${FAMILIES[scentProfile(product)[0].family].label.toLowerCase()}`);
      }
      if (a.vibe && product.vibes.includes(a.vibe)) reasons.push(VIBE_REASON[a.vibe]);
      else if (a.vibe) misses.push(`скорее ${product.vibes.map((v) => VIBE_LABELS[v].title.toLowerCase()).join(', ')}`);
      return { product, reasons, misses, score: share * 4 + (product.isBestseller ? 0.2 : 0) - misses.length * 10 };
    })
    .filter((m) => m.misses.length < 2)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
}

const VIBE_REASON: Record<Vibe, string> = {
  fresh: 'на каждый день',
  evening: 'для вечера',
  office: 'уместен на работе',
  gift: 'хорош в подарок',
};
