import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadAvatar from "./UploadAvatar";

type Props = { onComplete: (handle: string, avatar?: Uint8Array) => Promise<void> | void };

export default function CreateProfile({ onComplete }: Props) {
  const [handle, setHandle] = useState("");
  const [avatarBytes, setAvatarBytes] = useState<Uint8Array | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const submit = useCallback(async () => {
    if (!handle.trim()) return;
    setSaving(true);
    try {
      await onComplete(handle.trim(), avatarBytes);
      navigate("/", { replace: true });
    } finally {
      setSaving(false);
    }
  }, [onComplete, handle, avatarBytes, navigate]);

  return (
    <div style={{ minHeight: "100vh", background: "#0b0b0b", color: "#fff", display: "grid", placeItems: "center" }}>
      <div style={{ width: 360, padding: 24, border: "1px solid #333", borderRadius: 12 }}>
        <h2 style={{ marginBottom: 12 }}>Create your profile</h2>
        <label style={{ display: "block", fontSize: 12, opacity: 0.8 }}>Handle</label>
        <input
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="@you"
          style={{
            width: "100%", marginTop: 6, padding: "10px 12px",
            borderRadius: 8, border: "1px solid #444", background: "#121212", color: "#fff",
          }}
        />
        <div style={{ height: 16 }} />
        <UploadAvatar onBytes={setAvatarBytes} />
        <div style={{ height: 16 }} />
        <button
          disabled={saving || !handle.trim()}
          onClick={submit}
          style={{
            width: "100%", padding: "10px 12px", borderRadius: 8,
            border: "1px solid #444", background: saving ? "#333" : "#1f8b4c", color: "#fff",
            cursor: saving ? "default" : "pointer"
          }}
        >
          {saving ? "Saving…" : "Continue"}
        </button>
      </div>
    </div>
  );
}
