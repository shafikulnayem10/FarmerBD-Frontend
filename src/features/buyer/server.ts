import { ApiError, type ApiResult } from "@/lib/api";
import type { Category } from "@/features/buyer/types";



const BACKEND_URL = process.env.BACKEND_URL || "https://farmerbd-backend.onrender.com";

export async function serverGet<T>(path: string, cacheSeconds = 0): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}/api${path}`, {
      signal: AbortSignal.timeout(90_000), 
      ...(cacheSeconds ? { next: { revalidate: cacheSeconds } } : { cache: "no-store" }),
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    throw new ApiError(json?.message ?? "Something went wrong. Please try again.", response.status, json?.code);
  }
  return { data: json.data as T, meta: json.meta };
}


export async function getCategories() {
  return (await serverGet<Category[]>("/categories", 3600)).data;
}