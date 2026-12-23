/** Quick cart: slides in after "В корзину", so shoppers don't lose their place. */
import { Link } from 'react-router-dom';
import { useCart } from '../context/hooks';
import { formatPrice } from '../utils/format';
import { CartLines, SoldOutNotice } from './CartLines';
import { Dialog } from './Dialog';
import { PriceNote } from './PriceNote';

export function CartDrawer() {
  const { items, total, drawerOpen, setDrawerOpen } = useCart();
  const close = () => setDrawerOpen(false);
  return (
    <Dialog open={drawerOpen} onClose={close} title="Корзина">
      <SoldOutNotice />
      {items.length === 0 ? (
        <div className="drawer-empty">
          <p>Пока пусто. Выберите аромат в каталоге или пройдите короткий подбор.</p>
          <Link to="/catalog" className="btn btn--dark" onClick={close}>Открыть каталог</Link>
          <Link to="/finder" className="btn btn--line" onClick={close}>Подобрать аромат</Link>
        </div>
      ) : (
        <>
          <div className="drawer-body"><CartLines onNavigate={close} /></div>
          <div className="drawer-foot">
            <p className="sum"><span>Доставка</span><span>Бесплатно</span></p>
            <p className="sum sum--total"><span>Итого</span><span>{formatPrice(total)}</span></p>
            <PriceNote />
            <Link to="/cart" className="btn btn--gold btn--block" onClick={close}>Оформить заказ</Link>
            <button type="button" className="btn btn--line btn--block" onClick={close}>Продолжить покупки</button>
          </div>
        </>
      )}
    </Dialog>
  );
}
