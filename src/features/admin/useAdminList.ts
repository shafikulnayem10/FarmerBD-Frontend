"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export const PAGE_SIZE = 50; // the most the backend allows

/** One page of an admin list. Changing a filter goes back to page 1. */
export function useAdminList<T>(path: string, filters: Record<string, string> = {}, pageSize = PAGE_SIZE) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  const [position, setPosition] = useState({ query, page: 1 });
  const page = position.query === query ? position.page : 1;
  const list = useApi<T[]>(`${path}?${query ? `${query}&` : ""}page=${page}&limit=${pageSize}`);

  // The last row of the last page can disappear after a change, so step back to a page that exists.
  const lastPage = Math.max(1, list.meta?.totalPages ?? page);
  if (!list.loading && !list.error && page > lastPage) setPosition({ query, page: lastPage });

  return { ...list, page, pageSize, setPage: (next: number) => setPosition({ query, page: next }) };
}

/** One record by id. The backend has no endpoint for a single farmer or transporter, so this reads the list. */
export function useAdminRecord<T extends { id: string }>(path: string, id: string) {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<{ record?: T; error: string; loading: boolean }>({ error: "", loading: true });

  useEffect(() => {
    let active = true;
    async function find() {
      for (let page = 1, pages = 1; page <= pages && active; page += 1) {
        const { data, meta } = await api.get<T[]>(`${path}?page=${page}&limit=${PAGE_SIZE}`);
        const record = data.find((row) => row.id === id);
        if (record) return record;
        pages = meta?.totalPages ?? 1;
      }
    }
    find()
      .then((record) => active && setAnswer({ record, error: "", loading: false }))
      .catch((reason: Error) => active && setAnswer({ error: reason.message, loading: false }));
    return () => {
      active = false;
    };
  }, [path, id, attempt]);

  return { ...answer, reload: () => setAttempt((count) => count + 1) };
}
