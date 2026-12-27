// The only place that talks to the backend. Pages use api.get / api.post, never fetch.
import type { FieldError, PageMeta } from "@/types/api";

const expiredListeners = new Set<() => void>();


export function onSessionExpired(listener: () => void) {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}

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
  const isForm = body instanceof FormData; // used for image upload

  
  const headers: Record<string, string> = {};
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
   
    if (response.status === 401) expiredListeners.forEach((l) => l());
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