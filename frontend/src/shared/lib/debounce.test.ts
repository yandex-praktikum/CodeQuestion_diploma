import { afterEach, describe, expect, it, vi } from 'vitest';
import { debounce, shouldFetchSimilar } from '@/shared/lib/debounce';

describe('similarity debounce', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('requires a meaningful title before calling similar API', () => {
    expect(shouldFetchSimilar('Django')).toBe(true);
    expect(shouldFetchSimilar('  ab ')).toBe(false);
  });

  it('invokes the search only after the wait', () => {
    vi.useFakeTimers();
    const search = vi.fn();
    const run = debounce(search, 400);
    run('one');
    run('two');
    expect(search).not.toHaveBeenCalled();
    vi.advanceTimersByTime(399);
    expect(search).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith('two');
  });

  it('cancel prevents a pending search', () => {
    vi.useFakeTimers();
    const search = vi.fn();
    const run = debounce(search, 400);
    run('django windows');
    run.cancel();
    vi.advanceTimersByTime(400);
    expect(search).not.toHaveBeenCalled();
  });
});
