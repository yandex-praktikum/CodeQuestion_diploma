import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { endpoints } from '@/entities/endpoints';
import { useMe } from '@/features/auth/useMe';
import { formatDate } from '@/shared/lib/format';
import { ApiError } from '@/shared/api/errors';
import { Banner, Button, Field, Skeleton } from '@/shared/ui/Form';
import { SimilarHits } from '@/features/question/SimilarHits';
import { useToast } from '@/shared/ui/Toast';
import { canEditOwn, canModerate, canVote } from '@/shared/lib/permissions';
import type { Answer, Comment } from '@/entities/types';

export function QuestionPage() {
  const { id = '' } = useParams();
  const questionId = Number(id);
  const me = useMe();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const questionQuery = useQuery({
    queryKey: ['question', questionId],
    queryFn: ({ signal }) => endpoints.question(questionId, signal),
    enabled: Number.isFinite(questionId),
  });
  const answersQuery = useQuery({
    queryKey: ['answers', questionId],
    queryFn: ({ signal }) => endpoints.answers(questionId, signal),
    enabled: Number.isFinite(questionId),
  });
  const similarQuery = useQuery({
    queryKey: ['similar-id', questionId],
    queryFn: ({ signal }) => endpoints.similarById(questionId, signal),
    enabled: Number.isFinite(questionId),
  });
  const commentsQuery = useQuery({
    queryKey: ['comments', questionId],
    queryFn: ({ signal }) => endpoints.comments({ question: questionId }, signal),
    enabled: Number.isFinite(questionId),
  });

  const question = questionQuery.data;
  const isAuthor = canEditOwn(me.data, question?.author.id);

  const voteQ = useMutation({
    mutationFn: (value: 1 | -1) => endpoints.voteQuestion(questionId, value),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['question', questionId] }),
    onError: (err: Error) => toast.push(err.message),
  });

  async function closeQuestion() {
    if (!window.confirm('Закрыть вопрос? Новые ответы будут недоступны.')) return;
    try {
      await endpoints.closeQuestion(questionId);
      await queryClient.invalidateQueries({ queryKey: ['question', questionId] });
      toast.push('Вопрос закрыт');
    } catch (err) {
      toast.push(err instanceof Error ? err.message : 'Не удалось закрыть');
    }
  }

  async function removeQuestion() {
    if (!window.confirm('Удалить вопрос без возможности восстановления?')) return;
    try {
      await endpoints.deleteQuestion(questionId);
      toast.push('Вопрос удалён');
      navigate('/');
    } catch (err) {
      toast.push(err instanceof Error ? err.message : 'Не удалось удалить');
    }
  }

  if (questionQuery.isLoading) return <Skeleton lines={8} />;
  if (questionQuery.error instanceof Error) return <Banner tone="error">{questionQuery.error.message}</Banner>;
  if (!question) return <Banner>Вопрос не найден</Banner>;

  return (
    <div className="stack">
      <article className="card">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <VoteBox
            score={question.score}
            disabled={!canVote(me.data, question.author.id)}
            onVote={(value) => voteQ.mutate(value)}
          />
          <div style={{ flex: 1 }}>
            <h1>{question.title}</h1>
            <p className="muted">
              {question.author.username} · {formatDate(question.created_at)} · {question.status}
            </p>
            <p style={{ whiteSpace: 'pre-wrap' }}>{question.body}</p>
            <div className="chips">
              {question.tags.map((tag) => (
                <Link className="tag" key={tag.id} to={`/?tags=${tag.slug}`}>
                  {tag.name}
                </Link>
              ))}
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              {isAuthor || canModerate(me.data) ? (
                <Button variant="ghost" onClick={() => void closeQuestion()}>
                  Закрыть
                </Button>
              ) : null}
              {isAuthor ? (
                <>
                  <Link className="btn btn--ghost" to={`/questions/${question.id}/edit`}>
                    Изменить
                  </Link>
                  <Button variant="danger" onClick={() => void removeQuestion()}>
                    Удалить
                  </Button>
                </>
              ) : null}
              {me.data && !isAuthor ? (
                <FlagButton questionId={question.id} />
              ) : null}
            </div>
          </div>
        </div>
      </article>

      <CommentsBlock
        items={commentsQuery.data ?? []}
        questionId={question.id}
        canWrite={Boolean(me.data)}
        currentUserId={me.data?.id}
        onChanged={() => void queryClient.invalidateQueries({ queryKey: ['comments', questionId] })}
      />

      <section className="stack">
        <h2>Ответы</h2>
        {answersQuery.data?.length === 0 ? <Banner>Пока нет ответов.</Banner> : null}
        {answersQuery.data?.map((answer) => (
          <AnswerCard
            key={answer.id}
            answer={answer}
            canAccept={isAuthor}
            currentUserId={me.data?.id}
            onChanged={() => {
              void queryClient.invalidateQueries({ queryKey: ['answers', questionId] });
              void queryClient.invalidateQueries({ queryKey: ['question', questionId] });
            }}
          />
        ))}
        {me.data && question.status === 'open' ? (
          <AnswerForm
            questionId={question.id}
            onCreated={() => void queryClient.invalidateQueries({ queryKey: ['answers', questionId] })}
          />
        ) : null}
      </section>

      {similarQuery.data?.length ? (
        <aside className="card stack">
          <h2>Похожие формулировки</h2>
          <p className="muted">
            TF-IDF сравнил слова этого вопроса с другими. Чем больше общих характерных слов, тем
            выше совпадение.
          </p>
          <SimilarHits query={question.title} items={similarQuery.data} />
        </aside>
      ) : null}
    </div>
  );
}

