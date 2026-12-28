import { describe, expect, it } from 'vitest';
import { formatDate, formatSimilarity, plural } from '@/shared/lib/format';

describe('format helpers', () => {
  it('picks the Russian plural form', () => {
    expect(plural(1, 'ответ', 'ответа', 'ответов')).toBe('1 ответ');
    expect(plural(2, 'ответ', 'ответа', 'ответов')).toBe('2 ответа');
    expect(plural(5, 'ответ', 'ответа', 'ответов')).toBe('5 ответов');
    expect(plural(21, 'ответ', 'ответа', 'ответов')).toBe('21 ответ');
  });

  it('renders similarity as a percent', () => {
    expect(formatSimilarity(0.4915)).toBe('49%');
    expect(formatSimilarity(1)).toBe('100%');
  });

  it('keeps invalid dates as the original string', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});
