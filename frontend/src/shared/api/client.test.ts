import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/shared/api/client';
import { TOKEN_KEY, setToken } from '@/shared/lib/auth';
import { ApiError } from '@/shared/api/errors';

describe('api client', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends Token authorization header', async () => {
    setToken('secret-token');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ id: 1 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.get('/users/me/');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/users/me/',
      expect.objectContaining({
        method: 'GET',
      }),
    );
    const call = fetchMock.mock.calls[0];
    expect(call).toBeDefined();
    const headers = call?.[1]?.headers as Headers;
    expect(headers.get('Authorization')).toBe('Token secret-token');
  });

  it('returns undefined for 204', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
        text: async () => '',
      }),
    );
    await expect(api.delete('/questions/1/')).resolves.toBeUndefined();
  });

  it('clears token and throws on 401', async () => {
    setToken('expired');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        text: async () => JSON.stringify({ detail: 'Учётные данные не были предоставлены.' }),
      }),
    );

    await expect(api.get('/users/me/')).rejects.toBeInstanceOf(ApiError);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});
