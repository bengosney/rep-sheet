import { db } from "./schema";
import { apiClient } from "@/api/client";

// ── Pull: fetch all server data and upsert into local DB ──────────────────────

export async function pullExercises(): Promise<void> {
  const res = await apiClient.get("/api/exercises/");
  if (!res.ok) return;
  const data = await res.json();
  const now = new Date().toISOString();
  await db.exercises.bulkPut(
    data.map(
      (e: {
        id: number;
        name: string;
        primary_muscles: { name: string }[];
        secondary_muscles: { name: string }[];
      }) => ({
        id: e.id,
        name: e.name,
        primaryMuscles: e.primary_muscles.map((m) => m.name),
        secondaryMuscles: e.secondary_muscles.map((m) => m.name),
        updatedAt: now,
      }),
    ),
  );
}

export async function pullWorkouts(): Promise<void> {
  const res = await apiClient.get("/api/workouts/");
  if (!res.ok) return;
  const remoteWorkouts: {
    id: number;
    sets: {
      id: number;
      exercise: {
        id: number;
        name: string;
        primary_muscles: { name: string }[];
        secondary_muscles: { name: string }[];
      };
      reps: number;
      weight: number;
    }[];
  }[] = await res.json();

  for (const rw of remoteWorkouts) {
    // Look up an existing local workout that has this remoteId
    const existing = await db.workouts.where("remoteId").equals(rw.id).first();
    if (!existing) {
      // Create a new local record for this server workout
      const localId = crypto.randomUUID();
      const now = new Date().toISOString();
      await db.workouts.put({
        id: localId,
        remoteId: rw.id,
        name: "",
        startedAt: now,
        completedAt: now,
        syncStatus: "synced",
        deletedAt: null,
      });
      // Upsert sets
      for (let i = 0; i < rw.sets.length; i++) {
        const rs = rw.sets[i]!;
        const existingSet = await db.workoutSets
          .where("remoteId")
          .equals(rs.id)
          .first();
        if (!existingSet) {
          await db.workoutSets.put({
            id: crypto.randomUUID(),
            remoteId: rs.id,
            workoutId: localId,
            exerciseId: rs.exercise.id,
            reps: rs.reps,
            weight: rs.weight,
            order: i,
            syncStatus: "synced",
            deletedAt: null,
          });
        }
      }
    } else {
      // Update existing sets
      for (let i = 0; i < rw.sets.length; i++) {
        const rs = rw.sets[i]!;
        const existingSet = await db.workoutSets
          .where("remoteId")
          .equals(rs.id)
          .first();
        if (!existingSet) {
          await db.workoutSets.put({
            id: crypto.randomUUID(),
            remoteId: rs.id,
            workoutId: existing.id,
            exerciseId: rs.exercise.id,
            reps: rs.reps,
            weight: rs.weight,
            order: i,
            syncStatus: "synced",
            deletedAt: null,
          });
        }
      }
    }
  }
}

// ── Push: send local pending records to API ───────────────────────────────────

export async function pushPendingWorkouts(): Promise<void> {
  const pending = await db.workouts
    .where("syncStatus")
    .equals("pending")
    .filter((w) => !w.deletedAt)
    .toArray();

  for (const workout of pending) {
    if (workout.remoteId !== null) continue; // already has server ID
    const res = await apiClient.post("/api/workouts/", {});
    if (!res.ok) continue;
    const data = await res.json();
    await db.workouts.update(workout.id, {
      remoteId: data.id,
      syncStatus: "synced",
    });
  }
}

export async function pushPendingSets(): Promise<void> {
  const pending = await db.workoutSets
    .where("syncStatus")
    .equals("pending")
    .filter((s) => !s.deletedAt)
    .toArray();

  for (const set of pending) {
    const workout = await db.workouts.get(set.workoutId);
    if (!workout?.remoteId) continue; // workout not synced yet

    if (set.remoteId !== null) {
      // Update existing
      const res = await apiClient.put(
        `/api/workouts/${workout.remoteId}/sets/${set.remoteId}/`,
        { exercise_id: set.exerciseId, reps: set.reps, weight: set.weight },
      );
      if (res.ok) {
        await db.workoutSets.update(set.id, { syncStatus: "synced" });
      }
    } else {
      // Create new
      const res = await apiClient.post(
        `/api/workouts/${workout.remoteId}/sets/`,
        {
          exercise_id: set.exerciseId,
          reps: set.reps,
          weight: set.weight,
        },
      );
      if (res.ok) {
        const data = await res.json();
        await db.workoutSets.update(set.id, {
          remoteId: data.id,
          syncStatus: "synced",
        });
      }
    }
  }
}

// ── Main sync entry point ─────────────────────────────────────────────────────

export async function sync(): Promise<void> {
  await pullExercises();
  await pushPendingWorkouts();
  await pushPendingSets();
  await pullWorkouts();
}
