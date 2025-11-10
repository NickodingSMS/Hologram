import { useCallback, useContext, useMemo, useState } from "react";
import useSignals from "../hooks/useSignals";
import { ClientContext } from "../ClientContext";

const Notifications = () => {
  const { client } = useContext(ClientContext);
  const [signals, setSignals] = useState<any[]>([]);

  const onSignal = useCallback((sig: any) => {
    setSignals((prev) => [sig, ...prev]);
  }, []);

  // FIX: pass the client and a handler; import default, not named
  useSignals(client ?? null, onSignal);

  const list = useMemo(() => signals, [signals]);

  return (
    <div style={styles.container}>
      <h2>Notifications</h2>
      {list.length === 0 && <div>No notifications yet.</div>}
      {list.map((sig, i) => (
        <div key={i} style={styles.item}>
          {JSON.stringify(sig)}
        </div>
      ))}
    </div>
  );
};

const styles = {
  container: { padding: "10px" },
  item: {
    background: "#eee",
    padding: "8px",
    borderRadius: "8px",
    marginBottom: "6px",
    fontSize: "0.85rem",
  },
} as const;

export default Notifications;