function VoteBox({
  score,
  disabled,
  onVote,
}: {
  score: number;
  disabled: boolean;
  onVote: (value: 1 | -1) => void;
}) {
  return (
    <div className="vote">
      <button type="button" aria-label="Голос за" disabled={disabled} onClick={() => onVote(1)}>
        ▲
      </button>
      <div className="score">{score}</div>
      <button type="button" aria-label="Голос против" disabled={disabled} onClick={() => onVote(-1)}>
        ▼
      </button>
    </div>
  );
}

function AnswerCard({
  answer,
  canAccept,
  currentUserId,
  onChanged,
}: {
  answer: Answer;
  canAccept: boolean;
  currentUserId?: number;
  onChanged: () => void;
}) {
  const toast = useToast();
  const own = currentUserId === answer.author.id;
  const [editing, setEditing] = useState(false);

  return (
    <article className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <VoteBox
          score={answer.score}
          disabled={!canVote(currentUserId ? { id: currentUserId } : null, answer.author.id)}
          onVote={async (value) => {
            try {
              await endpoints.voteAnswer(answer.id, value);
              onChanged();
            } catch (err) {
              toast.push(err instanceof Error ? err.message : 'Ошибка голоса');
            }
          }}
        />
        <div style={{ flex: 1 }}>
          {answer.is_accepted ? <span className="badge badge--ok">принято</span> : null}
          {editing ? (
            <AnswerEdit
              initial={answer.body}
              onCancel={() => setEditing(false)}
              onSave={async (body) => {
                await endpoints.patchAnswer(answer.id, body);
                setEditing(false);
                onChanged();
              }}
            />
          ) : (
            <p style={{ whiteSpace: 'pre-wrap' }}>{answer.body}</p>
          )}
          <p className="muted">
            {answer.author.username} · {formatDate(answer.created_at)}
          </p>
          <div className="row">
            {canAccept && !answer.is_accepted ? (
              <Button
                variant="ghost"
                onClick={async () => {
                  try {
                    await endpoints.acceptAnswer(answer.id);
                    onChanged();
                  } catch (err) {
                    toast.push(err instanceof Error ? err.message : 'Нельзя принять чужой вопрос');
                  }
                }}
              >
                Принять
              </Button>
            ) : null}
            {own ? (
              <>
                <Button variant="ghost" onClick={() => setEditing(true)}>
                  Изменить
                </Button>
                <Button
                  variant="danger"
                  onClick={async () => {
                    if (!window.confirm('Удалить ответ?')) return;
                    await endpoints.deleteAnswer(answer.id);
                    onChanged();
                  }}
                >
                  Удалить
                </Button>
              </>
            ) : null}
            {currentUserId && !own ? <FlagButton answerId={answer.id} /> : null}
          </div>
          <AnswerComments answerId={answer.id} currentUserId={currentUserId} />
        </div>
      </div>
    </article>
  );
}

