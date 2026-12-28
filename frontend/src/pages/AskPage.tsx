import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field } from '@/shared/ui/Form';
import { debounce, SIMILAR_DEBOUNCE_MS, shouldFetchSimilar } from '@/shared/lib/debounce';
import type { SimilarQuestion, Tag } from '@/entities/types';
import { SimilarHits } from '@/features/question/SimilarHits';

export function AskPage() {
  const me = useMe();
  const navigate = useNavigate();
  const tagsQuery = useQuery({ queryKey: ['tags'], queryFn: ({ signal }) => endpoints.tags(undefined, signal) });
  const [title, setTitle] = useState('');
  const [similar, setSimilar] = useState<SimilarQuestion[]>([]);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const searchSimilar = useMemo(
    () =>
      debounce((query: string) => {
        void endpoints
          .similar(query, 5)
          .then(setSimilar)
          .catch(() => setSimilar([]));
      }, SIMILAR_DEBOUNCE_MS),
    [],
  );

  useEffect(() => {
    if (!shouldFetchSimilar(title)) {
      setSimilar([]);
      searchSimilar.cancel();
      return;
    }
    searchSimilar(title.trim());
    return () => searchSimilar.cancel();
  }, [title, searchSimilar]);

  if (!me.data && !me.isLoading) return <Navigate to="/login" replace />;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setPending(true);
    const form = new FormData(event.currentTarget);
    const selected = [...event.currentTarget.querySelectorAll<HTMLOptionElement>('select[name="tags"] option:checked')].map(
      (option) => Number(option.value),
    );
    try {
      const created = await endpoints.createQuestion({
        title: String(form.get('title')),
        body: String(form.get('body')),
        tags: selected,
      });
      navigate(`/questions/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось опубликовать вопрос');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={(e) => void onSubmit(e)}>
      <h1>Задать вопрос</h1>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <Field label="Заголовок">
        <input
          className="input"
          name="title"
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Например: Как поставить Django на Windows?"
        />
      </Field>
      <p className="muted">
        Через полсекунды после ввода заголовка модель сравнит набор слов с уже опубликованными
        вопросами. Это TF-IDF, не нейросеть.
      </p>
      {similar.length ? (
        <div className="banner banner--info" aria-live="polite">
          <strong>Похожая формулировка уже есть</strong>
          <p className="muted" style={{ marginTop: 8 }}>
            Совпали характерные слова, даже если глагол другой. Откройте готовый вопрос — возможно,
            ответ уже опубликован.
          </p>
          <div style={{ marginTop: 8 }}>
            <SimilarHits query={title} items={similar} />
          </div>
        </div>
      ) : null}
      <Field label="Подробности">
        <textarea className="textarea" name="body" required />
      </Field>
      <Field label="Теги">
        <select className="select" name="tags" multiple size={6} required>
          {(tagsQuery.data ?? []).map((tag: Tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit" disabled={pending}>
        {pending ? 'Публикуем…' : 'Опубликовать'}
      </Button>
    </form>
  );
}
