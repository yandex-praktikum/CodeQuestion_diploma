import type { Tag } from '@/entities/types';

/** Map user input (name or slug) to API tag slugs. */
export function resolveTagSlugs(raw: string, catalog: Tag[]): string {
  const tokens = raw
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean);
  if (!tokens.length) return '';

  return tokens
    .map((token) => {
      const needle = token.toLowerCase();
      const match = catalog.find(
        (tag) => tag.slug.toLowerCase() === needle || tag.name.toLowerCase() === needle,
      );
      return match?.slug ?? token.toLowerCase();
    })
    .join(',');
}
