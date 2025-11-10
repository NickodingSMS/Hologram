import React from "react";
import { useNavigate } from "react-router-dom";

export const TopNav: React.FC = () => {
  const navigate = useNavigate();

  const go = (screen: string) => {
    navigate(`/${screen}`);
  };

  return (
    <div style={styles.nav}>
      <div style={styles.logo}>HOLOGRAM</div>

      <div style={styles.actions}>
        <button style={styles.icon} onClick={() => go("notifications")}>
          🔔
        </button>
        <button style={styles.icon} onClick={() => go("home")}>
          ✈️
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: "fixed",
    top: 0,
    width: "100%",
    height: 56,
    borderBottom: "1px solid #ddd",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 14px",
    zIndex: 100,
  },
  logo: {
    fontWeight: 700,
    fontSize: 18,
    letterSpacing: 1,
  },
  actions: {
    display: "flex",
    gap: 14,
  },
  icon: {
    fontSize: 22,
    background: "none",
    border: "none",
    cursor: "pointer",
  },
};
