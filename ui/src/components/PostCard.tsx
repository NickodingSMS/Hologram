import React from "react";
import { useNavigate } from "react-router-dom";
import type { FeedItem } from "../types";

interface Props {
  post: FeedItem;
}

const PostCard: React.FC<Props> = ({ post }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/post/${post.actionHashB64}`);
  };

  const thumb = post.mediaB64?.[0] ?? null;

  return (
    <div style={styles.card} onClick={handleClick}>
      {thumb ? (
        <img
          src={thumb}
          alt=""
          style={styles.thumb}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/default404.png";
          }}
        />
      ) : (
        <div style={styles.fallback}>📄</div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    width: "100%",
    aspectRatio: "1 / 1",
    background: "#fafafa",
    borderRadius: 8,
    overflow: "hidden",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  thumb: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  fallback: {
    fontSize: 32,
    color: "#aaa",
  },
};

export default PostCard;
