import { useEffect, useCallback, useState, useRef } from "react";
import { useOnline } from "./useOnline";
import { useAuth } from "@/auth/AuthContext";
import { sync } from "@/db/sync";

export function useSync() {
  const { user } = useAuth();
  const online = useOnline();
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(
    localStorage.getItem("lastSyncedAt"),
  );
  const syncingRef = useRef(false);

  const triggerSync = useCallback(async () => {
    if (!online || !user || syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      await sync();
      setLastSynced(localStorage.getItem("lastSyncedAt"));
    } catch (err) {
      console.error("Sync failed:", err);
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [online, user]);

  useEffect(() => {
    if (!online) return;
    const timeout = setTimeout(triggerSync, 0);
    const interval = setInterval(triggerSync, 30_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [online, triggerSync]);

  return { online, syncing, lastSynced, triggerSync };
}
