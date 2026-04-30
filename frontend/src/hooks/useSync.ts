import { useEffect, useCallback, useState } from "react";
import { useOnline } from "./useOnline";
import { sync } from "@/db/sync";

export function useSync() {
  const online = useOnline();
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(
    localStorage.getItem("lastSyncedAt"),
  );

  const triggerSync = useCallback(async () => {
    if (!online || syncing) return;
    setSyncing(true);
    try {
      await sync();
      setLastSynced(localStorage.getItem("lastSyncedAt"));
    } catch (err) {
      console.error("Sync failed:", err);
    } finally {
      setSyncing(false);
    }
  }, [online, syncing]);

  useEffect(() => {
    if (!online) return;
    triggerSync();
    const interval = setInterval(triggerSync, 30_000);
    return () => clearInterval(interval);
  }, [online, triggerSync]);

  return { online, syncing, lastSynced, triggerSync };
}
