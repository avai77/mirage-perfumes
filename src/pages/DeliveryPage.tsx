/** DELIVERY & PAYMENT PAGE */
import { SITE } from '../config/site';
import { whatsappLink } from '../services/orderService';

const FAQ = [
  { q: 'Как оформить заказ?', a: 'Добавьте ароматы в корзину и заполните форму. Заказ откроется в WhatsApp, останется нажать «Отправить».' },
  { q: 'Можно заказать аромат, которого нет на сайте?', a: 'Напишите нам название в WhatsApp, и мы проверим, можем ли его привезти.' },
  { q: 'Можно упаковать в подарок?', a: 'Напишите об этом в комментарии к заказу, и мы ответим в WhatsApp.' },
  { q: 'Когда платить?', a: 'После того как менеджер подтвердит заказ. Реквизиты пришлём в WhatsApp, на сайте оплаты нет.' },
];

export function DeliveryPage() {
  return (
    <>
      <div className="container page">
        <h1>Доставка и оплата</h1>
        <div className="facts">
          <section>
            <h2>{SITE.delivery.price}</h2>
            <p>Доставка {SITE.delivery.area}, в Бишкек и во все регионы.</p>
          </section>
          <section>
            <h2>{SITE.delivery.time}</h2>
            <p>Столько занимает доставка. После оформления менеджер напишет в WhatsApp и уточнит детали.</p>
          </section>
          <section>
            <h2>{SITE.pickupAddress}</h2>
            <p>Самовывоз в городе {SITE.city}. Шоурума нет, поэтому время согласуем заранее.</p>
          </section>
        </div>
      </div>
      <section className="section section--amber">
        <div className="container split">
          <h2>Как оплатить</h2>
          <ul className="plain">{SITE.paymentMethods.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <h2>Частые вопросы</h2>
          <div>
            {FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            <div className="actions">
              <a className="btn btn--dark" href={whatsappLink()} target="_blank" rel="noopener noreferrer">Задать свой вопрос</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
