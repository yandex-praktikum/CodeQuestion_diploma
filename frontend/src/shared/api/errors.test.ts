import { describe, expect, it } from 'vitest';
import { formatApiError } from '@/shared/api/errors';

describe('formatApiError', () => {
  it('reads detail string', () => {
    expect(formatApiError({ detail: 'Нет доступа' })).toBe('Нет доступа');
  });

  it('joins field errors', () => {
    expect(formatApiError({ password: ['too short'], email: ['required'] })).toContain('password');
  });

  it('falls back', () => {
    expect(formatApiError(null, 'Ошибка')).toBe('Ошибка');
  });
});
