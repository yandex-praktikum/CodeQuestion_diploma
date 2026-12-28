import { describe, expect, it } from 'vitest';
import { overlappingTerms } from '@/shared/lib/similarTerms';

describe('overlappingTerms', () => {
  it('keeps shared keywords and drops short stop words', () => {
    expect(
      overlappingTerms(
        'Как поставить Django на Windows',
        'Как установить Django на Windows?',
      ),
    ).toEqual(['django', 'windows']);
  });
});
