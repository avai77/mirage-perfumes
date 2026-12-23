/** SAVED PERFUMES. Kept in this browser only, no account needed. */
import { Link } from 'react-router-dom';
import { WhatsAppIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useFavorites, useProducts } from '../context/hooks';
import { whatsappLink } from '../services/orderService';

export function FavoritesPage() {
  const products = useProducts();
  const { ids } = useFavorites();
  const saved = ids.flatMap((id) => products.find((p) => p.id === id) ?? []);

  if (!saved.length) {
    return (
      <div className="container page empty">
        <h1>В избранном пусто</h1>
        <p>Нажмите на сердечко у аромата, и он останется здесь, пока вы выбираете.</p>
        <div className="actions"><Link to="/catalog" className="btn btn--dark">Открыть каталог</Link></div>
      </div>
    );
  }
  const list = saved.map((p) => `${p.brand} ${p.name}`).join(', ');
  return (
    <div className="container page">
      <h1>Избранное</h1>
      <div className="grid">
        <h2 className="visually-hidden">Список ароматов</h2>
        {saved.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      <div className="actions">
        <a className="btn btn--dark" href={whatsappLink(`Здравствуйте! Выбираю между ароматами: ${list}. Что посоветуете?`)} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={20} /> Посоветоваться в WhatsApp
        </a>
      </div>
    </div>
  );
}
