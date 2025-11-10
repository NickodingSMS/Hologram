import React, { useEffect, useState, useContext } from "react";
import { ClientContext } from "../ClientContext";
import MediaRenderer from "./MediaRenderer";
import type { AgentPubKey, EntryHash } from "@holochain/client";
import { get_profile } from "../hc_calls";

interface Props {
  agent?: AgentPubKey;
  size?: number;
}

export const ProfilePic: React.FC<Props> = ({ agent, size = 64 }) => {
  const { client, myPubKey } = useContext(ClientContext);
  const [hash, setHash] = useState<EntryHash | null>(null);

  useEffect(() => {
    if (!client) return;
    const target = agent ?? myPubKey;
    if (!target) return;

    (async () => {
      const p: any = await get_profile(client, target);
      setHash(p?.entry?.avatar ?? null);
    })();
  }, [client, agent, myPubKey]);

  if (!hash) {
    return (
      <img
        src="/default404.png"
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          objectFit: "cover",
        }}
      />
    );
  }

  return <MediaRenderer hash={hash} style={{
    width: size,
    height: size,
    borderRadius: "50%",
    objectFit: "cover",
  }} />;
};

export default ProfilePic;
