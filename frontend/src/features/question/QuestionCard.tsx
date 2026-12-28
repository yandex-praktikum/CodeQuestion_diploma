import { Link } from 'react-router-dom';
import type { Question } from '@/entities/types';
import { formatDate, plural } from '@/shared/lib/format';

export function QuestionCard({ question }: { question: Question }) {
  return (
    <article className="card question-item">
      <div>
        <div className="score">{question.score}</div>
        <div className="muted">голосов</div>
        <div className="muted">{plural(question.answers_count, 'ответ', 'ответа', 'ответов')}</div>
      </div>
      <div>
        <h2>
          <Link to={`/questions/${question.id}`}>{question.title}</Link>
        </h2>
        <p className="muted">
          {question.author.username} · {formatDate(question.created_at)} · {question.status}
          {question.is_answered ? ' · есть принятый ответ' : ''}
        </p>
        <div className="chips">
          {question.tags.map((tag) => (
            <Link className="tag" key={tag.id} to={`/?tags=${tag.slug}`}>
              {tag.name}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
