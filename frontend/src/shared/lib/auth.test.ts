import { describe, expect, it } from 'vitest';
import { TOKEN_KEY, getToken, setToken } from '@/shared/lib/auth';

describe('auth store', () => {
  it('writes, reads and clears the token', () => {
    setToken('abc');
    expect(getToken()).toBe('abc');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc');
    setToken(null);
    expect(getToken()).toBeNull();
  });
});
