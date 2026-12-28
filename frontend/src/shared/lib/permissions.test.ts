import { describe, expect, it } from 'vitest';
import { canAcceptAnswer, canEditOwn, canModerate, canVote } from '@/shared/lib/permissions';

describe('permissions', () => {
  const author = { id: 1, is_staff: false };
  const other = { id: 2, is_staff: false };
  const staff = { id: 3, is_staff: true };

  it('allows the author to edit and accept, but not vote', () => {
    expect(canEditOwn(author, 1)).toBe(true);
    expect(canAcceptAnswer(author, 1)).toBe(true);
    expect(canVote(author, 1)).toBe(false);
  });

  it('allows another user to vote, not to edit', () => {
    expect(canEditOwn(other, 1)).toBe(false);
    expect(canVote(other, 1)).toBe(true);
  });

  it('gates moderation by is_staff', () => {
    expect(canModerate(other)).toBe(false);
    expect(canModerate(staff)).toBe(true);
    expect(canModerate(undefined)).toBe(false);
  });
});
