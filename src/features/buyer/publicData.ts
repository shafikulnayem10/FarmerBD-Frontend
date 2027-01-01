import { cache } from "react";
import { serverGet } from "@/features/buyer/server";
import type { ProductDetails, PublicFarmer } from "@/features/buyer/types";
import { ApiError } from "@/lib/api";



type Loaded<T> = { data: T; error?: undefined } | { data: null; error: string | null };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;


async function load<T>(id: string, path: string): Promise<Loaded<T>> {
  if (!UUID.test(id)) return { data: null, error: null };
  try {
    return { data: (await serverGet<T>(path)).data };
  } catch (reason) {
    if (reason instanceof ApiError) {
      return { data: null, error: reason.status === 404 ? null : reason.message };
    }
    throw reason;
  }
}

export const loadProduct = cache((id: string) => load<ProductDetails>(id, `/products/${id}`));
export const loadFarmer = cache((id: string) => load<PublicFarmer>(id, `/farmers/${id}/public-profile`));