import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { QuestionCard } from '@/features/question/QuestionCard';
import { SimilarHits } from '@/features/question/SimilarHits';
import { Banner, Skeleton } from '@/shared/ui/Form';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim();

  const textQuery = useQuery({
    queryKey: ['questions', 'search', q],
    queryFn: ({ signal }) => {
      const qs = new URLSearchParams({ search: q, limit: '10' });
      return endpoints.questions(qs, signal);
    },
    enabled: q.length > 0,
  });
  const similarQuery = useQuery({
    queryKey: ['similar', q],
    queryFn: ({ signal }) => endpoints.similar(q, 10, signal),
    enabled: q.length > 0,
  });

  if (!q) {
    return (
      <Banner tone="error">
        Введите запрос в поле «Поиск по вопросам» в шапке. Пустая строка на API similar не
        отправляется.
      </Banner>
    );
  }

  const textEmpty = textQuery.data?.results.length === 0;
  const similarCount = similarQuery.data?.length ?? 0;

  return (
    <div className="stack">
      <div>
        <h1>Результаты: «{q}»</h1>
        <p className="muted">
          Это два разных механизма. «В тексте» ищет вашу фразу целиком. «Похожие формулировки» —
          учебный TF-IDF: мешок слов и косинус между векторами, не нейросеть.
        </p>
      </div>

      <section className="stack">
        <h2>В тексте</h2>
        <p className="muted">Обычный поиск подстроки в заголовке и теле вопроса.</p>
        {textQuery.isLoading ? <Skeleton lines={4} /> : null}
        {textQuery.error instanceof Error ? (
          <Banner tone="error">{textQuery.error.message}</Banner>
        ) : null}
        {textEmpty ? (
          <Banner>
            Такой фразы целиком в базе нет. Если ниже есть результаты — сработала модель, а не
            поиск по словам.
          </Banner>
        ) : null}
        {textQuery.data?.results.map((question) => (
          <QuestionCard key={question.id} question={question} />
        ))}
      </section>

      <section className="card stack">
        <h2>Похожие формулировки</h2>
        <p className="muted">
          Считаем вес слов (Django важнее, чем «как» и «на») и угол между текстами. Порог 0.3
          отсекает слабые совпадения. Поэтому «поставить Django» может найти «установить Django»:
          общие слова важнее глагола.
        </p>
        {similarQuery.isLoading ? <Skeleton lines={3} /> : null}
        {similarQuery.error instanceof Error ? (
          <Banner tone="error">{similarQuery.error.message}</Banner>
        ) : null}
        {similarQuery.data ? (
          <SimilarHits
            query={q}
            items={similarQuery.data}
            empty="Ни один вопрос не прошёл порог 0.3 — для модели тексты слишком разные."
          />
        ) : null}
        {textEmpty && similarCount > 0 ? (
          <Banner tone="ok">
            Модель сработала: точной фразы нет, но набор слов совпал с {similarCount}{' '}
            {similarCount === 1 ? 'вопросом' : 'вопросами'}.
          </Banner>
        ) : null}
        <details>
          <summary>Как это считается</summary>
          <p className="muted" style={{ marginTop: 8 }}>
            TF-IDF превращает каждый вопрос в вектор. Cosine similarity — косинус угла: 1 это
            почти тот же текст, 0 — нет общих характерных слов. Это не «понимание смысла», а
            статистика по словам учебного корпуса.
          </p>
        </details>
      </section>
    </div>
  );
}
