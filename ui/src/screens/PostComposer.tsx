import { useContext, useMemo, useState } from "react";
import { ClientContext } from "../ClientContext";
import { MediaPicker } from "../components/MediaPicker";
import { BottomNav } from "../components/BottomNav";
import { create_post, create_media_ref } from "../hc_calls";
import { useAppContext } from "../App";
import type { EntryHash } from "@holochain/client";
import { encodeHashToBase64 } from "@holochain/client";

const MAX_BYTES = 5 * 1024 * 1024;

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const PostComposer = () => {
  const { client, loading } = useContext(ClientContext);
  const { reinit } = useAppContext();

  const [content, setContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const canSubmit = useMemo(() => {
    if (loading || submitting) return false;
    if (!client) return false;
    return Boolean(content.trim() || mediaFiles.length > 0);
  }, [loading, submitting, client, content, mediaFiles.length]);

  const handlePublish = async () => {
    if (!client) {
      setError("Holochain connection not ready yet. Try again in a moment.");
      return;
    }
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const mediaRefs: EntryHash[] = [];

      for (const file of mediaFiles) {
        if (file.size > MAX_BYTES) {
          setError(`${file.name} is larger than 5 MB and was skipped.`);
          continue;
        }

        const meta = {
          mime_type: file.type,
          file_name: file.name,
          size_bytes: file.size,
          is_local: true,
          data_base64: await toBase64(file),
        };

        // IMPORTANT: send metadata, not File
        const ref = await create_media_ref(client, meta);

        // Keep only EntryHash results
        const b64 = encodeHashToBase64(ref as any);
        if (b64.startsWith("uhCE")) {
          mediaRefs.push(ref as unknown as EntryHash);
        }
      }

      await create_post(client, {
        title: "",
        content: content.trim(),
        media: mediaRefs,
      });

      setContent("");
      setMediaFiles([]);
      setSuccess(true);
      reinit();
      setTimeout(() => setSuccess(false), 2000);
    } catch (e: any) {
      console.error("Publish error:", e);
      setError(String(e?.message || e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.wrap}>
      <h2>Create Post</h2>

      <textarea
        placeholder={loading ? "Connecting…" : "Write something..."}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        style={styles.textarea}
        disabled={loading || submitting || !client}
      />

      <MediaPicker files={mediaFiles} onChange={setMediaFiles} />

      {error && <div style={styles.err}>{error}</div>}
      {success && <div style={styles.ok}>✅ Post published!</div>}

      <button
        style={{ ...styles.button, background: canSubmit ? "#0084ff" : "#444" }}
        onClick={handlePublish}
        disabled={!canSubmit}
      >
        {submitting ? "Publishing..." : loading ? "Connecting…" : "Publish"}
      </button>

      <BottomNav active="camera" />
    </div>
  );
};

export default PostComposer;

const styles: Record<string, React.CSSProperties> = {
  wrap: {
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    paddingBottom: "60px",
  },
  textarea: {
    width: "100%",
    minHeight: "140px",
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "10px",
    color: "white",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
  },
  err: { color: "#f55", fontSize: 12, marginTop: 6 },
  ok: { color: "#16a34a", fontSize: 12, marginTop: 6 },
};
