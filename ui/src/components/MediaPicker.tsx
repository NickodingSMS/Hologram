interface Props {
  files: File[];
  onChange: (files: File[]) => void;
}

export const MediaPicker = ({ files, onChange }: Props) => {
  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []) as File[];
    onChange([...files, ...selected]);
  };

  const remove = (index: number) => {
    const list = files.slice();
    list.splice(index, 1);
    onChange(list);
  };

  return (
    <div>
      <input type="file" multiple accept="image/*,video/*" onChange={handleSelect} />
      <div style={styles.preview}>
        {files.map((f, i) => (
          <div key={i} style={styles.thumb}>
            <span style={styles.name}>{f.name}</span>
            <button style={styles.remove} onClick={() => remove(i)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Correctly typed styles for React.CSSProperties
const styles: Record<string, React.CSSProperties> = {
  preview: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  thumb: {
    position: "relative",
    padding: "6px 26px 6px 8px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 12,
  },
  name: { whiteSpace: "nowrap" },
  remove: {
    position: "absolute",
    top: -6,
    right: -6,
    background: "red",
    color: "white",
    border: "none",
    borderRadius: "50%",
    width: 20,
    height: 20,
    cursor: "pointer",
  },
};
