import { type FormEvent, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field, Skeleton } from '@/shared/ui/Form';

export function EditQuestionPage() {
  const { id = '' } = useParams();
  const questionId = Number(id);
  const me = useMe();
  const navigate = useNavigate();
  const questionQuery = useQuery({
    queryKey: ['question', questionId],
    queryFn: ({ signal }) => endpoints.question(questionId, signal),
  });
  const tagsQuery = useQuery({ queryKey: ['tags'], queryFn: ({ signal }) => endpoints.tags(undefined, signal) });
  const [error, setError] = useState('');

  const question = questionQuery.data;
  if (questionQuery.isLoading || me.isLoading) return <Skeleton />;
  if (!me.data) return <Navigate to="/login" replace />;
  if (!question) return <Banner tone="error">Вопрос не найден</Banner>;
  if (me.data.id !== question.author.id) return <Navigate to={`/questions/${question.id}`} replace />;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const selected = [...event.currentTarget.querySelectorAll<HTMLOptionElement>('select[name="tags"] option:checked')].map(
      (option) => Number(option.value),
    );
    try {
      await endpoints.patchQuestion(questionId, {
        title: String(form.get('title')),
        body: String(form.get('body')),
        tags: selected,
      });
      navigate(`/questions/${questionId}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сохранить');
    }
  }

  return (
    <form className="card stack" onSubmit={(e) => void onSubmit(e)}>
      <h1>Редактирование вопроса</h1>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <Field label="Заголовок">
        <input className="input" name="title" required defaultValue={question.title} />
      </Field>
      <Field label="Текст">
        <textarea className="textarea" name="body" required defaultValue={question.body} />
      </Field>
      <Field label="Теги">
        <select className="select" name="tags" multiple size={6} defaultValue={question.tags.map((t) => String(t.id))}>
          {(tagsQuery.data ?? []).map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit">Сохранить</Button>
    </form>
  );
}
