

export function SoftRefreshButton({ onRefresh }: { onRefresh: () => void }) {
  return (
    <button
      onClick={onRefresh}
      style={{
        position: "absolute",
        top: 10,
        right: 10,
        background: "#222",
        color: "#fff",
        border: "1px solid #444",
        borderRadius: 8,
        padding: "6px 10px",
        cursor: "pointer",
      }}
    >
      ↻ Refresh
    </button>
  );
}
