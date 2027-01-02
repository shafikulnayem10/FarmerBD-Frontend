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

interface ErrorBody {
  message?: string;
  code?: string;
  details?: unknown;
}

function failure(status: number, body: ErrorBody | null) {
  if (status === 401) expiredListeners.forEach((l) => l());
  return new ApiError(
    body?.message ?? "Something went wrong. Please try again.",
    status,
    body?.code,
    Array.isArray(body?.details) ? body.details : [],
  );
}

async function download(path: string) {
  let response: Response;
  try {
    response = await fetch(`/api${path}`);
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }
  if (!response.ok) throw failure(response.status, await response.json().catch(() => null));

  const name = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1];
  return { blob: await response.blob(), name };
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

  if (response.status === 204) return { data: undefined as T }; // deleted, the answer has no body

  const json = await response.json().catch(() => null);

  if (!response.ok || !json?.success) throw failure(response.status, json);

  return { data: json.data as T, meta: json.meta };
}

/** Write paths without /api, for example api.get("/farmers/me"). */
export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
  download,
};