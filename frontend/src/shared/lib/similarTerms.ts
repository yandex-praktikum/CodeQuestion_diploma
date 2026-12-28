const STOP_WORDS = new Set([
  'как',
  'что',
  'для',
  'или',
  'это',
  'при',
  'без',
  'над',
  'под',
  'про',
  'the',
  'and',
  'for',
  'how',
  'with',
]);

export function tokenizeTerms(text: string): string[] {
  return (text.toLowerCase().match(/[a-zа-яё0-9]{3,}/gi) ?? []).filter(
    (token) => !STOP_WORDS.has(token),
  );
}

export function overlappingTerms(query: string, title: string): string[] {
  const queryTerms = new Set(tokenizeTerms(query));
  const seen = new Set<string>();
  const matched: string[] = [];
  for (const token of tokenizeTerms(title)) {
    if (queryTerms.has(token) && !seen.has(token)) {
      seen.add(token);
      matched.push(token);
    }
  }
  return matched;
}
