import { useState, useEffect } from "react";
import type { AppClient } from "@holochain/client";
import type { FeedItem } from "../types";
import { getAllPosts, getMyFollows } from "../hc_calls";

export default function useFollowFeed(client: AppClient | null, me: Uint8Array | null) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (!client || !me) return;

    setLoading(true);

    const follows = await getMyFollows(client, me);
    const followedList = follows.map((f: any) => f.followed);

    const posts = await getAllPosts(client);

    const filtered = posts.filter((p: any) =>
      followedList.some((agent) => agent.toString() === p.author.toString())
    );

    filtered.sort((a: any, b: any) => b.timestamp - a.timestamp);

    setItems(filtered);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [client, me]);

  return { items, refresh, loading };
}
