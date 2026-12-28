import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { setToken } from '@/shared/lib/auth';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field } from '@/shared/ui/Form';

export function RegisterPage() {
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
      await endpoints.register({
        email: String(form.get('email')),
        username: String(form.get('username')),
        password: String(form.get('password')),
      });
      const { auth_token } = await endpoints.login({
        email: String(form.get('email')),
        password: String(form.get('password')),
      });
      setToken(auth_token);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось зарегистрироваться');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" style={{ maxWidth: 440 }} onSubmit={(e) => void onSubmit(e)}>
      <h1>Регистрация</h1>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <Field label="Имя пользователя" htmlFor="reg-username">
        <input className="input" id="reg-username" name="username" required autoComplete="username" />
      </Field>
      <Field label="Email" htmlFor="reg-email">
        <input className="input" id="reg-email" type="email" name="email" required autoComplete="email" />
      </Field>
      <Field label="Пароль" htmlFor="reg-password">
        <input
          className="input"
          id="reg-password"
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? 'Создаём…' : 'Создать аккаунт'}
      </Button>
      <p className="muted">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </form>
  );
}
