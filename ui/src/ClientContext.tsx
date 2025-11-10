// ui/src/ClientContext.tsx
import React, { createContext, useEffect, useMemo, useState } from "react";
import {
  AppClient,
  AppWebsocket,
  encodeHashToBase64,
  type AgentPubKey,
  CellType,
  type ProvisionedCell,
  type ClonedCell,
} from "@holochain/client";

type ClientContextShape = {
  client: AppClient | null;
  loading: boolean;
  error: Error | null;
  myPubKey: AgentPubKey | null;
  myPubKeyB64: string | null;
};

export const ClientContext = createContext<ClientContextShape>({
  client: null,
  loading: true,
  error: null,
  myPubKey: null,
  myPubKeyB64: null,
});

const DEFAULT_WS = import.meta.env.VITE_HC_APP_WS_URL || "ws://127.0.0.1:8888";

const ClientProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [client, setClient] = useState<AppClient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setErr] = useState<Error | null>(null);
  const [myPubKey, setMyPubKey] = useState<AgentPubKey | null>(null);

  useEffect(() => {
    let closed = false;

    (async () => {
      try {
        setLoading(true);

        const appClient = await AppWebsocket.connect({ url: DEFAULT_WS });
        if (closed) return;
        setClient(appClient);

        const appInfo = await appClient.appInfo();
        const roles = Object.values(appInfo.cell_info).flat();

        for (const c of roles) {
          // Narrow by the explicit discriminator "type"
          if (c.type === CellType.Provisioned) {
            setMyPubKey((c.value as ProvisionedCell).cell_id[1]);
            setLoading(false);
            return;
          }
          if (c.type === CellType.Cloned) {
            setMyPubKey((c.value as ClonedCell).cell_id[1]);
            setLoading(false);
            return;
          }
          // Fallbacks if present in your build
          // @ts-expect-error optional variants across SDKs
          if (c.type === CellType.Stopped && c.value?.cell_id) {
            // @ts-expect-error optional variants across SDKs
            setMyPubKey(c.value.cell_id[1]);
            setLoading(false);
            return;
          }
          // @ts-expect-error optional variants across SDKs
          if (c.type === CellType.Paused && c.value?.cell_id) {
            // @ts-expect-error optional variants across SDKs
            setMyPubKey(c.value.cell_id[1]);
            setLoading(false);
            return;
          }
        }

        setLoading(false);
      } catch (e: any) {
        if (!closed) {
          setErr(e instanceof Error ? e : new Error(String(e)));
          setLoading(false);
        }
      }
    })();

    return () => {
      closed = true;
    };
  }, []);

  const myPubKeyB64 = useMemo(
    () => (myPubKey ? encodeHashToBase64(myPubKey) : null),
    [myPubKey]
  );

  const value = useMemo<ClientContextShape>(
    () => ({ client, loading, error, myPubKey, myPubKeyB64 }),
    [client, loading, error, myPubKey, myPubKeyB64]
  );

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  );
};

export default ClientProvider;
