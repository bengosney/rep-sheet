/// <reference lib="webworker" />
import { precacheAndRoute } from "workbox-precaching";
import { db } from "./lib/db";
import { getIDBToken, setIDBToken, clearIDBTokens } from "./lib/token-store";

declare const self: ServiceWorkerGlobalScope;

interface SyncEvent extends ExtendableEvent {
  readonly tag: string;
}

precacheAndRoute(self.__WB_MANIFEST);

const BASE_URL = "http://localhost:8000";
const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

async function fetchWithAuth(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await getIDBToken(ACCESS_KEY);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${url}`, { ...init, headers });

  if (res.status !== 401) return res;

  const refreshToken = await getIDBToken(REFRESH_KEY);
  if (!refreshToken) return res;

  const refreshRes = await fetch(`${BASE_URL}/api/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!refreshRes.ok) {
    await clearIDBTokens();
    return res;
  }

  const { access_token, refresh_token } = (await refreshRes.json()) as {
    access_token: string;
    refresh_token: string;
  };
  await setIDBToken(ACCESS_KEY, access_token);
  await setIDBToken(REFRESH_KEY, refresh_token);

  return fetch(`${BASE_URL}${url}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${access_token}`,
    },
  });
}

async function pushWorkouts(): Promise<void> {
  const unsyncedWorkouts = await db.workouts
    .where("synced")
    .equals(0)
    .toArray();
  for (const workout of unsyncedWorkouts) {
    if (workout.id == null) {
      const res = await fetchWithAuth("/api/workouts/", { method: "POST" });
      if (!res.ok) continue;
      const data = (await res.json()) as { id: number };
      await db.workouts.update(workout.internalId, {
        id: data.id,
        synced: true,
      });
    }
  }

  const unsyncedSets = await db.workoutSets.where("synced").equals(0).toArray();
  for (const set of unsyncedSets) {
    const workout = await db.workouts.get({ internalId: set.workout_id });
    if (!workout?.id) continue;

    const body = JSON.stringify({
      exercise_id: set.exercise.id,
      reps: set.reps,
      weight: set.weight,
    });

    if (set.id == null) {
      const res = await fetchWithAuth(`/api/workouts/${workout.id}/sets/`, {
        method: "POST",
        body,
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { id: number };
      await db.workoutSets.update(set.internalId, {
        id: data.id,
        synced: true,
      });
    } else {
      const res = await fetchWithAuth(
        `/api/workouts/${workout.id}/sets/${set.id}/`,
        { method: "PUT", body },
      );
      if (!res.ok) continue;
      await db.workoutSets.update(set.internalId, { synced: true });
    }
  }
}

self.addEventListener("sync", (event) => {
  const syncEvent = event as SyncEvent;
  if (syncEvent.tag === "push-workouts") {
    syncEvent.waitUntil(pushWorkouts());
  }
});
