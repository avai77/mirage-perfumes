/** List of bottles in the cart, with + / − buttons. Used in the quick cart and at checkout. */
import { Link } from 'react-router-dom';
import { useCart } from '../context/hooks';
import { formatPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, setQuantity, removeItem } = useCart();
  return (
    <ul className="lines">
      {items.map((item) => {
        const { productId, volumeMl, quantity } = item;
        const title = `${item.brand} ${item.name}, ${volumeMl} мл`;
        return (
          <li key={`${productId}-${volumeMl}`} className="line">
            <div className="line__img"><ProductImage product={item} sizes="84px" decorative /></div>
            <div>
              <p className="card__brand">{item.brand}</p>
              <Link to={`/perfume/${item.slug}`} className="line__name" onClick={onNavigate}>{item.name}</Link>
              <p className="line__meta">{item.concentration}, {volumeMl} мл</p>
              <div className="line__row">
                <Quantity value={quantity} label={title} onChange={(q) => setQuantity(productId, volumeMl, q)} />
                <button type="button" className="text-btn" aria-label={`Удалить: ${title}`} onClick={() => removeItem(productId, volumeMl)}>
                  Удалить
                </button>
              </div>
            </div>
            <p className="line__sum">{formatPrice(item.price * quantity)}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Tells the shopper when a saved bottle has sold out, instead of dropping it silently. */
export function SoldOutNotice() {
  const { soldOut, dismissSoldOut } = useCart();
  if (!soldOut.length) return null;
  return (
    <div className="notice" role="status">
      <p>Уже нет в наличии: {soldOut.join('; ')}. В заказ не войдёт.</p>
      <button type="button" className="text-btn" onClick={dismissSoldOut}>Понятно</button>
    </div>
  );
}

export function Quantity({ value, label, min = 0, onChange }: { value: number; label: string; min?: number; onChange: (q: number) => void }) {
  return (
    <div className="qty" role="group" aria-label={`Количество: ${label}`}>
      <button type="button" aria-label="Меньше" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Больше" disabled={value >= 99} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
