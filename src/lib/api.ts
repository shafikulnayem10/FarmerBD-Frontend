// The only place that talks to the backend. Pages use api.get / api.post, never fetch.
import type { FieldError, PageMeta } from "@/types/api";

const TOKEN_KEY = "farmerbd.token";
const listeners = new Set<() => void>();

/** The login token. sessionStorage keeps it on reload and forgets it when the tab closes. */
export const tokenStore = {
  get(): string | null {
    return window.sessionStorage.getItem(TOKEN_KEY);
  },
  set(token: string | null) {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_KEY);
    listeners.forEach((listener) => listener());
  },
  /** Lets React know when the token changes. Returns a function that stops listening. */
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export class ApiError extends Error {
  status: number;
  code?: string;
  details: FieldError[];

  constructor(message: string, status: number, code?: string, details: FieldError[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiResult<T> {
  data: T;
  meta?: PageMeta;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  const token = tokenStore.get();
  const isForm = body instanceof FormData; // used for image upload

  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }

  const json = await response.json().catch(() => null);

  if (!response.ok || !json?.success) {
    // The token expired or was cancelled: forget it, so the app asks to log in again.
    if (response.status === 401 && token) tokenStore.set(null);
    throw new ApiError(
      json?.message ?? "Something went wrong. Please try again.",
      response.status,
      json?.code,
      Array.isArray(json?.details) ? json.details : [],
    );
  }

  return { data: json.data as T, meta: json.meta };
}

/** Write paths without /api, for example api.get("/farmers/me"). */
export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};