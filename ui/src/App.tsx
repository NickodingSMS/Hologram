import { useCallback, useEffect, useMemo, useState, createContext, useContext } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import {
  AppWebsocket,
  type AppClient,
  type AppInfoResponse,
  type InstalledCell,
} from "@holochain/client";

import CreateProfile from "./screens/CreateProfile";
import HomeFeed from "./screens/HomeFeed";
import Explore from "./screens/Explore";
import PostComposer from "./screens/PostComposer";
import Profile from "./screens/Profile";
import Post from "./screens/Post";
import { BottomNav } from "./components/BottomNav";
import { SoftRefreshButton } from "./components/SoftRefreshButton";

type AgentB64 = string;

// ──────────────────────────────
// Context for refresh access
// ──────────────────────────────
const AppContext = createContext<{ reinit: () => void }>({ reinit: () => {} });
export const useAppContext = () => useContext(AppContext);

// ──────────────────────────────
// Helpers
// ──────────────────────────────
function chooseCell(appInfo: AppInfoResponse | null, preferredRole?: string): InstalledCell | null {
  if (!appInfo) return null;
  if (preferredRole && appInfo.cell_info[preferredRole]) {
    for (const cellInfo of appInfo.cell_info[preferredRole]) {
      if ((cellInfo as any).type === "provisioned")
        return (cellInfo as any).value || (cellInfo as any).cell_data || (cellInfo as any).provisioned;
      if ((cellInfo as any).provisioned) return (cellInfo as any).provisioned;
    }
  }
  for (const infos of Object.values(appInfo.cell_info)) {
    for (const cellInfo of infos as any[]) {
      if ((cellInfo as any).type === "provisioned")
        return (cellInfo as any).value || (cellInfo as any).cell_data || (cellInfo as any).provisioned;
      if ((cellInfo as any).provisioned) return (cellInfo as any).provisioned;
    }
  }
  return null;
}

// Keep a single websocket client globally
let persistentClient: AppClient | null = null;

async function getClient(): Promise<AppClient> {
  if (persistentClient) return persistentClient;
  persistentClient = await AppWebsocket.connect();
  console.log("✅ Connected to Holochain!");
  return persistentClient;
}

async function myAgentB64(client: AppClient): Promise<AgentB64> {
  const info = await client.appInfo();
  const cell = chooseCell(info, "hologram");
  if (!cell) throw new Error("No provisioned cells");
  const bytes = cell.cell_id[1] as Uint8Array;
  const b64 = btoa(String.fromCharCode(...bytes));
  console.log("🔑 Agent B64:", b64);
  return b64;
}

async function callGetProfile(client: AppClient, agentB64: AgentB64) {
  const agentBytes = Uint8Array.from(atob(agentB64), (c) => c.charCodeAt(0));
  try {
    return await client.callZome({
      role_name: "hologram",
      zome_name: "hologram",
      fn_name: "get_profile",
      payload: agentBytes,
    });
  } catch (e: any) {
    console.error("get_profile error:", e);
    return null;
  }
}

async function saveProfile(client: AppClient, handle: string, avatar?: Uint8Array) {
  const payload = { handle, display_name: null, avatar: null, bio: null, links: [] };
  return client.callZome({
    role_name: "hologram",
    zome_name: "hologram",
    fn_name: "create_profile",
    payload,
  });
}

