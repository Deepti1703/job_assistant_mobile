import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const API_URL_KEY = 'api_url';
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getApiUrl(): Promise<string> {
  const saved = await SecureStore.getItemAsync(API_URL_KEY);
  return (saved || process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiUrl || 'http://10.0.2.2:8000').replace(/\/+$/, '');
}

export async function setApiUrl(value: string): Promise<void> {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Enter a valid backend URL, such as http://192.168.1.20:8000');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('The backend URL must use HTTP or HTTPS');
  }
  await SecureStore.setItemAsync(API_URL_KEY, url.toString().replace(/\/+$/, ''));
}

async function send(path: string, options: RequestInit, token?: string): Promise<Response> {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${await getApiUrl()}${path}`, { ...options, headers });
}

async function responseBody(response: Response): Promise<any> {
  return response.json().catch(() => ({}));
}

function errorMessage(body: any, status: number): string {
  const detail = body.detail;
  if (typeof detail === 'string') return detail;
  if (detail && typeof detail.message === 'string') return detail.message;
  if (typeof body.message === 'string') return body.message;
  return `Request failed (${status})`;
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  let response = await send(path, options, token || undefined);

  if (response.status === 401 && token) {
    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (refreshToken) {
      const refreshResponse = await send(
        '/api/v1/auth/refresh',
        { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) },
      );
      if (refreshResponse.ok) {
        const refreshed = await responseBody(refreshResponse);
        const data = refreshed.data;
        if (typeof data?.access_token === 'string' && typeof data?.refresh_token === 'string') {
          await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, data.access_token);
          await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refresh_token);
          response = await send(path, options, data.access_token);
        }
      } else {
        await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
        await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
      }
    }
  }

  const body = await responseBody(response);
  if (!response.ok) throw new ApiError(errorMessage(body, response.status), response.status);
  return body as T;
}

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

export async function hasAccessToken(): Promise<boolean> {
  return Boolean(await SecureStore.getItemAsync(ACCESS_TOKEN_KEY));
}

export async function verifyEmail(token: string): Promise<any> {
  return api(
    `/api/v1/auth/verify-email?token=${encodeURIComponent(token)}`,
    { method: 'GET' }
  );
}