import { Link } from 'react-router-dom';
import type { SimilarQuestion } from '@/entities/types';
import { formatSimilarity } from '@/shared/lib/format';
import { overlappingTerms } from '@/shared/lib/similarTerms';

export function SimilarHits({
  items,
  query,
  empty,
}: {
  items: SimilarQuestion[];
  query?: string;
  empty?: string;
}) {
  if (!items.length) {
    return empty ? <p className="muted">{empty}</p> : null;
  }
  return (
    <ul className="similar-list">
      {items.map((item) => {
        const shared = query ? overlappingTerms(query, item.title) : [];
        const percent = Math.round(item.similarity * 100);
        return (
          <li className="similar-hit" key={item.id}>
            <Link to={`/questions/${item.id}`}>{item.title}</Link>
            <div
              className="similar-meter"
              role="meter"
              aria-label={`Совпадение ${formatSimilarity(item.similarity)}`}
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${percent}%` }} />
            </div>
            <p className="muted">
              совпадение {formatSimilarity(item.similarity)}
              {shared.length ? ` · общие слова: ${shared.join(', ')}` : ''}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
