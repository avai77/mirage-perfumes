/**
 * ORDER SERVICE
 * ------------------------------------------------------------------
 * The ONLY place where an order leaves the website.
 *
 * Today: builds a readable Russian message and opens WhatsApp with it,
 * so the customer just presses "Send".
 *
 * With a CRM or Telegram notifications: set `ordersApi: true` in
 * config/site.ts. Each order is then also sent to our own /api/orders
 * (worker/index.ts), which passes it on. The secret keys live there, on the
 * server, and never in this code, because anyone can read website code.
 *
 * The cart page calls `submitOrder(order)` and doesn't care what happens inside.
 */
import { SITE } from '../config/site';
import { formatPrice } from '../utils/format';
import type { CartItem } from '../context/cartTypes';

export type DeliveryMethod = 'delivery' | 'pickup';

/** Everything the customer typed into the order form. */
export interface CustomerDetails {
  name: string;
  phone: string;
  city: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: string;
  comment: string;
}

export interface Order {
  /** Short number the customer and the manager both see, e.g. "2312-4821". */
  number: string;
  items: CartItem[];
  customer: CustomerDetails;
  total: number;
  /** ISO date, handy for a CRM. */
  createdAt: string;
}

/** Link that opens a WhatsApp chat with an optional pre-filled text. */
export function whatsappLink(text?: string): string {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Turns an order into the text the customer sends in WhatsApp. */
export function buildOrderMessage(order: Order): string {
  const { customer } = order;
  const lines: string[] = [];

  lines.push(`Здравствуйте! Заказ № ${order.number} с сайта Mirage Perfumes:`);
  lines.push('');
  order.items.forEach((item, i) => {
    lines.push(
      `${i + 1}. ${item.brand} ${item.name} ${item.concentration}, ${item.volumeMl} мл × ${item.quantity} = ${formatPrice(item.price * item.quantity)}`,
    );
  });
  lines.push('');
  lines.push(`Итого: ${formatPrice(order.total)}`);
  lines.push('');
  lines.push(`Имя: ${customer.name}`);
  lines.push(`Телефон: ${customer.phone}`);
  if (customer.deliveryMethod === 'delivery') {
    lines.push(`Доставка: ${customer.city}, ${customer.address}`);
  } else {
    lines.push(`Самовывоз: ${SITE.city}, ${SITE.pickupAddress}`);
  }
  lines.push(`Оплата: ${customer.paymentMethod}`);
  if (customer.comment.trim()) lines.push(`Комментарий: ${customer.comment.trim()}`);

  return lines.join('\n');
}

/** Quick question about one perfume (used by the "Спросить в WhatsApp" buttons). */
export function buildQuestionMessage(productTitle: string, volumeMl?: number): string {
  const size = volumeMl ? `, ${volumeMl} мл` : '';
  return `Здравствуйте! Интересует аромат ${productTitle}${size}. Есть в наличии?`;
}

/** "2312-4821": day + month + 4 random digits. Easy to say over the phone. */
export function newOrderNumber(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(now.getDate())}${two(now.getMonth() + 1)}-${1000 + Math.floor(Math.random() * 9000)}`;
}

/**
 * Sends the order. Returns the WhatsApp link that was opened, so the page can
 * offer it again if the browser blocked the new window.
 */
export function submitOrder(order: Order): string {
  if (SITE.ordersApi) {
    // `keepalive` lets the request finish even while WhatsApp is opening.
    // A failure must never stop the customer: WhatsApp still gets the order.
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
      keepalive: true,
    }).catch(() => {});
  }
  const link = whatsappLink(buildOrderMessage(order));
  // Open straight away, in the same click: browsers block windows opened later.
  window.open(link, '_blank', 'noopener');
  return link;
}

/** Asking for a perfume that is not on the site. */
export function buildWishMessage(wish: string): string {
  return `Здравствуйте! Ищу аромат «${wish}». Можете помочь?`;
}
