/** Checks the logic that would cost money if it broke. Run with `npm test`. */
import { describe, expect, it, vi } from 'vitest';
import type { CartItem } from '../src/context/cartTypes';
import { PRODUCTS } from '../src/data/products';
import { allNotes, familyOf, findScents, lowestPrice, scentProfile, similarProducts } from '../src/lib/scent';
import { searchProducts } from '../src/lib/search';
import { buildOrderMessage, newOrderNumber, type Order } from '../src/services/orderService';
import { filterProducts, sortProducts } from '../src/services/productService';
import { handleOrder, isOrder } from '../worker/index';

const found = (q: string) => searchProducts(PRODUCTS, q).map((p) => p.brand);

const item: CartItem = {
  productId: 'p-1', slug: 'x', brand: 'Dior', name: 'Sauvage', concentration: 'EDP', volumeMl: 60, quantity: 2, price: 5900,
};
const order: Order = {
  number: '2312-4821', items: [item], total: 11800, createdAt: '2026-12-23T10:00:00Z',
  customer: { name: 'Айбек', phone: '0700 123 456', city: 'Ош', address: 'Ленина 1', deliveryMethod: 'delivery', paymentMethod: 'Mbank', comment: '' },
};

describe('search', () => {
  it('finds a brand in Latin, in Cyrillic and in the wrong keyboard layout', () => {
    for (const q of ['dior', 'ДИОР', 'вшщк']) expect(found(q)).toEqual(['Dior']);
  });
  it('finds by note and by several words', () => {
    expect(found('ваниль').length).toBeGreaterThan(3);
    expect(searchProducts(PRODUCTS, 'том форд табак').map((p) => p.slug)).toEqual(['tom-ford-tobacco-vanille']);
  });
  it('returns everything for an empty query and nothing for nonsense', () => {
    expect(found('  ')).toHaveLength(PRODUCTS.length);
    expect(found('zzzz')).toEqual([]);
  });
});

describe('catalog', () => {
  it('combines filters', () => {
    const list = filterProducts(PRODUCTS, { brands: ['Lattafa', 'Creed'], gender: 'male', maxPrice: 3000 });
    expect(list.map((p) => p.slug)).toEqual(['lattafa-asad']);
  });
  it('sorts by price', () => {
    const prices = sortProducts(PRODUCTS, 'price-asc').map(lowestPrice);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});

describe('scent finder', () => {
  it('knows the family of every note in the catalog', () => {
    expect(PRODUCTS.flatMap(allNotes).filter((n) => !familyOf(n))).toEqual([]);
  });
  it('never breaks the budget or the "for whom" answer', () => {
    for (const { product } of findScents(PRODUCTS, { gender: 'female', budget: 8000, family: 'floral', vibe: 'office' })) {
      expect(product.gender).not.toBe('male');
      expect(lowestPrice(product)).toBeLessThanOrEqual(8000);
    }
  });
  it('profile adds up to 100% and similar perfumes exclude the perfume itself', () => {
    for (const p of PRODUCTS) {
      expect(scentProfile(p).reduce((s, x) => s + x.share, 0)).toBeCloseTo(1);
      expect(similarProducts(p, PRODUCTS).map((x) => x.product.id)).not.toContain(p.id);
    }
  });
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