// ──────────────────────────────
//  App Root
// ──────────────────────────────
export default function App() {
  const cachedProfile = useMemo(() => {
    const p = localStorage.getItem("cached_profile");
    return p ? JSON.parse(p) : null;
  }, []);

  const [client, setClient] = useState<AppClient | null>(null);
  const [agentB64, setAgentB64] = useState<AgentB64 | null>(() => localStorage.getItem("agent_b64"));
  const [hasProfile, setHasProfile] = useState<boolean | null>(cachedProfile ? true : null);
  const [connecting, setConnecting] = useState(true);
  const [connErr, setConnErr] = useState<string | null>(null);

  const init = useCallback(async () => {
    try {
      setConnecting(true);
      const c = await getClient();
      setClient(c);

      let b64 = agentB64;
      if (!b64) {
        b64 = await myAgentB64(c);
        localStorage.setItem("agent_b64", b64);
        setAgentB64(b64);
      }

      const profile = await callGetProfile(c, b64);
      if (profile) {
        localStorage.setItem("cached_profile", JSON.stringify(profile));
        setHasProfile(true);
      } else {
        localStorage.removeItem("cached_profile");
        setHasProfile(false);
      }
    } catch (e: any) {
      console.error("💥 Init failed:", e);
      setConnErr(String(e?.message || e));
      if (cachedProfile) {
        setHasProfile(true);
      } else {
        setHasProfile(false);
      }
    } finally {
      setConnecting(false);
    }
  }, [agentB64, cachedProfile]);

  useEffect(() => {
    init();
  }, [init]);

  const reinit = useCallback(() => {
    console.log("🔄 Manual soft refresh triggered");
    if (client) {
      // only reload profile, not websocket
      myAgentB64(client)
        .then((b64) => callGetProfile(client, b64))
        .then((p) => {
          if (p) {
            localStorage.setItem("cached_profile", JSON.stringify(p));
            setHasProfile(true);
          }
        })
        .catch(console.error);
    } else {
      init();
    }
  }, [client, init]);

  const onComplete = useCallback(
    async (handle: string, avatar?: Uint8Array) => {
      if (!client) return;
      await saveProfile(client, handle, avatar);
      setHasProfile(true);
      window.location.hash = "#/home";
    },
    [client]
  );

  const ready = useMemo(() => !connecting && !!client && !!agentB64, [connecting, client, agentB64]);

  if (!ready || hasProfile === null) {
    return (
      <FullScreenMessage
        message={!client ? "Connecting to Holochain…" : "Checking profile…"}
        error={connErr}
      />
    );
  }

  return (
    <AppContext.Provider value={{ reinit }}>
      {hasProfile ? <AppWithNav /> : <OnboardingFlow onComplete={onComplete} />}
    </AppContext.Provider>
  );
}

function FullScreenMessage({ message, error }: { message: string; error?: string | null }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#0b0b0b",
        color: "#fff",
      }}
    >
      <div>
        <div>{message}</div>
        {error && (
          <div style={{ marginTop: 12, fontSize: 12, color: "#f88", maxWidth: 520 }}>
            Connection error: {error}
          </div>
        )}
      </div>
    </div>
  );
}

function AppWithNav() {
  const location = useLocation();
  const { reinit } = useAppContext();

  const hideNavRoutes = ["/onboarding", "/edit-profile", "/dm", "/group-chat"];
  const shouldShowNav = !hideNavRoutes.some((r) => location.pathname.startsWith(r));

  const getActiveNav = (): "home" | "explore" | "camera" | "profile" | undefined => {
    if (location.pathname.startsWith("/home")) return "home";
    if (location.pathname.startsWith("/explore")) return "explore";
    if (location.pathname.startsWith("/compose")) return "camera";
    if (location.pathname.startsWith("/profile")) return "profile";
    return undefined;
  };

  return (
    <>
      <SoftRefreshButton onRefresh={reinit} />
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomeFeed />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/compose" element={<PostComposer />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/post/:id" element={<Post />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      {shouldShowNav && <BottomNav active={getActiveNav()} />}
    </>
  );
}

function OnboardingFlow({
  onComplete,
}: {
  onComplete: (handle: string, avatar?: Uint8Array) => Promise<void>;
}) {
  return (
    <Routes>
      <Route path="/onboarding" element={<CreateProfile onComplete={onComplete} />} />
      <Route path="*" element={<Navigate to="/onboarding" replace />} />
    </Routes>
  );
}
