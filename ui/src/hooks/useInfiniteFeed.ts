import { useState, useEffect, useCallback } from "react";
import type { AppClient } from "@holochain/client";
import type { FeedItem } from "../types";
import { getAllPosts } from "../hc_calls";

const DEFAULT_PAGE = 12;

export default function useInfiniteFeed(
  client: AppClient | null,
  pageSize = DEFAULT_PAGE
) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [cursor, setCursor] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const loadMore = useCallback(async () => {
    if (!client || loading || done) return;
    setLoading(true);

    const all = await getAllPosts(client);
    // newest first
    all.sort((a, b) => b.timestamp - a.timestamp);

    const next = all.slice(cursor, cursor + pageSize);
    setItems((prev) => [...prev, ...next]);
    setCursor((c) => c + next.length);
    if (cursor + pageSize >= all.length) setDone(true);

    setLoading(false);
  }, [client, cursor, pageSize, loading, done]);

  useEffect(() => {
    if (!client) return;
    // reset when client changes
    setItems([]);
    setCursor(0);
    setDone(false);
    setLoading(false);
  }, [client]);

  return { items, loadMore, loading, done };
}
