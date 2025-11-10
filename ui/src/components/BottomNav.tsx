import React from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  active?: "home" | "explore" | "camera" | "profile";
}

export const BottomNav: React.FC<Props> = ({ active }) => {
  const navigate = useNavigate();
  
  const go = (screen: string) => {
    navigate(`/${screen}`);  // ✅ Fixed: parentheses instead of backticks
  };

  return (
    <div style={styles.nav}>
      <NavIcon
        label="🏠"
        active={active === "home"}
        onClick={() => go("home")}
      />
      <NavIcon
        label="🔍"
        active={active === "explore"}
        onClick={() => go("explore")}
      />
      <NavIcon
        label="📷"
        active={active === "camera"}
        onClick={() => go("compose")}
      />
      <NavIcon
        label="👤"
        active={active === "profile"}
        onClick={() => go("profile")}
      />
    </div>
  );
};

const NavIcon = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) => (
  <div
    onClick={onClick}
    style={{
      ...styles.icon,
      opacity: active ? 1 : 0.5,
    }}
  >
    {label}
  </div>
);

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: "fixed",
    bottom: 0,
    width: "100%",
    height: 56,
    borderTop: "1px solid #333",
    background: "#0b0b0b",
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    zIndex: 50,
  },
  icon: {
    fontSize: 26,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
};