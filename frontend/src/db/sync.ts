import { db } from "./schema";
import client from "@/api/client";

// ── Pull: fetch all server data and upsert into local DB ──────────────────────

export async function pullExercises(): Promise<void> {
  const { data } = await client.GET("/api/exercises/");
  if (!data) return;
  const now = new Date().toISOString();

  const existing = await db.exercises.toArray();
  const byRemoteId = new Map(existing.map((e) => [e.id, e.localId]));

  await db.exercises.bulkPut(
    data.map((e) => ({
      localId: byRemoteId.get(e.id) ?? crypto.randomUUID(),
      id: e.id,
      name: e.name,
      primaryMuscles: e.primary_muscles.map((m) => m.name),
      secondaryMuscles: e.secondary_muscles.map((m) => m.name),
      updatedAt: now,
    })),
  );
}

export async function pullWorkouts(): Promise<void> {
  const { data: remoteWorkouts } = await client.GET("/api/workouts/");
  if (!remoteWorkouts) return;

  for (const rw of remoteWorkouts) {
    const existing = await db.workouts.where("id").equals(rw.id).first();
    const localWorkoutId = existing?.localId ?? crypto.randomUUID();

    if (!existing) {
      const now = new Date().toISOString();
      await db.workouts.put({
        localId: localWorkoutId,
        id: rw.id,
        name: "",
        startedAt: now,
        completedAt: now,
        syncStatus: "synced",
        deletedAt: null,
      });
    }

    // Upsert sets from server
    const remoteSetIds = new Set<number>();
    for (let i = 0; i < rw.sets.length; i++) {
      const rs = rw.sets[i]!;
      remoteSetIds.add(rs.id);
      const existingSet = await db.workoutSets
        .where("id")
        .equals(rs.id)
        .first();

      if (!existingSet) {
        await db.workoutSets.put({
          localId: crypto.randomUUID(),
          id: rs.id,
          workoutId: localWorkoutId,
          exerciseId: rs.exercise.id,
          reps: rs.reps,
          weight: rs.weight,
          order: i,
          syncStatus: "synced",
          deletedAt: null,
        });
      } else if (existingSet.syncStatus === "synced") {
        await db.workoutSets.update(existingSet.localId, {
          exerciseId: rs.exercise.id,
          reps: rs.reps,
          weight: rs.weight,
          order: i,
        });
      }
    }

    // Remove local sets deleted on server (only synced ones)
    const localSets = await db.workoutSets
      .where("workoutId")
      .equals(localWorkoutId)
      .toArray();
    for (const ls of localSets) {
      if (
        ls.id !== null &&
        !remoteSetIds.has(ls.id) &&
        ls.syncStatus === "synced"
      ) {
        await db.workoutSets.delete(ls.localId);
      }
    }
  }

  // Remove local workouts deleted on server (only synced ones with a remote id)
  const remoteWorkoutIds = new Set(remoteWorkouts.map((rw) => rw.id));
  const allLocalWorkouts = await db.workouts.toArray();
  for (const lw of allLocalWorkouts) {
    if (
      lw.id !== null &&
      !remoteWorkoutIds.has(lw.id) &&
      lw.syncStatus === "synced"
    ) {
      const orphanedSets = await db.workoutSets
        .where("workoutId")
        .equals(lw.localId)
        .toArray();
      await db.workoutSets.bulkDelete(orphanedSets.map((s) => s.localId));
      await db.workouts.delete(lw.localId);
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
    if (workout.id !== null) {
      // Local change on already-synced workout — no PUT endpoint, just mark synced
      await db.workouts.update(workout.localId, { syncStatus: "synced" });
      continue;
    }
    const { data } = await client.POST("/api/workouts/");
    if (!data) continue;
    await db.workouts.update(workout.localId, {
      id: data.id,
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
    if (workout?.id == null) continue; // workout not synced yet

    if (set.id !== null) {
      // Update existing
      const { error } = await client.PUT(
        "/api/workouts/{workout_id}/sets/{id}/",
        {
          params: { path: { workout_id: workout.id, id: set.id } },
          body: {
            exercise_id: set.exerciseId,
            reps: set.reps,
            weight: set.weight,
          },
        },
      );
      if (!error) {
        await db.workoutSets.update(set.localId, { syncStatus: "synced" });
      }
    } else {
      // Create new
      const { data } = await client.POST("/api/workouts/{workout_id}/sets/", {
        params: { path: { workout_id: workout.id } },
        body: {
          exercise_id: set.exerciseId,
          reps: set.reps,
          weight: set.weight,
        },
      });
      if (data) {
        await db.workoutSets.update(set.localId, {
          id: data.id,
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
