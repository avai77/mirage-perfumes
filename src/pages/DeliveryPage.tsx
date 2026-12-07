/** DELIVERY & PAYMENT PAGE */
import { usePageTitle } from '../components/usePageTitle';
import { CardIcon, TruckIcon } from '../components/Icons';
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';

export function DeliveryPage() {
  usePageTitle('Доставка и оплата');
  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Покупателям</p>
          <h1 className="page-hero__title">Доставка и оплата</h1>
          <p className="page-hero__lead">Бесплатная доставка {SITE.delivery.area} за {SITE.delivery.time}.</p>
        </div>
      </div>

      <div className="container section info-grid">
        <section className="info-card" aria-labelledby="delivery-title">
          <TruckIcon />
          <h2 id="delivery-title">Доставка</h2>
          <ul>
            <li><strong>Бишкек и все регионы Кыргызстана:</strong> бесплатно, {SITE.delivery.time}.</li>
            <li><strong>Самовывоз:</strong> {SITE.city}, {SITE.pickupAddress}. Время согласуем заранее, шоурума нет.</li>
            <li>После оформления заказа менеджер свяжется с вами в WhatsApp и уточнит детали.</li>
          </ul>
        </section>

        <section className="info-card" aria-labelledby="payment-title">
          <CardIcon />
          <h2 id="payment-title">Оплата</h2>
          <ul>
            {SITE.paymentMethods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <p className="note">Онлайн-оплаты на сайте нет. Реквизиты для перевода пришлём в WhatsApp.</p>
        </section>

        <section className="info-card info-card--wide" aria-labelledby="faq-title">
          <h2 id="faq-title">Частые вопросы</h2>
          <details>
            <summary>Как оформить заказ?</summary>
            <p>Добавьте ароматы в корзину и заполните форму. Заказ откроется в WhatsApp, останется нажать «Отправить».</p>
          </details>
          <details>
            <summary>Можно заказать аромат, которого нет на сайте?</summary>
            <p>Да. Напишите нам в WhatsApp название аромата, и мы проверим, можем ли его привезти.</p>
          </details>
          <details>
            <summary>Можно упаковать в подарок?</summary>
            <p>Да, напишите об этом в комментарии к заказу.</p>
          </details>
          <p>
            <a className="btn btn--dark" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              Задать вопрос в WhatsApp
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
