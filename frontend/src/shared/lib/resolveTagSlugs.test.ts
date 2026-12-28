import { describe, expect, it } from 'vitest';
import { resolveTagSlugs } from './resolveTagSlugs';

const catalog = [
  { id: 1, name: 'Django', slug: 'django' },
  { id: 2, name: 'Python', slug: 'python' },
];

describe('resolveTagSlugs', () => {
  it('maps display names to slugs', () => {
    expect(resolveTagSlugs('Django', catalog)).toBe('django');
  });

  it('keeps known slugs', () => {
    expect(resolveTagSlugs('django, python', catalog)).toBe('django,python');
  });

  it('is case-insensitive', () => {
    expect(resolveTagSlugs('DJANGO', catalog)).toBe('django');
  });
});
