import { Navigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { formatDate } from '@/shared/lib/format';
import { Banner, Button, Skeleton } from '@/shared/ui/Form';
import { useToast } from '@/shared/ui/Toast';
import { Link } from 'react-router-dom';
import { ApiError } from '@/shared/api/errors';

export function ModerationPage() {
  const me = useMe();
  const toast = useToast();
  const queryClient = useQueryClient();
  const flags = useQuery({
    queryKey: ['flags'],
    queryFn: ({ signal }) => endpoints.flags(signal),
    enabled: Boolean(me.data?.is_staff),
    retry: false,
  });

  if (me.isLoading) return <Skeleton />;
  if (!me.data) return <Navigate to="/login" replace />;
  if (!me.data.is_staff) {
    return <Banner tone="error">Очередь жалоб доступна только сотрудникам поддержки.</Banner>;
  }
  if (flags.error instanceof ApiError && flags.error.status === 403) {
    return <Banner tone="error">Сервер отклонил доступ к /api/flags/ (403).</Banner>;
  }
  if (flags.isLoading) return <Skeleton lines={5} />;
  if (flags.error instanceof Error) return <Banner tone="error">{flags.error.message}</Banner>;

  const items = flags.data ?? [];

  return (
    <div className="stack">
      <h1>Модерация</h1>
      <p className="muted">Разбор жалоб. Скрытие контента вызывает hide; отклонение жалобы — approve.</p>
      {items.length === 0 ? <Banner>Очередь пуста.</Banner> : null}
      {items.map((flag) => (
        <article className="card stack" key={flag.id}>
          <div className="row">
            <span className={`badge ${flag.status === 'pending' ? 'badge--warn' : 'badge--ok'}`}>
              {flag.status}
            </span>
            <span className="muted">{formatDate(flag.created_at)}</span>
          </div>
          <p>{flag.reason}</p>
          <p className="muted">
            {flag.question ? (
              <Link to={`/questions/${flag.question}`}>вопрос #{flag.question}</Link>
            ) : null}
            {flag.answer ? ` ответ #${flag.answer}` : ''}
            {flag.comment ? ` комментарий #${flag.comment}` : ''}
          </p>
          {flag.status === 'pending' ? (
            <div className="row">
              <Button
                variant="danger"
                onClick={async () => {
                  if (!window.confirm('Скрыть контент по этой жалобе?')) return;
                  await endpoints.resolveFlag(flag.id, 'hide');
                  toast.push('Контент скрыт');
                  await queryClient.invalidateQueries({ queryKey: ['flags'] });
                }}
              >
                Скрыть
              </Button>
              <Button
                variant="ghost"
                onClick={async () => {
                  await endpoints.resolveFlag(flag.id, 'approve');
                  toast.push('Жалоба отклонена');
                  await queryClient.invalidateQueries({ queryKey: ['flags'] });
                }}
              >
                Отклонить жалобу
              </Button>
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
