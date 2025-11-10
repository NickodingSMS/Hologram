// Central, minimal, stable types that match your Rust backend shapes.

import type {
  ActionHash,
  AgentPubKey,
  EntryHash,
} from "@holochain/client";

export interface Post {
  actionHashB64: string;
  authorB64: string;
  title: string;
  content: string;
  mediaB64: string[];
  timestamp: number;
}

export type HashB64 = string; // base64-encoded hash for UI convenience

// Mirrors integrity Post entry fields you described:
export interface PostEntry {
  title: string;
  content: string;
  // EntryHash[] in Rust → Uint8Array[] in JS; encode to b64 for UI
  media: EntryHash[];
}

// Holochain "Record" decoded shape we care about for a Post
export interface PostRecord {
  actionHash: ActionHash;           // the action that created/updated this revision
  author: AgentPubKey;
  timestampMs: number;
  entry: PostEntry;
}
export interface MediaRef {
  hash: EntryHash;
  mime: string;
  size_bytes: number;
  width?: number;
  height?: number;
  duration_ms?: number;
  url?: string;
}
// Minimal media ref if you later expose it directly to UI
export interface MediaRefEntry {
  mime: string;
  size_bytes: number;
  bytes_hash?: Uint8Array;   // ExternalHash not required here; optional
  width?: number;
  height?: number;
  duration_ms?: number;
  url?: string;              // hint only
}
export interface Profile {
  actionHash: ActionHash;
  agent: AgentPubKey;
  nickname: string;
  bio?: string;
  avatar?: EntryHash;
}

export interface Follow {
  actionHash: ActionHash;
  follower: AgentPubKey;
  followed: AgentPubKey;
}

export type FeedItem = Post;
export type AgentPubKeyB64 = HashB64;
export type ActionHashB64   = HashB64;
export type EntryHashB64    = HashB64;

// UI signal from your coordinator lib (subset we use)
export type HologramSignal =
  | {
      type: "PostCreated";
      action: unknown;
      hash: ActionHash;
    }
  | {
      type: "PostUpdated";
      action: unknown;
      original: ActionHash;
      new_hash: ActionHash;
    }
  | {
      type: "PostDeleted";
      action: unknown;
      original: ActionHash;
    };

