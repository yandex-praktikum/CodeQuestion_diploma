export function debounce<T extends (...args: Parameters<T>) => void>(fn: T, wait: number) {
  let timer: number | undefined;

  const debounced = (...args: Parameters<T>) => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      fn(...args);
    }, wait) as unknown as number;
  };

  debounced.cancel = () => {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  };

  return debounced;
}

export const SIMILAR_MIN_LENGTH = 5;
export const SIMILAR_DEBOUNCE_MS = 400;

export function shouldFetchSimilar(title: string, minLength = SIMILAR_MIN_LENGTH): boolean {
  return title.trim().length >= minLength;
}
