/**
 * SMALL SERVER PART (Cloudflare Worker), used only for POST /api/orders.
 * ------------------------------------------------------------------
 * The pages are plain files that Cloudflare serves by itself. This code gets
 * each order from the website and passes it on to:
 *   - a Telegram chat, if TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set;
 *   - a CRM or any webhook (amoCRM, Bitrix24, Google Sheets, Make...), if
 *     CRM_WEBHOOK_URL is set. It receives the order as JSON.
 * Set them in Cloudflare: the Worker -> Settings -> Variables and Secrets,
 * type "Secret". Never write them in the code: this repository is public.
 *
 * The website calls this only when `ordersApi: true` in src/config/site.ts.
 */
import { PRODUCTS } from '../src/data/products';

export interface Env {
  /** Set in wrangler.jsonc: at most 5 orders a minute from one address. */
  ORDER_LIMIT?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  CRM_WEBHOOK_URL?: string;
}

interface OrderIn {
  number: string;
  createdAt: string;
  total: number;
  items: { productId: string; brand: string; name: string; concentration: string; volumeMl: number; quantity: number; price: number }[];
  customer: Record<'name' | 'phone' | 'city' | 'address' | 'deliveryMethod' | 'paymentMethod' | 'comment', string>;
}

const MAX_BYTES = 20_000;

/** Anyone can call a public address, so check that this really looks like an order. */
export function isOrder(x: unknown): x is OrderIn {
  const o = x as OrderIn | null;
  const text = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
  const count = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0;
  return (
    !!o && typeof o === 'object' &&
    text(o.number, 20) && text(o.createdAt, 40) && count(o.total) &&
    Array.isArray(o.items) && o.items.length > 0 && o.items.length <= 50 &&
    o.items.every((i) => !!i && text(i.productId, 60) && text(i.brand, 80) && text(i.name, 120) && text(i.concentration, 20) &&
      count(i.volumeMl) && count(i.quantity) && count(i.price)) &&
    !!o.customer && text(o.customer.name, 100) && /^[+\d\s()-]{9,25}$/.test(o.customer.phone) &&
    text(o.customer.city, 100) && text(o.customer.address, 300) && text(o.customer.deliveryMethod, 20) &&
    text(o.customer.paymentMethod, 60) && text(o.customer.comment, 1000)
  );
}

/**
 * Prices come from the visitor's browser, where they can be changed. Compares
 * them with our catalog. If products move to a CRM, compare with the CRM here.
 */
export function pricesMatch(o: OrderIn): boolean {
  const sum = o.items.reduce((s, i) => s + i.price * i.quantity, 0);
  return sum === o.total && o.items.every((i) =>
    PRODUCTS.find((p) => p.id === i.productId)?.variants.find((v) => v.volumeMl === i.volumeMl)?.price === i.price);
}

export function telegramText(o: OrderIn): string {
  const c = o.customer;
  return [
    `Новый заказ № ${o.number}`,
    '',
    ...o.items.map((i) => `${i.brand} ${i.name} ${i.concentration}, ${i.volumeMl} мл × ${i.quantity}, ${i.price * i.quantity} сом`),
    `Итого: ${o.total} сом`,
    ...(pricesMatch(o) ? [] : ['Внимание: цены не совпадают с каталогом, проверьте.']),
    '',
    `${c.name}, ${c.phone}`,
    c.deliveryMethod === 'pickup' ? 'Самовывоз' : `Доставка: ${c.city}, ${c.address}`,
    `Оплата: ${c.paymentMethod}`,
    ...(c.comment ? [`Комментарий: ${c.comment}`] : []),
  ].join('\n');
}

const post = (url: string, data: unknown) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); });

export async function handleOrder(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  // Stops other websites. Scripts can fake this header, hence the limit below.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });

  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.ORDER_LIMIT && !(await env.ORDER_LIMIT.limit({ key: visitor })).success) return new Response('Too many orders', { status: 429 });

  const body = await request.text();
  if (body.length > MAX_BYTES) return new Response('Too large', { status: 413 });
  let order: unknown;
  try {
    order = JSON.parse(body);
  } catch {
    return new Response('Bad JSON', { status: 400 });
  }
  if (!isOrder(order)) return new Response('Not an order', { status: 400 });

  const jobs: Promise<void>[] = [];
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    jobs.push(post(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { chat_id: env.TELEGRAM_CHAT_ID, text: telegramText(order) }));
  }
  if (env.CRM_WEBHOOK_URL) jobs.push(post(env.CRM_WEBHOOK_URL, { ...order, pricesMatch: pricesMatch(order) }));
  if (!jobs.length) return new Response('Orders are not connected yet', { status: 503 });

  const failed = (await Promise.allSettled(jobs)).filter((r) => r.status === 'rejected');
  // Visible in Cloudflare -> Worker -> Logs. No customer details, only the number.
  failed.forEach((f) => console.error(`Order ${order.number} was not delivered:`, f.reason instanceof Error ? f.reason.message : 'error'));
  return new Response(null, { status: failed.length ? 502 : 204 });
}

export default {
  fetch(request: Request, env: Env) {
    return new URL(request.url).pathname === '/api/orders' ? handleOrder(request, env) : new Response('Not found', { status: 404 });
  },
};
