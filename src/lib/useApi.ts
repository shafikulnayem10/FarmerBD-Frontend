"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { PageMeta } from "@/types/api";

interface Answer<T> {
  key: string; 
  data?: T;
  meta?: PageMeta;
  error?: string;
  code?: string;
}

/** Loads a GET path, for example useApi<FarmerProfile>("/farmers/me"). */
export function useApi<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<Answer<T>>({ key: "" });
  const key = `${attempt} ${path}`;

  useEffect(() => {
    let active = true;
    api
      .get<T>(path)
      .then((result) => {
        if (active) setAnswer({ key, data: result.data, meta: result.meta });
      })
      .catch((reason: ApiError) => {
        if (active) setAnswer({ key, error: reason.message, code: reason.code });
      });
    return () => {
      active = false; 
    };
  }, [key, path]);

  const loading = answer.key !== key;

  return {
    data: answer.data,
    meta: answer.meta,
    loading,
    error: loading ? "" : (answer.error ?? ""),
    code: loading ? undefined : answer.code,
    reload: () => setAttempt((count) => count + 1),
    setData: (data: T) => setAnswer((current) => ({ ...current, data })), 
  };
}