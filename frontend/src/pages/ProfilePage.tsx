import { type FormEvent, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { fileToDataUrl } from '@/shared/lib/format';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field, Skeleton } from '@/shared/ui/Form';
import { useToast } from '@/shared/ui/Toast';

export function ProfilePage() {
  const me = useMe();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [error, setError] = useState('');

  if (me.isLoading) return <Skeleton />;
  if (!me.data) return <Navigate to="/login" replace />;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await endpoints.patchMe({
        username: String(form.get('username')),
        first_name: String(form.get('first_name')),
        last_name: String(form.get('last_name')),
      });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
      toast.push('Профиль сохранён');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сохранить профиль');
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await endpoints.setPassword({
        current_password: String(form.get('current_password')),
        new_password: String(form.get('new_password')),
      });
      event.currentTarget.reset();
      toast.push('Пароль обновлён');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сменить пароль');
    }
  }

  return (
    <div className="stack">
      <h1>Профиль</h1>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <section className="card stack">
        <div className="row">
          {me.data.avatar ? (
            <img className="avatar" src={me.data.avatar} alt="" />
          ) : (
            <div className="avatar" aria-hidden="true" />
          )}
          <div>
            <p>
              {me.data.username} · {me.data.email}
            </p>
            <p className="muted">Репутация: {me.data.reputation}</p>
          </div>
        </div>
        <label className="btn btn--ghost" style={{ width: 'fit-content' }}>
          Загрузить аватар
          <input
            className="sr-only"
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const dataUrl = await fileToDataUrl(file);
              await endpoints.putAvatar(dataUrl);
              await queryClient.invalidateQueries({ queryKey: ['me'] });
              toast.push('Аватар обновлён');
            }}
          />
        </label>
        {me.data.avatar ? (
          <Button
            variant="ghost"
            onClick={async () => {
              await endpoints.deleteAvatar();
              await queryClient.invalidateQueries({ queryKey: ['me'] });
            }}
          >
            Удалить аватар
          </Button>
        ) : null}
      </section>
      <form className="card stack" onSubmit={(e) => void saveProfile(e)}>
        <h2>Данные</h2>
        <Field label="Email">
          <input className="input" name="email" type="email" value={me.data.email} readOnly />
        </Field>
        <Field label="Имя пользователя">
          <input className="input" name="username" defaultValue={me.data.username} required />
        </Field>
        <Field label="Имя">
          <input className="input" name="first_name" defaultValue={me.data.first_name} />
        </Field>
        <Field label="Фамилия">
          <input className="input" name="last_name" defaultValue={me.data.last_name} />
        </Field>
        <Button type="submit">Сохранить</Button>
      </form>
      <form className="card stack" onSubmit={(e) => void savePassword(e)}>
        <h2>Пароль</h2>
        <Field label="Текущий пароль">
          <input className="input" type="password" name="current_password" required />
        </Field>
        <Field label="Новый пароль">
          <input className="input" type="password" name="new_password" required minLength={8} />
        </Field>
        <Button type="submit">Сменить пароль</Button>
      </form>
      {me.data.is_staff ? (
        <p>
          Вы сотрудник поддержки.{' '}
          <a href="/admin/" rel="noreferrer">
            Открыть Django Admin
          </a>
        </p>
      ) : null}
    </div>
  );
}
