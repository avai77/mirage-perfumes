/** Search over the whole catalog with results as you type. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/hooks';
import { lowestPrice } from '../lib/scent';
import { searchProducts } from '../lib/search';
import { sortProducts } from '../services/productService';
import { formatPrice, plural } from '../utils/format';
import { buildWishMessage, whatsappLink } from '../services/orderService';
import { Dialog } from './Dialog';
import { ProductImage } from './ProductImage';

const EXAMPLES = ['ваниль', 'диор', 'роза', 'бергамот'];
const LIMIT = 6;

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Поиск" kind="top">
      <SearchBox onClose={onClose} />
    </Dialog>
  );
}

function SearchBox({ onClose }: { onClose: () => void }) {
  const products = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const typed = query.trim() !== '';
  const popular = sortProducts(products, 'popular');
  const found = typed ? searchProducts(products, query) : popular;
  const shown = (found.length ? found : popular).slice(0, LIMIT);
  const showAll = () => {
    onClose();
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <form role="search" className="search" onSubmit={(e) => { e.preventDefault(); if (typed) showAll(); }}>
        <input
          type="search"
          id="site-search"
          autoFocus
          autoComplete="off"
          aria-label="Бренд, название или нота"
          placeholder="Бренд, название или нота"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      <div className="search__hints">
        {EXAMPLES.map((x) => <button key={x} type="button" className="chip" onClick={() => setQuery(x)}>{x}</button>)}
      </div>
      <p className="search__count" aria-live="polite">
        {!typed ? 'Популярное' : found.length ? `${plural(found.length, ['Нашёлся', 'Нашлось', 'Нашлось'])} ${found.length} ${plural(found.length, ['аромат', 'аромата', 'ароматов'])}` : `По запросу «${query.trim()}» ничего не нашли. Посмотрите популярное или спросите нас.`}
      </p>
      <ul className="search__results">
          {shown.map((p) => (
            <li key={p.id}>
              <Link to={`/perfume/${p.slug}`} className="search__item" onClick={onClose}>
                <span className="search__img"><ProductImage product={p} sizes="64px" decorative /></span>
                <span>
                  <span className="card__brand">{p.brand}</span>
                  <span className="search__name">{p.name}</span>
                  <span className="card__meta">от {formatPrice(lowestPrice(p))}</span>
                </span>
              </Link>
            </li>
          ))}
      </ul>
      {!found.length && (
        <a className="btn btn--dark" href={whatsappLink(buildWishMessage(query.trim()))} target="_blank" rel="noopener noreferrer">
          Спросить про «{query.trim()}» в WhatsApp
        </a>
      )}
      {typed && found.length > LIMIT && (
        <button type="button" className="btn btn--line" onClick={showAll}>Показать все в каталоге</button>
      )}
    </>
  );
}
