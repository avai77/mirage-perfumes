/**
 * CART + ORDER FORM
 * The customer reviews the cart, fills in the form, and presses
 * "Отправить заказ в WhatsApp". The order goes through
 * services/orderService.ts — the one place to change when adding a CRM.
 */
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/ProductImage';
import { usePageTitle } from '../components/usePageTitle';
import { SITE } from '../config/site';
import { useCart } from '../context/useCart';
import { submitOrder, type CustomerDetails } from '../services/orderService';
import { formatPrice } from '../utils/format';

const EMPTY_FORM: CustomerDetails = {
  name: '',
  phone: '',
  city: 'Бишкек',
  address: '',
  deliveryMethod: 'delivery',
  paymentMethod: SITE.paymentMethods[0],
  comment: '',
};

type Errors = Partial<Record<keyof CustomerDetails, string>>;

/** Kyrgyz numbers: 0XXX XXX XXX or +996 XXX XXX XXX (spaces/dashes allowed). */
const PHONE_RE = /^(\+?996|0)\d{9}$/;

function validate(form: CustomerDetails, customCity: string): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 2) errors.name = 'Укажите ваше имя';
  if (!PHONE_RE.test(form.phone.replace(/[\s()-]/g, ''))) {
    errors.phone = 'Введите номер в формате 0700 123 456 или +996 700 123 456';
  }
  if (form.deliveryMethod === 'delivery') {
    if (form.city === 'Другой город' && !customCity.trim()) errors.city = 'Укажите город или село';
    if (form.address.trim().length < 3) errors.address = 'Укажите адрес доставки';
  }
  return errors;
}

