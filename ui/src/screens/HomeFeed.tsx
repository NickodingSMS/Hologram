import React, {  useCallback, useContext } from "react";
import { BottomNav } from "../components/BottomNav";
import PostCard from "../components/PostCard";
import useInfiniteFeed from "../hooks/useInfiniteFeed";
import useSignals from "../hooks/useSignals";
import { ClientContext } from "../ClientContext";
import type { FeedItem } from "../types";

const HomeFeed: React.FC = () => {
  const { client } = useContext(ClientContext);
  const { items, loadMore, loading, done } = useInfiniteFeed(client);

  // Handle Holochain signals (live updates)
  const onSignal = useCallback(
    (signal: any) => {
      const t = signal?.type;
      if (t === "PostCreated" || t === "PostUpdated" || t === "PostDeleted") {
        loadMore();
      }
    },
    [loadMore]
  );

  useSignals(client, onSignal);

  // Infinite scroll
  const handleScroll = (ev: React.UIEvent<HTMLDivElement>) => {
    const target = ev.currentTarget;
    const nearBottom =
      target.scrollHeight - target.scrollTop <= target.clientHeight + 4;
    if (nearBottom && !loading && !done) loadMore();
  };

  return (
    <div style={styles.container} onScroll={handleScroll}>
      <div style={styles.feed}>
        {items.map((post: FeedItem) => (
          <PostCard key={post.actionHashB64} post={post} />
        ))}

        {loading && (
          <div style={styles.loading}>Loading…</div>
        )}
        {done && items.length === 0 && (
          <div style={styles.loading}>No posts yet.</div>
        )}
      </div>

      <BottomNav active="home" />
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    overflowY: "auto",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#fafafa",
  },
  feed: {
    padding: 10,
    paddingBottom: 70,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    alignItems: "center",
  },
  loading: {
    textAlign: "center",
    padding: 20,
    color: "#777",
  },
};

export default HomeFeed;
