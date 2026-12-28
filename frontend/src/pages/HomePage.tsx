import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { endpoints } from '@/entities/endpoints';
import { QuestionCard } from '@/features/question/QuestionCard';
import { resolveTagSlugs } from '@/shared/lib/resolveTagSlugs';
import { Banner, Skeleton } from '@/shared/ui/Form';

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page') ?? '1') || 1;
  const tags = params.get('tags') ?? '';
  const answered = params.get('is_answered') ?? '';

  const tagsCatalog = useQuery({
    queryKey: ['tags'],
    queryFn: ({ signal }) => endpoints.tags(undefined, signal),
  });

  const query = useQuery({
    queryKey: ['questions', page, tags, answered],
    queryFn: ({ signal }) => {
      const qs = new URLSearchParams({ page: String(page), limit: '10' });
      if (tags) qs.set('tags', tags);
      if (answered) qs.set('is_answered', answered);
      return endpoints.questions(qs, signal);
    },
  });

  function update(next: Record<string, string>) {
    const copy = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) copy.set(key, value);
      else copy.delete(key);
    }
    if (!('page' in next)) copy.set('page', '1');
    setParams(copy);
  }

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>Вопросы</h1>
          <p className="muted">
            Лента КодВопрос. Поиск по тексту — в шапке. Здесь только фильтры ленты.
          </p>
        </div>
        <Link className="btn" to="/ask">
          Задать вопрос
        </Link>
      </div>
      <form
        className="card row"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const rawTags = String(form.get('tags') ?? '');
          update({
            tags: resolveTagSlugs(rawTags, tagsCatalog.data ?? []),
            is_answered: String(form.get('is_answered') ?? ''),
          });
        }}
      >
        <label className="sr-only" htmlFor="filter-tags">
          Теги
        </label>
        <input
          id="filter-tags"
          className="input"
          name="tags"
          defaultValue={tags}
          placeholder="Django или django"
          title="Имя или slug тега, через запятую"
        />
        <select className="select" name="is_answered" defaultValue={answered} aria-label="Есть ответ">
          <option value="">Все вопросы</option>
          <option value="true">С принятым ответом</option>
          <option value="false">Без принятого ответа</option>
        </select>
        <button className="btn" type="submit">
          Применить
        </button>
      </form>
      <div aria-live="polite">
        {query.isLoading ? <Skeleton lines={6} /> : null}
        {query.error instanceof Error ? <Banner tone="error">{query.error.message}</Banner> : null}
        {query.data?.results.length === 0 ? <Banner>Пока нет вопросов по этому фильтру.</Banner> : null}
      </div>
      {query.data?.results.map((question) => (
        <QuestionCard key={question.id} question={question} />
      ))}
      {query.data && query.data.count > 10 ? (
        <div className="pager">
          <button
            className="btn btn--ghost"
            type="button"
            disabled={page <= 1}
            onClick={() => update({ page: String(page - 1) })}
          >
            Назад
          </button>
          <span className="muted">
            Страница {page} из {Math.ceil(query.data.count / 10)}
          </span>
          <button
            className="btn btn--ghost"
            type="button"
            disabled={!query.data.next}
            onClick={() => update({ page: String(page + 1) })}
          >
            Вперёд
          </button>
        </div>
      ) : null}
    </div>
  );
}