export function CartPage() {
  usePageTitle('Корзина');
  const { items, total, setQuantity, removeItem, clear } = useCart();
  const [form, setForm] = useState<CustomerDetails>(EMPTY_FORM);
  const [customCity, setCustomCity] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sentLink, setSentLink] = useState<string | null>(null);

  // Cash is only possible at pickup, so hide it when delivery is chosen.
  const paymentOptions: string[] = SITE.paymentMethods.filter(
    (m) => form.deliveryMethod === 'pickup' || !m.toLowerCase().includes('наличн'),
  );

  /** Generic change handler: updates one field of the form. */
  const update = <K extends keyof CustomerDetails>(key: K, value: CustomerDetails[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined })); // clear the error as the user types
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form, customCity);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move focus to the first invalid field (helps keyboard and screen-reader users).
      const first = Object.keys(found)[0];
      document.getElementById(`order-${first}`)?.focus();
      return;
    }
    const customer: CustomerDetails = {
      ...form,
      city: form.city === 'Другой город' ? customCity.trim() : form.city,
      paymentMethod: paymentOptions.includes(form.paymentMethod) ? form.paymentMethod : paymentOptions[0],
    };
    const link = await submitOrder({ items, customer, total, createdAt: new Date().toISOString() });
    setSentLink(link);
    clear();
  };

  /* ---------- After sending ---------- */
  if (sentLink) {
    return (
      <div className="container page section narrow center">
        <h1 className="section__title">Спасибо за заказ!</h1>
        <p>
          Мы открыли WhatsApp с текстом вашего заказа. Нажмите «Отправить», и менеджер свяжется с вами
          для подтверждения.
        </p>
        <p>
          WhatsApp не открылся?{' '}
          <a href={sentLink} target="_blank" rel="noopener noreferrer" className="link-arrow">
            Открыть ещё раз →
          </a>
        </p>
        <Link to="/catalog" className="btn btn--dark">Вернуться в каталог</Link>
      </div>
    );
  }

  /* ---------- Empty cart ---------- */
  if (items.length === 0) {
    return (
      <div className="container page section narrow center">
        <h1 className="section__title">Корзина пуста</h1>
        <p>Загляните в каталог: там нишевые и дизайнерские ароматы с бесплатной доставкой.</p>
        <Link to="/catalog" className="btn btn--dark">Перейти в каталог</Link>
      </div>
    );
  }

  /* ---------- Cart + form ---------- */
  return (
    <div className="container page section">
      <h1 className="section__title">Оформление заказа</h1>

      <div className="checkout">
        {/* Cart lines */}
        <section aria-labelledby="cart-title" className="checkout__cart">
          <h2 id="cart-title" className="checkout__subtitle">Ваша корзина</h2>
          <ul className="cart-list">
            {items.map((item) => (
              <li key={`${item.productId}-${item.volumeMl}`} className="cart-line">
                <ProductImage product={item} className="cart-line__img" />
                <div className="cart-line__info">
                  <p className="product-card__brand">{item.brand}</p>
                  <Link to={`/perfume/${item.slug}`} className="cart-line__name">
                    {item.name}
                  </Link>
                  <p className="cart-line__meta">
                    {item.concentration} · {item.volumeMl} мл · {formatPrice(item.price)}
                  </p>
                  <div className="cart-line__controls">
                    <div className="qty qty--small">
                      <button
                        type="button"
                        aria-label={`Уменьшить количество ${item.name}`}
                        onClick={() => setQuantity(item.productId, item.volumeMl, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Увеличить количество ${item.name}`}
                        onClick={() => setQuantity(item.productId, item.volumeMl, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button type="button" className="link-btn" onClick={() => removeItem(item.productId, item.volumeMl)}>
                      Удалить
                    </button>
                  </div>
                </div>
                <p className="cart-line__sum">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div><dt>Доставка</dt><dd>{SITE.delivery.price}</dd></div>
            <div className="totals__grand"><dt>Итого</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
        </section>

        {/* Order form */}
        <section aria-labelledby="form-title" className="checkout__form">
          <h2 id="form-title" className="checkout__subtitle">Ваши данные</h2>
          <form onSubmit={handleSubmit} noValidate className="order-form">
            <div className="field">
              <label htmlFor="order-name" className="field__label">Имя *</label>
              <input
                id="order-name"
                autoComplete="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'err-name' : undefined}
              />
              {errors.name && <p id="err-name" className="field__error">{errors.name}</p>}
            </div>

            <div className="field">
              <label htmlFor="order-phone" className="field__label">Телефон / WhatsApp *</label>
              <input
                id="order-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0700 123 456"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'err-phone' : undefined}
              />
              {errors.phone && <p id="err-phone" className="field__error">{errors.phone}</p>}
            </div>

            <fieldset className="field">
              <legend className="field__label">Способ получения</legend>
              <div className="segmented">
                <label>
                  <input
                    type="radio"
                    name="delivery"
                    checked={form.deliveryMethod === 'delivery'}
                    onChange={() => update('deliveryMethod', 'delivery')}
                  />
                  <span>Доставка (бесплатно)</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name="delivery"
                    checked={form.deliveryMethod === 'pickup'}
                    onChange={() => update('deliveryMethod', 'pickup')}
                  />
                  <span>Самовывоз</span>
                </label>
              </div>
            </fieldset>

            {form.deliveryMethod === 'delivery' ? (
              <>
                <div className="field">
                  <label htmlFor="order-city" className="field__label">Город *</label>
                  <select id="order-city" value={form.city} onChange={(e) => update('city', e.target.value)}>
                    {SITE.cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {form.city === 'Другой город' && (
                    <input
                      className="field__extra"
                      placeholder="Название города или села"
                      aria-label="Название города или села"
                      value={customCity}
                      onChange={(e) => {
                        setCustomCity(e.target.value);
                        setErrors((er) => ({ ...er, city: undefined }));
                      }}
                      aria-invalid={!!errors.city}
                    />
                  )}
                  {errors.city && <p className="field__error">{errors.city}</p>}
                </div>
                <div className="field">
                  <label htmlFor="order-address" className="field__label">Адрес *</label>
                  <input
                    id="order-address"
                    autoComplete="street-address"
                    placeholder="Улица, дом, квартира"
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    aria-invalid={!!errors.address}
                    aria-describedby={errors.address ? 'err-address' : undefined}
                  />
                  {errors.address && <p id="err-address" className="field__error">{errors.address}</p>}
                </div>
              </>
            ) : (
              <p className="note">
                Самовывоз: {SITE.city}, {SITE.pickupAddress}. Время согласуем в WhatsApp.
              </p>
            )}

            <div className="field">
              <label htmlFor="order-payment" className="field__label">Оплата</label>
              <select
                id="order-payment"
                value={paymentOptions.includes(form.paymentMethod) ? form.paymentMethod : paymentOptions[0]}
                onChange={(e) => update('paymentMethod', e.target.value)}
              >
                {paymentOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="order-comment" className="field__label">Комментарий</label>
              <textarea
                id="order-comment"
                rows={3}
                placeholder="Например: упаковать в подарок"
                value={form.comment}
                onChange={(e) => update('comment', e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn--gold btn--block">
              Отправить заказ в WhatsApp
            </button>
            <p className="note">
              Онлайн-оплаты на сайте нет. Менеджер подтвердит заказ и наличие в WhatsApp.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
