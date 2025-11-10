// src/UploadAvatar.tsx
import { useCallback, useRef, useState } from "react";

type Props = {
  onBytes: (bytes: Uint8Array) => void;
};

export default function UploadAvatar({ onBytes }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const pick = useCallback(() => inputRef.current?.click(), []);

  const onFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    onBytes(buf);
    const url = URL.createObjectURL(f);
    setPreview(url);
  }, [onBytes]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {preview ? (
        <img src={preview} alt="avatar" style={{ width: 128, height: 128, borderRadius: "50%", objectFit: "cover", border: "1px solid #333" }} />
      ) : (
        <div style={{ width: 128, height: 128, borderRadius: "50%", background: "#222", border: "1px dashed #444", display: "grid", placeItems: "center" }}>
          <span style={{ opacity: 0.8 }}>No avatar</span>
        </div>
      )}
      <div>
        <input ref={inputRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
        <button onClick={pick} style={{ padding: "10px 16px", borderRadius: 10 }}>
          Choose Image
        </button>
      </div>
    </div>
  );
}
