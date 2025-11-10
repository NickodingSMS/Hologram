import React, { useContext, useEffect, useState } from "react";
import { ClientContext } from "../ClientContext";
import { ProfilePic } from "../components/ProfilePic";
import { decodeHashFromBase64 } from "@holochain/client";
import { getAllPosts } from "../hc_calls";
import PostCard from "../components/PostCard";
import type { FeedItem } from "../types";

export default function Profile({ agent }: { agent?: string }) {
  const { myPubKeyB64, client } = useContext(ClientContext);

  const agentHash = agent ? decodeHashFromBase64(agent) : undefined;
  const isOwner = !agent || agent === myPubKeyB64;

  const [posts, setPosts] = useState<FeedItem[]>([]);

  useEffect(() => {
    if (!client) return;
    (async () => {
      const all = await getAllPosts(client);
      if (agent) {
        setPosts(all.filter((p) => p.authorB64 === agent));
      } else {
        setPosts(all.filter((p) => p.authorB64 === myPubKeyB64));
      }
    })();
  }, [client, agent, myPubKeyB64]);

  return (
    <div style={styles.wrap}>
      <ProfilePic agent={agentHash} />

      {isOwner && (
        <button style={styles.editButton}>
          Edit Profile
        </button>
      )}

      <div style={styles.grid}>
        {posts.length === 0 && (
          <div style={styles.empty}>
            {isOwner ? "Add posts now!" : "No posts found…"}
          </div>
        )}
        {posts.map((p) => (
          <PostCard key={p.actionHashB64} post={p} />
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    padding: 16,
  },
  editButton: {
    marginTop: 12,
    padding: "6px 12px",
    borderRadius: 6,
    background: "#333",
    color: "white",
  },
  grid: {
    marginTop: 16,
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
