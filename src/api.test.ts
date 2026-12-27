import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { api, setApiUrl } from './api';

let mockSavedApiUrl: string | null = null;

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => key === 'api_url' ? mockSavedApiUrl : null,
  setItemAsync: async () => undefined,
  deleteItemAsync: async () => undefined,
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { apiUrl: 'http://192.168.1.20:8000' } } },
}));

let mockResponse: Partial<Response>;
const fetchCalls: Array<{ url: RequestInfo | URL; options?: RequestInit }> = [];

describe('mobile API client', () => {
  beforeEach(() => {
    mockSavedApiUrl = null;
    fetchCalls.length = 0;
    mockResponse = {};
    globalThis.fetch = async (url, options) => {
      fetchCalls.push({ url, options });
      return mockResponse as Response;
    };
  });

  it('uses the build-configured backend URL', async () => {
    mockResponse = {
      ok: true,
      status: 200,
      json: async () => ({ data: ['job'] }),
    };

    await expect(api('/api/v1/jobs')).resolves.toEqual({ data: ['job'] });

    expect(fetchCalls[0].url).toContain('/api/v1/jobs');
    expect(fetchCalls[0].url).toContain('192.168.1.20:8000');
  });

  it('prefers the backend URL saved in app settings', async () => {
    mockSavedApiUrl = 'http://192.168.1.30:9000';
    mockResponse = {
      ok: true,
      status: 200,
      json: async () => ({ data: ['job'] }),
    };

    await api('/api/v1/jobs');

    expect(fetchCalls[0].url).toContain('192.168.1.30:9000');
  });

  it('rejects invalid backend URLs before saving them', async () => {
    await expect(setApiUrl('not a URL')).rejects.toThrow('Enter a valid backend URL');
  });

  it('preserves backend error messages and status codes', async () => {
    mockResponse = {
      ok: false,
      status: 503,
      json: async () => ({ detail: 'AI assistance is unavailable' }),
    };

    await expect(api('/api/v1/career/ask')).rejects.toMatchObject({
      message: 'AI assistance is unavailable',
      status: 503,
    });
  });
});
