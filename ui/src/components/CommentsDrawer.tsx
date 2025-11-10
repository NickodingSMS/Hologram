import { useEffect, useState, useCallback } from "react";
import type { AppClient } from "@holochain/client";
import type { FeedItem } from "../types";

interface Comment {
  id: string;             // local or DHT hash b64
  authorB64: string;
  content: string;
  timestamp: number;
}

interface Props {
  client: AppClient | null;
  post: FeedItem | null;
  open: boolean;
  onClose: () => void;
}

// Drawer for viewing and adding comments
const CommentsDrawer: React.FC<Props> = ({ client, post, open, onClose }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  const loadComments = useCallback(async () => {
    if (!client || !post) return;
    setLoading(true);
    try {
      const recs = await client.callZome({
        role_name: "hologram",
        zome_name: "hologram",
        fn_name: "get_comments_for_post",
        payload: post.actionHashB64,
      });
      // Normalize shape if your zome returns plain objects
      setComments(
        (recs || []).map((r: any) => ({
          id: r.id ?? r.actionHashB64 ?? crypto.randomUUID(),
          authorB64: r.authorB64 ?? "",
          content: r.content ?? "",
          timestamp: r.timestamp ?? Date.now(),
        }))
      );
    } catch (e) {
      console.error("loadComments", e);
    } finally {
      setLoading(false);
    }
  }, [client, post]);

  useEffect(() => {
    if (open) loadComments();
  }, [open, loadComments]);

  const handleSend = async () => {
    if (!client || !post || !newComment.trim()) return;
    try {
      const created = await client.callZome({
        role_name: "hologram",
        zome_name: "hologram",
        fn_name: "create_comment",
        payload: {
          post_hash_b64: post.actionHashB64,
          content: newComment.trim(),
        },
      });
      setComments((prev) => [
        {
          id: created?.id ?? crypto.randomUUID(),
          authorB64: created?.authorB64 ?? "me",
          content: newComment.trim(),
          timestamp: Date.now(),
        },
        ...prev,
      ]);
      setNewComment("");
    } catch (e) {
      console.error("send comment", e);
    }
  };

  return (
    <div
      style={{
        ...styles.overlay,
        transform: open ? "translateY(0)" : "translateY(100%)",
      }}
    >
      <div style={styles.header}>
        <span style={styles.title}>Comments</span>
        <button style={styles.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>

      <div style={styles.comments}>
        {loading && <div>Loading...</div>}
        {!loading &&
          comments.map((c) => (
            <div key={c.id} style={styles.comment}>
              <div style={styles.author}>{shorten(c.authorB64)}</div>
              <div style={styles.text}>{c.content}</div>
            </div>
          ))}
      </div>

      <div style={styles.inputBar}>
        <input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          style={styles.input}
        />
        <button style={styles.sendBtn} onClick={handleSend}>
          Send
        </button>
      </div>
    </div>
  );
};

function shorten(s: string | undefined | null) {
  if (!s) return "";
  return s.slice(0, 8) + "…";
}


const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
    background: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    boxShadow: "0 -2px 12px rgba(0,0,0,0.15)",
    transition: "transform 0.3s ease",
    display: "flex",
    flexDirection: "column",
    zIndex: 200,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    borderBottom: "1px solid #eee",
  },
  title: { fontWeight: 600 },
  closeBtn: {
    border: "none",
    background: "transparent",
    fontSize: 22,
    cursor: "pointer",
  },
  comments: {
    flex: 1,
    overflowY: "auto",
    padding: "10px 14px",
  },
  comment: {
    marginBottom: 10,
    paddingBottom: 6,
    borderBottom: "1px solid #f0f0f0",
  },
  author: {
    fontSize: 12,
    color: "#555",
    marginBottom: 2,
  },
  text: {
    fontSize: 14,
  },
  inputBar: {
    display: "flex",
    alignItems: "center",
    borderTop: "1px solid #eee",
    padding: "8px 10px",
  },
  input: {
    flex: 1,
    border: "none",
    outline: "none",
    fontSize: 14,
  },
  sendBtn: {
    marginLeft: 8,
    background: "#0084ff",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px",
    cursor: "pointer",
  },
};

export default CommentsDrawer;
