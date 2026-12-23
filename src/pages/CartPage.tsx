/**
 * CHECKOUT: cart + order form.
 * "Отправить заказ в WhatsApp" hands the order to services/orderService.ts,
 * the one place to change when adding a CRM.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CartLines } from '../components/CartLines';
import { WhatsAppIcon } from '../components/Icons';
import { SITE } from '../config/site';
import { useCart } from '../context/hooks';
import { load, save } from '../lib/storage';
import { buildOrderMessage, newOrderNumber, submitOrder, whatsappLink, type CustomerDetails, type Order } from '../services/orderService';
import { formatPrice } from '../utils/format';

const OTHER_CITY = 'Другой город';
/** Typed details survive a refresh, but are forgotten when the tab is closed. */
const FORM_KEY = 'mirage-order-form';

interface FormState extends CustomerDetails {
  /** Used when "Другой город" is chosen. */
  customCity: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  phone: '',
  city: SITE.cities[0],
  customCity: '',
  address: '',
  deliveryMethod: 'delivery',
  paymentMethod: SITE.paymentMethods[0],
  comment: '',
};

type Errors = Partial<Record<keyof FormState, string>>;

/** Kyrgyz numbers: 0XXX XXX XXX or +996 XXX XXX XXX (spaces/dashes allowed). */
const PHONE_RE = /^(\+?996|0)\d{9}$/;

function validate(form: FormState): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 2) errors.name = 'Укажите ваше имя';
  if (!PHONE_RE.test(form.phone.replace(/[\s()-]/g, ''))) {
    errors.phone = 'Введите номер в формате 0700 123 456 или +996 700 123 456';
  }
  if (form.deliveryMethod === 'delivery') {
    if (form.city === OTHER_CITY && !form.customCity.trim()) errors.customCity = 'Укажите город или село';
    if (form.address.trim().length < 3) errors.address = 'Укажите адрес доставки';
  }
  return errors;
}

export function CartPage() {
  const { items, total, clear } = useCart();
  const [form, setForm] = useState<FormState>(() => ({ ...EMPTY_FORM, ...load<Partial<FormState>>(FORM_KEY, {}, 'session') }));
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<Order | null>(null);

  useEffect(() => save(FORM_KEY, form, 'session'), [form]);

  // Cash is only possible at pickup, so hide it when delivery is chosen.
  const payments = SITE.paymentMethods.filter((m) => form.deliveryMethod === 'pickup' || !m.startsWith('Наличными'));
  const payment = payments.find((m) => m === form.paymentMethod) ?? payments[0];

  /** Updates one field and clears its error as the customer types. */
  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      // Take the customer straight to the first field that needs attention.
      document.getElementById(`order-${firstError}`)?.focus();
      return;
    }
    const { customCity, ...details } = form;
    const customer: CustomerDetails = {
      ...details,
      name: form.name.trim(),
      address: form.address.trim(),
      city: form.city === OTHER_CITY ? customCity.trim() : form.city,
      paymentMethod: payment,
    };
    const order: Order = { number: newOrderNumber(), items, customer, total, createdAt: new Date().toISOString() };
    submitOrder(order);
    setSent(order);
    clear();
  };

  if (sent) return <Sent order={sent} />;

  if (items.length === 0) {
    return (
      <div className="container page empty">
        <h1>Корзина пуста</h1>
        <p>Загляните в каталог или пройдите короткий подбор.</p>
        <div className="actions">
          <Link to="/catalog" className="btn btn--dark">Открыть каталог</Link>
          <Link to="/finder" className="btn btn--line">Подобрать аромат</Link>
        </div>
      </div>
    );
  }

  /** Shared props for text fields: value, error state, labels for screen readers. */
  const field = (key: 'name' | 'phone' | 'customCity' | 'address') => ({
    id: `order-${key}`,
    name: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) => update(key, e.target.value),
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `error-${key}` : undefined,
  });

  return (
    <div className="container page">
      <h1>Оформление заказа</h1>
      <div className="checkout">
        <section aria-label="Ваш заказ" className="checkout__cart">
          <CartLines />
          <p className="sum"><span>Доставка {SITE.delivery.area}</span><span>Бесплатно</span></p>
          <p className="sum sum--total"><span>Итого</span><span>{formatPrice(total)}</span></p>
        </section>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <Field id="name" label="Имя" error={errors.name}>
            <input {...field('name')} autoComplete="name" />
          </Field>
          <Field id="phone" label="Телефон" error={errors.phone}>
            <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0700 123 456" />
          </Field>

          <Choice
            legend="Как получить"
            name="delivery"
            value={form.deliveryMethod}
            options={[{ value: 'delivery', label: `Доставка, ${SITE.delivery.time}` }, { value: 'pickup', label: 'Самовывоз' }]}
            onChange={(v) => update('deliveryMethod', v)}
          />

          {form.deliveryMethod === 'delivery' ? (
            <>
              <Field id="city" label="Город">
                <select id="order-city" name="city" value={form.city} onChange={(e) => update('city', e.target.value)}>
                  {SITE.cities.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              {form.city === OTHER_CITY && (
                <Field id="customCity" label="Название города или села" error={errors.customCity}>
                  <input {...field('customCity')} autoComplete="address-level2" />
                </Field>
              )}
              <Field id="address" label="Адрес" error={errors.address}>
                <input {...field('address')} autoComplete="street-address" placeholder="Улица, дом, квартира" />
              </Field>
            </>
          ) : (
            <p className="muted">{SITE.city}, {SITE.pickupAddress}. Время согласуем в WhatsApp.</p>
          )}

          <Choice
            legend="Оплата"
            name="payment"
            value={payment}
            options={payments.map((m) => ({ value: m, label: m }))}
            onChange={(v) => update('paymentMethod', v)}
          />

          <Field id="comment" label="Комментарий, если нужен">
            <textarea id="order-comment" name="comment" rows={2} value={form.comment} onChange={(e) => update('comment', e.target.value)} />
          </Field>

          <button type="submit" className="btn btn--gold btn--block"><WhatsAppIcon size={20} /> Отправить заказ в WhatsApp</button>
          <p className="muted">Платить сейчас не нужно. Менеджер подтвердит наличие и пришлёт реквизиты.</p>
        </form>
      </div>
    </div>
  );
}

/** Thank-you screen. The order text stays available in case WhatsApp didn't open. */
function Sent({ order }: { order: Order }) {
  const [copied, setCopied] = useState(false);
  const text = buildOrderMessage(order);
  useEffect(() => window.scrollTo(0, 0), []); // the button was at the bottom of the form
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {});
  return (
    <div className="container page sent">
      <h1>Остался один шаг</h1>
      <p className="lead">
        Мы открыли WhatsApp с текстом заказа № {order.number}. Нажмите там «Отправить», и менеджер ответит вам.
      </p>
      <div className="actions">
        <a className="btn btn--gold" href={whatsappLink(text)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={20} /> Открыть WhatsApp ещё раз</a>
        <button type="button" className="btn btn--line" onClick={copy}>{copied ? 'Текст скопирован' : 'Скопировать текст заказа'}</button>
      </div>
      <pre className="receipt">{text}</pre>
      <Link to="/catalog" className="more">Вернуться в каталог</Link>
    </div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={`order-${id}`}>{label}</label>
      {children}
      {error && <p id={`error-${id}`} className="field__error">{error}</p>}
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function Choice<T extends string>({ legend, name, value, options, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
