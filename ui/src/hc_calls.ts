// Thin wrapper around zome calls. Keep zome/dna names if your setup differs.

import type { AppClient } from "@holochain/client";
import {
  encodeHashToBase64,
  type AgentPubKey,
  type EntryHash,
  type ActionHash,
} from "@holochain/client";
import type { FeedItem } from "./types";

const DNA_ROLE = "hologram";
const ZOME_NAME = "hologram";

// ---------------- Types ----------------

export interface PostEntry {
  title: string;
  content: string;
  media: EntryHash[];
}

export interface PostRecord {
  actionHash: ActionHash;
  author: AgentPubKey;
  timestampMs: number;
  entry: PostEntry;
}

// ---------------- Generic call helper ----------------

async function callZome<TPayload, TReturn>(
  client: AppClient,
  fn: string,
  payload: TPayload
): Promise<TReturn> {
  return client.callZome({
    cap_secret: undefined,
    role_name: DNA_ROLE,
    zome_name: ZOME_NAME,
    fn_name: fn,
    payload,
  });
}

// ---------------- Posts ----------------

export async function create_post(
  client: AppClient,
  entry: PostEntry
): Promise<ActionHash> {
  return callZome<PostEntry, ActionHash>(client, "create_post", entry);
}

export const createPost = create_post;

export async function getAllPosts(client: AppClient): Promise<FeedItem[]> {
  const records = await callZome<null, any[]>(client, "get_all_posts", null);
  return records.map((r) => toFeedItem(convertRecord(r)));
}

// ---------------- Media ----------------

export async function create_media_ref(
  client: AppClient,
  meta: {
    mime_type: string;
    file_name: string;
    size_bytes: number;
    is_local: boolean;
    data_base64?: string | null;
  }
): Promise<EntryHash> {
  return callZome<typeof meta, EntryHash>(client, "create_media_ref", meta);
}

// ---------------- Profiles ----------------

export async function set_profile(
  client: AppClient,
  profile: {
    handle: string;
    display_name?: string | null;
    avatar?: EntryHash | null;
    bio?: string | null;
    links?: string[];
  }
) {
  return callZome<typeof profile, any>(client, "set_profile", profile);
}

export const createProfile = set_profile;

export async function get_profile(client: AppClient, agent: AgentPubKey) {
  return callZome<AgentPubKey, any>(client, "get_agent_profile", agent);
}

// Partial updater used by UploadAvatar (only sends provided fields)
export async function setProfile(
  client: AppClient,
  profilePatch: Partial<{
    handle: string;
    display_name: string | null;
    avatar: EntryHash | null;
    bio: string | null;
    links: string[];
  }>
) {
  return callZome<typeof profilePatch, any>(client, "set_profile", profilePatch);
}

// Stub for now; real uniqueness requires an index. Always "not taken".
export async function checkHandle(): Promise<boolean> {
  return false;
}

// ---------------- Conversion helpers ----------------

function convertRecord(rec: any): PostRecord {
  const actionHash =
    rec?.signed_action?.hashed?.hash ??
    rec?.action_address ??
    rec?.actionHash;

  const action =
    rec?.signed_action?.hashed?.content ??
    rec?.action ??
    rec?.header;

  const entryVal =
    rec?.entry?.Present?.entry ??
    rec?.entry ??
    rec?.entry_value;

  const author = action?.author as AgentPubKey;
  const timestamp = Number(
    action?.timestamp ?? rec?.timestamp ?? Date.now()
  );

  const entry: PostEntry = {
    title: entryVal?.title ?? "",
    content: entryVal?.content ?? "",
    media: Array.isArray(entryVal?.media)
      ? (entryVal.media as EntryHash[])
      : [],
  };

  return {
    actionHash,
    author,
    timestampMs: timestamp,
    entry,
  };
}

export function toFeedItem(r: PostRecord): FeedItem {
  return {
    actionHashB64: encodeHashToBase64(r.actionHash),
    authorB64: encodeHashToBase64(r.author),
    timestamp: r.timestampMs,
    title: r.entry.title,
    content: r.entry.content,
    mediaB64: r.entry.media.map(encodeHashToBase64),
  };
}
