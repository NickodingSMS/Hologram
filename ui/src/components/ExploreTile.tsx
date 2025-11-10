const ExploreTile = ({ record }: any) => {
  return (
    <a href={`/post/${record.action_hash}`} style={styles.tile}>
      {record.entry.media?.length > 0 ? (
        <div style={styles.placeholder}>📷</div>
      ) : (
        <div style={styles.placeholder}>📝</div>
      )}
    </a>
  );
};

const styles = {
  tile: {
    width: "100%",
    aspectRatio: "1/1",
    background: "#ddd",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "28px",
  },
  placeholder: {
    opacity: 0.6,
  },
};

export default ExploreTile;