function AnswerEdit({
  initial,
  onSave,
  onCancel,
}: {
  initial: string;
  onSave: (body: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [body, setBody] = useState(initial);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        void onSave(body);
      }}
    >
      <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} required />
      <div className="row">
        <Button type="submit">Сохранить</Button>
        <Button variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
      </div>
    </form>
  );
}

function AnswerForm({ questionId, onCreated }: { questionId: number; onCreated: () => void }) {
  const [error, setError] = useState('');
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get('body'));
    try {
      await endpoints.createAnswer(questionId, body);
      form.reset();
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось отправить ответ');
    }
  }
  return (
    <form className="card stack" onSubmit={(e) => void onSubmit(e)}>
      <h3>Ваш ответ</h3>
      {error ? <Banner tone="error">{error}</Banner> : null}
      <Field label="Текст ответа">
        <textarea className="textarea" name="body" required />
      </Field>
      <Button type="submit">Отправить</Button>
    </form>
  );
}

function CommentsBlock({
  items,
  questionId,
  answerId,
  canWrite,
  currentUserId,
  onChanged,
}: {
  items: Comment[];
  questionId?: number;
  answerId?: number;
  canWrite: boolean;
  currentUserId?: number;
  onChanged: () => void;
}) {
  return (
    <section className="card stack">
      <h3>Комментарии</h3>
      {items.length === 0 ? <p className="muted">Комментариев нет</p> : null}
      {items.map((item) => (
        <div key={item.id} className="row" style={{ justifyContent: 'space-between' }}>
          <p>
            <strong>{item.author.username}:</strong> {item.text}
          </p>
          {currentUserId === item.author.id ? (
            <Button
              variant="ghost"
              onClick={async () => {
                if (!window.confirm('Удалить комментарий?')) return;
                await endpoints.deleteComment(item.id);
                onChanged();
              }}
            >
              Удалить
            </Button>
          ) : null}
        </div>
      ))}
      {canWrite ? (
        <form
          className="row"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const text = String(new FormData(form).get('text'));
            await endpoints.createComment({ text, question: questionId, answer: answerId });
            form.reset();
            onChanged();
          }}
        >
          <label className="sr-only" htmlFor={`comment-${questionId ?? answerId}`}>
            Комментарий
          </label>
          <input
            id={`comment-${questionId ?? answerId}`}
            className="input"
            name="text"
            required
            placeholder="Комментарий"
          />
          <Button type="submit">Добавить</Button>
        </form>
      ) : null}
    </section>
  );
}

function AnswerComments({ answerId, currentUserId }: { answerId: number; currentUserId?: number }) {
  const query = useQuery({
    queryKey: ['comments-answer', answerId],
    queryFn: ({ signal }) => endpoints.comments({ answer: answerId }, signal),
  });
  return (
    <CommentsBlock
      items={query.data ?? []}
      answerId={answerId}
      canWrite={Boolean(currentUserId)}
      currentUserId={currentUserId}
      onChanged={() => void query.refetch()}
    />
  );
}

function FlagButton({
  questionId,
  answerId,
}: {
  questionId?: number;
  answerId?: number;
}) {
  const toast = useToast();
  return (
    <Button
      variant="ghost"
      onClick={async () => {
        const reason = window.prompt('Причина жалобы');
        if (!reason) return;
        try {
          await endpoints.createFlag({ reason, question: questionId, answer: answerId });
          toast.push('Жалоба отправлена модераторам');
        } catch (err) {
          toast.push(err instanceof Error ? err.message : 'Не удалось отправить жалобу');
        }
      }}
    >
      Пожаловаться
    </Button>
  );
}
