/** Checks the logic that would cost money if it broke. Run with `npm test`. */
import { describe, expect, it, vi } from 'vitest';
import type { CartItem } from '../src/context/cartTypes';
import { PRODUCTS } from '../src/data/products';
import { FAMILY_IDS, familyShare } from '../src/lib/scent';
import type { Vibe } from '../src/types/product';
import { SHELF } from './fixtures';
import { findScents, lowestPrice, scentProfile, similarProducts } from '../src/lib/scent';
import { searchProducts } from '../src/lib/search';
import { buildOrderMessage, newOrderNumber, normalizePhone, type Order } from '../src/services/orderService';
import { filterProducts, sortProducts } from '../src/services/productService';
import { handleOrder, isOrder, pricesMatch } from '../worker/index';

const item: CartItem = {
  productId: 'p-1', slug: 'x', brand: 'Dior', name: 'Sauvage', concentration: 'EDP', volumeMl: 60, quantity: 2, price: 5900,
};
const order: Order = {
  number: '2312-4821', items: [item], total: 11800, createdAt: '2026-12-23T10:00:00Z',
  customer: { name: 'Айбек', phone: '0700 123 456', city: 'Ош', address: 'Ленина 1', deliveryMethod: 'delivery', paymentMethod: 'Mbank', comment: '' },
};

describe('search', () => {
  it.each([
    ['dior', 'dior-sauvage-edp'], ['ДИОР', 'dior-sauvage-edp'], ['вшщк', 'dior-sauvage-edp'],
    ['savage', 'dior-sauvage-edp'], ['shanel', 'chanel-coco-mademoiselle'], ['lataffa', 'lattafa-yara'],
    ['авентос', 'creed-aventus'], ['дельина', 'pdm-delina'], ['хамрах', 'lattafa-khamrah'], ['тобако', 'tom-ford-tobacco-vanille'],
    ['том форд табак', 'tom-ford-tobacco-vanille'], ['coco mademoiselle 50', 'chanel-coco-mademoiselle'],
    ['женские духи', 'pdm-delina'], ['мужские', 'creed-aventus'], ['ванильный', 'lattafa-asad'], ['сладкий', 'lattafa-khamrah'],
    ['свежий', 'creed-silver-mountain-water'], ['подарок', 'pdm-delina'], ['100 мл', 'lattafa-yara'],
  ])('"%s" finds %s', (query, slug) => {
    expect(searchProducts(SHELF, query).map((p) => p.slug)).toContain(slug);
  });
  it('a correct query does not pick up lookalikes', () => {
    expect(searchProducts(SHELF, 'диор').map((p) => p.brand)).toEqual(['Dior']);
    expect(searchProducts(SHELF, 'женские').every((p) => p.gender === 'female')).toBe(true);
  });
  it('shows everything for an empty query or just "духи", nothing for nonsense', () => {
    for (const q of ['  ', 'духи']) expect(searchProducts(SHELF, q)).toHaveLength(SHELF.length);
    for (const q of ['zzzz', '!!!', '🌸', 'gucci']) expect(searchProducts(SHELF, q)).toEqual([]);
  });
});

describe('catalog', () => {
  it('combines filters', () => {
    const list = filterProducts(SHELF, { brands: ['Lattafa', 'Creed'], gender: 'male', maxPrice: 3000 });
    expect(list.map((p) => p.slug)).toEqual(['lattafa-asad']);
  });
  it('sorts by price', () => {
    const prices = sortProducts(SHELF, 'price-asc').map(lowestPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('scent finder', () => {
  it('is honest for every combination of answers', () => {
    for (const family of FAMILY_IDS)
      for (const gender of ['male', 'female', 'any'] as const)
        for (const vibe of ['fresh', 'evening', 'office', 'gift'] as Vibe[])
          for (const budget of [0, 4000, 8000])
            for (const { product, reasons, misses } of findScents(SHELF, { family, gender, vibe, budget })) {
              expect(reasons.length).toBeGreaterThan(0);
              if (budget) expect(lowestPrice(product)).toBeLessThanOrEqual(budget);
              if (gender !== 'any') expect([gender, 'unisex']).toContain(product.gender);
              // Shown as a full match only if both the scent and the occasion fit.
              const fits = familyShare(product, family) >= 0.2 && product.vibes.includes(vibe);
              expect(misses.length === 0).toBe(fits);
            }
  });
  it('profile adds up to 100% and similar perfumes exclude the perfume itself', () => {
    for (const p of SHELF) {
      expect(scentProfile(p).reduce((s, x) => s + x.share, 0)).toBeCloseTo(1);
      expect(similarProducts(p, SHELF).map((x) => x.product.id)).not.toContain(p.id);
    }
  });
});

describe('phone', () => {
  it.each([
    ['0700 123 456', '+996700123456'], ['700123456', '+996700123456'], ['+996 (700) 123-456', '+996700123456'],
    ['+7 777 123 45 67', '+77771234567'], ['8 777 123 45 67', '+77771234567'],
    ['0000000000', null], ['123', null], ['', null],
  ])('%s -> %s', (typed, result) => expect(normalizePhone(typed)).toBe(result));
});

describe('order', () => {
  it('writes the full order into the WhatsApp text', () => {
    const text = buildOrderMessage(order).replace(/\u00a0/g, ' ');
    for (const part of ['2312-4821', 'Dior Sauvage EDP, 60 мл × 2 = 11 800 сом', 'Итого: 11 800 сом', 'Ош, Ленина 1', 'Mbank']) {
      expect(text).toContain(part);
    }
  });
  it('makes short order numbers', () => {
    expect(newOrderNumber(new Date(2026, 11, 5))).toMatch(/^0512-\d{4}$/);
  });
});

describe('orders API', () => {
  const send = (body: unknown, origin = 'https://shop.test', env = {}) =>
    handleOrder(new Request('https://shop.test/api/orders', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify(body) }), env);

  it('accepts only real orders from our own site', async () => {
    expect(isOrder(order)).toBe(true);
    expect((await send(order, 'https://evil.test')).status).toBe(403);
    expect((await send({ hello: 1 })).status).toBe(400);
    expect((await send({ ...order, items: [] })).status).toBe(400);
    expect((await send(order)).status).toBe(503); // nothing connected yet
  });
  it('notices changed prices and floods', async () => {
    const real = PRODUCTS[0];
    const line = { ...item, productId: real.id, volumeMl: real.variants[0].volumeMl, price: real.variants[0].price, quantity: 1 };
    expect(pricesMatch({ ...order, items: [line], total: line.price } as never)).toBe(true);
    expect(pricesMatch({ ...order, items: [{ ...line, price: 1 }], total: 1 } as never)).toBe(false);
    expect((await send(order, undefined, { ORDER_LIMIT: { limit: async () => ({ success: false }) } })).status).toBe(429);
  });
  it('passes the order to Telegram and the CRM, and reports a failure', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url);
      return new Response(null, { status: url.includes('crm') ? 500 : 200 });
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const telegram = { TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '1' };
    expect((await send(order, undefined, telegram)).status).toBe(204);
    expect((await send(order, undefined, { ...telegram, CRM_WEBHOOK_URL: 'https://crm.test' })).status).toBe(502);
    expect(calls).toEqual(['https://api.telegram.org/bott/sendMessage', 'https://api.telegram.org/bott/sendMessage', 'https://crm.test']);
    vi.unstubAllGlobals();
  });
});
