/**
 * Shown instead of a page that broke because of a bug. Without it React would
 * leave the customer on an empty screen.
 */
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';

export function ErrorPage() {
  return (
    <div className="container page empty">
      <h1>Что-то сломалось</h1>
      <p>Обновите страницу. Если не поможет, напишите нам, и мы примем заказ в WhatsApp: {SITE.phoneDisplay}.</p>
      <div className="actions">
        <a className="btn btn--dark" href={whatsappLink('Здравствуйте! Хочу сделать заказ, но страница сайта не открывается.')} target="_blank" rel="noopener noreferrer">
          Написать в WhatsApp
        </a>
        <button type="button" className="btn btn--line" onClick={() => window.location.reload()}>Обновить страницу</button>
      </div>
    </div>
  );
}
