import { describe, expect, it } from 'vitest';
import { questionSchema, userSchema } from '@/entities/types';

describe('zod mappers', () => {
  it('defaults is_staff on user payload', () => {
    const user = userSchema.parse({
      id: 1,
      email: 'dev@example.com',
      username: 'dev',
    });
    expect(user.is_staff).toBe(false);
    expect(user.reputation).toBe(0);
  });

  it('parses a question card payload', () => {
    const question = questionSchema.parse({
      id: 4,
      title: 'Как поставить Django',
      body: 'Подробности',
      author: { id: 2, username: 'ann' },
      tags: [{ id: 1, name: 'Django', slug: 'django' }],
      status: 'open',
      score: 3,
      created_at: '2026-01-01T12:00:00Z',
    });
    expect(question.is_answered).toBe(false);
    expect(question.tags[0]?.slug).toBe('django');
  });
});
