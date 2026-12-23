import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="container page empty">
      <h1>Это был мираж</h1>
      <p>Такой страницы нет. Возможно, ссылка устарела.</p>
      <div className="actions">
        <Link to="/catalog" className="btn btn--dark">Открыть каталог</Link>
        <Link to="/" className="btn btn--line">На главную</Link>
      </div>
    </div>
  );
}
