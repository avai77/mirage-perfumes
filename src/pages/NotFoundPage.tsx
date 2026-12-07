import { Link } from 'react-router-dom';
import { usePageTitle } from '../components/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Страница не найдена');
  return (
    <div className="container page section narrow center">
      <h1 className="section__title">Страница не найдена</h1>
      <p>Возможно, ссылка устарела.</p>
      <Link to="/" className="btn btn--dark">На главную</Link>
    </div>
  );
}
