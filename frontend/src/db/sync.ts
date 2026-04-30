import { db, type SyncQueueEntry } from "./schema";
import { apiClient } from "@/api/client";

export async function queueChange(
  table: string,
  recordId: string,
  action: SyncQueueEntry["action"],
  payload: Record<string, unknown>,
): Promise<void> {
  await db.syncQueue.add({
    table,
    recordId,
    action,
    payload: JSON.stringify(payload),
    createdAt: new Date().toISOString(),
  });
}

export async function pushChanges(): Promise<void> {
  const pending = await db.syncQueue.orderBy("createdAt").toArray();
  if (pending.length === 0) return;

  const response = await apiClient.post("/api/sync/push/", {
    changes: pending.map((entry) => ({
      table: entry.table,
      recordId: entry.recordId,
      action: entry.action,
      payload: JSON.parse(entry.payload),
      createdAt: entry.createdAt,
    })),
  });

  if (response.ok) {
    const ids = pending.map((e) => e.id).filter((id): id is number => id !== undefined);
    await db.syncQueue.bulkDelete(ids);
  }
}

export async function pullChanges(lastSyncedAt: string): Promise<string> {
  const response = await apiClient.get(
    `/api/sync/pull/?since=${encodeURIComponent(lastSyncedAt)}`,
  );

  if (!response.ok) return lastSyncedAt;

  const data = await response.json();

  await db.transaction("rw", [db.exercises, db.workouts, db.workoutSets], async () => {
    for (const record of data.exercises ?? []) {
      await db.exercises.put(record);
    }
    for (const record of data.workouts ?? []) {
      await db.workouts.put(record);
    }
    for (const record of data.workoutSets ?? []) {
      await db.workoutSets.put(record);
    }
  });

  return data.syncedAt ?? lastSyncedAt;
}

export async function sync(): Promise<void> {
  const lastSynced = localStorage.getItem("lastSyncedAt") ?? "1970-01-01T00:00:00Z";

  await pushChanges();
  const newSyncedAt = await pullChanges(lastSynced);
  localStorage.setItem("lastSyncedAt", newSyncedAt);
}
