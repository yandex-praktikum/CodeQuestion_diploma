import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { setToken } from '@/shared/lib/auth';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field } from '@/shared/ui/Form';

export function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPending(true);
    const form = new FormData(event.currentTarget);
    try {
      const { auth_token } = await endpoints.login({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
      setToken(auth_token);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось войти');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" style={{ maxWidth: 440 }} onSubmit={(e) => void onSubmit(e)}>
      <h1>Вход</h1>
      <p className="muted">Email и пароль. Токен сохраняется локально и отправляется как Token.</p>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <Field label="Email" htmlFor="login-email">
        <input className="input" id="login-email" type="email" name="email" required autoComplete="email" />
      </Field>
      <Field label="Пароль" htmlFor="login-password">
        <input
          className="input"
          id="login-password"
          type="password"
          name="password"
          required
          autoComplete="current-password"
        />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? 'Входим…' : 'Войти'}
      </Button>
      <p className="muted">
        Нет аккаунта? <Link to="/register">Регистрация</Link>
      </p>
    </form>
  );
}
