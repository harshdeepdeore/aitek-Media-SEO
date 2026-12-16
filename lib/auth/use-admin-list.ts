"use client";

// Loads an admin list 25 at a time. `reload` starts again from the first page.
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/auth/admin-fetch";

export function useAdminList<T>(url: string) {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    async (from: string | null) => {
      try {
        const response = await adminFetch(from ? `${url}?cursor=${encodeURIComponent(from)}` : url);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const page = (await response.json()) as T[];
        setItems((current) => (from ? [...current, ...page] : page));
        setCursor(response.headers.get("X-Next-Cursor"));
        setFailed(false);
      } catch (error) {
        console.error("Failed to load list", error);
        setFailed(true);
      }
    },
    [url]
  );

  const reload = useCallback(() => load(null), [load]);

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    await load(cursor);
    setLoadingMore(false);
  };

  useEffect(() => {
    load(null).finally(() => setLoading(false));
  }, [load]);

  return { items, setItems, cursor, loading, loadingMore, failed, reload, loadMore };
}
