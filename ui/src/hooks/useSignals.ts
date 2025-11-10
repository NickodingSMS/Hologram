import { useEffect } from "react";
import type { AppClient } from "@holochain/client";

export default function useSignals(
  client: AppClient | null,
  onSignal: (signal: any) => void
) {
  useEffect(() => {
    if (!client) return;

    // line where you attach onSignal
const unsub = client.on("signal", (signal) => {
  // Holochain @holochain/client Signal type
  // signal.data holds the app signal value
  onSignal((signal as any).data ?? signal);
});


    return () => {
      unsub();
    };
  }, [client, onSignal]);
}
