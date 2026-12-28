import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="card">
      <h1>Страница не найдена</h1>
      <p className="muted">Проверьте адрес или вернитесь в ленту.</p>
      <Link className="btn" to="/">
        На главную
      </Link>
    </div>
  );
}
