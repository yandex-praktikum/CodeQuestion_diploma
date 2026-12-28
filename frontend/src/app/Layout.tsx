import { type FormEvent, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { setToken } from '@/shared/lib/auth';
import { ToastViewport } from '@/shared/ui/Toast';

export function Layout() {
  const me = useMe();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');

  useEffect(() => {
    if (location.pathname === '/search') {
      setQ(params.get('q') ?? '');
    }
  }, [location.pathname, params]);

  async function logout() {
    try {
      await endpoints.logout();
    } catch {
      /* token already invalid */
    }
    setToken(null);
    await queryClient.clear();
    navigate('/');
  }

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const value = q.trim();
    if (value) navigate(`/search?q=${encodeURIComponent(value)}`);
  }

  return (
    <div className="layout">
      <a className="skip-link" href="#content">
        К содержимому
      </a>
      <header className="header">
        <div className="header__inner">
          <Link className="logo" to="/">
            <span aria-hidden="true">⟨/⟩</span> КодВопрос
          </Link>
          <form className="search" onSubmit={onSearch} role="search">
            <label className="sr-only" htmlFor="site-search">
              Поиск по вопросам
            </label>
            <input
              id="site-search"
              className="input"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Поиск по вопросам"
            />
            <button className="btn" type="submit">
              Найти
            </button>
          </form>
          <nav className="nav" aria-label="Основная навигация">
            <NavLink to="/">Лента</NavLink>
            {me.data ? (
              <>
                <NavLink to="/ask">Спросить</NavLink>
                {me.data.is_staff ? <NavLink to="/moderation">Модерация</NavLink> : null}
                <NavLink to="/profile">{me.data.username}</NavLink>
                <button className="btn btn--ghost" type="button" onClick={() => void logout()}>
                  Выйти
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Войти</NavLink>
                <NavLink to="/register">Регистрация</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="content" className="container">
        <Outlet />
      </main>
      <footer className="footer">
        КодВопрос — учебная платформа вопросов и ответов. Фронтенд запечатан, студенты пишут API.
      </footer>
      <ToastViewport />
    </div>
  );
}
