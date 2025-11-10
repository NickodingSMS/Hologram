import React, { useState, useContext, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ClientContext } from "../ClientContext";
import { getAllPosts } from "../hc_calls";
import CommentsDrawer from "../components/CommentsDrawer";
import { BottomNav } from "../components/BottomNav";
import type { FeedItem } from "../types";

export default function PostScreen() {
  const { actionHash } = useParams();
  const navigate = useNavigate();
  const { client, myPubKeyB64 } = useContext(ClientContext);

  const [post, setPost] = useState<FeedItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!client || !actionHash) return;

    (async () => {
      const all = await getAllPosts(client);
      const found = all.find((p) => p.actionHashB64 === actionHash) ?? null;
      setPost(found);
    })();
  }, [client, actionHash]);

  if (!post) {
    return (
      <div style={styles.wrap}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h3 style={styles.title}>Post Not Found</h3>
        <BottomNav />
      </div>
    );
  }

  const isOwner = post.authorB64 === myPubKeyB64;

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          ←
        </button>
        <h3 style={styles.title}>Post</h3>
      </div>

      <div style={styles.postBox}>
        {post.mediaB64?.length > 0 ? (
          <img
            src={post.mediaB64[0]}
            alt=""
            style={styles.image}
            loading="lazy"
          />
        ) : (
          <div style={styles.emptyMedia}>
            {isOwner ? "Add media to your posts!" : "No media"}
          </div>
        )}

        <h4 style={styles.postTitle}>{post.title || "(untitled)"}</h4>
        <p style={styles.postContent}>{post.content || "(no content)"}</p>

        <div style={styles.actions}>
          <button style={styles.commentBtn} onClick={() => setDrawerOpen(true)}>
            💬 Comments
          </button>
        </div>
      </div>

      <CommentsDrawer
        client={client}
        post={post}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <BottomNav />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#fff",
  },
  header: {
    display: "flex",
    alignItems: "center",
    padding: "10px",
    borderBottom: "1px solid #eee",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    fontSize: 22,
    cursor: "pointer",
  },
  title: {
    marginLeft: 10,
    fontWeight: 600,
  },
  postBox: {
    flex: 1,
    padding: 14,
    overflowY: "auto",
  },
  image: {
    width: "100%",
    borderRadius: 12,
    marginBottom: 12,
    objectFit: "cover",
  },
  emptyMedia: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    background: "#f5f5f5",
    color: "#999",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  postTitle: { margin: "0 0 6px 0" },
  postContent: { margin: "0 0 20px 0" },
  actions: {
    display: "flex",
    justifyContent: "space-between",
  },
  commentBtn: {
    background: "#0084ff",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "6px 12px",
    cursor: "pointer",
  },
};
