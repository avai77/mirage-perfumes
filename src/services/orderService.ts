/**
 * ORDER SERVICE
 * ------------------------------------------------------------------
 * The ONLY place where an order leaves the website.
 *
 * Today: builds a readable Russian message and opens WhatsApp with it,
 * so the customer just presses "Send".
 *
 * Later with a CRM: inside `submitOrder`, first POST the order to the CRM
 * (so it is saved as a deal/lead), then still open WhatsApp if you like:
 *
 *   await fetch('https://your-crm.example/api/orders', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(order),
 *   });
 *
 * The cart page calls `submitOrder(order)` and doesn't care what happens inside.
 */
import { CURRENCY, SITE } from '../config/site';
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

  lines.push('Здравствуйте! Хочу оформить заказ на сайте Mirage Perfumes:');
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

/**
 * Sends the order. Returns the WhatsApp link that was opened, which the
 * page can show as a fallback button if a popup blocker stopped it.
 */
export async function submitOrder(order: Order): Promise<string> {
  // >>> CRM: save the order here before opening WhatsApp (see comment at the top).
  const link = whatsappLink(buildOrderMessage(order));
  window.open(link, '_blank', 'noopener');
  return link;
}

// Re-exported so pages can show "сом" without importing the config separately.
export { CURRENCY };
