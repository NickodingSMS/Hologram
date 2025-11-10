import React from "react";
import { encodeHashToBase64, type EntryHash } from "@holochain/client";

interface Props {
  hash?: EntryHash | null;
  style?: React.CSSProperties;
}

const MediaRenderer: React.FC<Props> = ({ hash, style }) => {
  if (!hash) {
    return (
      <img
        src="/default404.png"
        style={style}
      />
    );
  }

  const b64 = encodeHashToBase64(hash);

  return (
    <img
      src={`/media/${b64}`}
      style={style}
      loading="lazy"
    />
  );
};

export default MediaRenderer;
