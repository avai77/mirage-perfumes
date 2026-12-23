import { CURRENCY } from '../config/site';
import type { Concentration, Gender, Vibe } from '../types/product';

/** 12500 -> "12 500 сом" (Russian thousands separator). */
export function formatPrice(value: number): string {
  return `${value.toLocaleString('ru-RU')}\u00a0${CURRENCY}`; // \u00a0 = space that never wraps
}

/** Russian labels for gender filter values. */
export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Для него',
  female: 'Для неё',
  unisex: 'Унисекс',
};

/** Russian labels and short descriptions for the scent vibes. */
export const VIBE_LABELS: Record<Vibe, { title: string; text: string }> = {
  fresh: {
    title: 'На каждый день',
    text: 'Лёгкие и свежие: цитрусы, море, зелень.',
  },
  evening: {
    title: 'Для вечера',
    text: 'Тёплые, пряные и сладкие, для свиданий и встреч.',
  },
  office: {
    title: 'На работу',
    text: 'Чистые и сдержанные, уместны в любой обстановке.',
  },
  gift: {
    title: 'В подарок',
    text: 'Ароматы, которые приятно дарить и получать.',
  },
};

export const CONCENTRATION_LABELS: Record<Concentration, string> = {
  EDC: 'Eau de Cologne',
  EDT: 'Eau de Toilette',
  EDP: 'Eau de Parfum',
  Parfum: 'Parfum',
  Extrait: 'Extrait de Parfum',
};

/** Russian plural helper: plural(3, ['аромат','аромата','ароматов']) -> "аромата". */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

/** Address of a file from /public. Works even if the site is hosted in a sub-folder. */
export function publicUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
