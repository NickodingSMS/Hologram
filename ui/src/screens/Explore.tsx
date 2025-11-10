import { useContext, useEffect, useState } from "react";
import { ClientContext } from "../ClientContext";
import { getAllPosts } from "../hc_calls";
import PostCard from "../components/PostCard";
import type { FeedItem } from "../types";

const Explore = () => {
  const { client } = useContext(ClientContext);
  const [posts, setPosts] = useState<FeedItem[]>([]);

  useEffect(() => {
    if (!client) return;
    getAllPosts(client).then(setPosts).catch(console.error);
  }, [client]);

  return (
    <div style={styles.wrap}>
      {posts.length === 0 && (
        <div style={styles.empty}>No posts yet…</div>
      )}
      {posts.map((p) => (
        <PostCard key={p.actionHashB64} post={p} />
      ))}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 6,
    width: "100%",
  },
  empty: {
    gridColumn: "1 / -1",
    textAlign: "center",
    opacity: 0.6,
    padding: "20px 0",
  },
};

export default Explore;
