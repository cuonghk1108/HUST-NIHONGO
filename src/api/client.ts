const RAW_API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const API_BASE = !RAW_API_ORIGIN
  ? '/api/v1'
  : RAW_API_ORIGIN.endsWith('/api/v1')
  ? RAW_API_ORIGIN
  : `${RAW_API_ORIGIN}/api/v1`;

// In-memory access token store (avoids storing sensitive tokens in localStorage on Web)
let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.name = 'ApiError';
  }
}

async function silentRefreshToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) {
          inMemoryAccessToken = null;
          return null;
        }
        const data = (await res.json()) as { tokens?: { accessToken?: string } };
        const next = data.tokens?.accessToken || null;
        inMemoryAccessToken = next;
        return next;
      } catch {
        inMemoryAccessToken = null;
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T = Record<string, unknown>>(
  endpoint: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {}
): Promise<T> {
  const { skipAuthRefresh, ...fetchOptions } = options;

  const makeHeaders = (token: string | null): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(fetchOptions.headers || {}),
  });

  let response = await fetch(`${API_BASE}${endpoint}`, {
    ...fetchOptions,
    credentials: 'include',
    headers: makeHeaders(inMemoryAccessToken),
  });

  // Transparently refresh access token once via HttpOnly refresh cookie on 401
  if (
    response.status === 401 &&
    !skipAuthRefresh &&
    !endpoint.startsWith('/auth/login') &&
    !endpoint.startsWith('/auth/register') &&
    !endpoint.startsWith('/auth/refresh')
  ) {
    const refreshed = await silentRefreshToken();
    if (refreshed) {
      response = await fetch(`${API_BASE}${endpoint}`, {
        ...fetchOptions,
        credentials: 'include',
        headers: makeHeaders(refreshed),
      });
    }
  }

  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
    error?: string;
    code?: string;
    details?: unknown;
  };

  if (!response.ok) {
    throw new ApiError(
      data.message || data.error || `Lỗi máy chủ (${response.status})`,
      response.status,
      data.code,
      data.details
    );
  }

  return data as T;
}
