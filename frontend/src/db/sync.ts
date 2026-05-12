import { db } from "./schema";
import client from "@/api/client";

// ── Pull: fetch all server data and upsert into local DB ──────────────────────

export async function pullExercises(): Promise<void> {
  const { data } = await client.GET("/api/exercises/");
  if (!data) return;
  const now = new Date().toISOString();
  await db.exercises.bulkPut(
    data.map((e) => ({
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
    const existing = await db.workouts.where("remoteId").equals(rw.id).first();
    const localWorkoutId = existing?.id ?? crypto.randomUUID();

    if (!existing) {
      const now = new Date().toISOString();
      await db.workouts.put({
        id: localWorkoutId,
        remoteId: rw.id,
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
        .where("remoteId")
        .equals(rs.id)
        .first();

      if (!existingSet) {
        await db.workoutSets.put({
          id: crypto.randomUUID(),
          remoteId: rs.id,
          workoutId: localWorkoutId,
          exerciseId: rs.exercise.id,
          reps: rs.reps,
          weight: rs.weight,
          order: i,
          syncStatus: "synced",
          deletedAt: null,
        });
      } else if (existingSet.syncStatus === "synced") {
        await db.workoutSets.update(existingSet.id, {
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
        ls.remoteId !== null &&
        !remoteSetIds.has(ls.remoteId) &&
        ls.syncStatus === "synced"
      ) {
        await db.workoutSets.delete(ls.id);
      }
    }
  }

  // Remove local workouts deleted on server (only synced ones with a remoteId)
  const remoteWorkoutIds = new Set(remoteWorkouts.map((rw) => rw.id));
  const allLocalWorkouts = await db.workouts.toArray();
  for (const lw of allLocalWorkouts) {
    if (
      lw.remoteId !== null &&
      !remoteWorkoutIds.has(lw.remoteId) &&
      lw.syncStatus === "synced"
    ) {
      const orphanedSets = await db.workoutSets
        .where("workoutId")
        .equals(lw.id)
        .toArray();
      await db.workoutSets.bulkDelete(orphanedSets.map((s) => s.id));
      await db.workouts.delete(lw.id);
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
    if (workout.remoteId !== null) {
      // Local change on already-synced workout — no PUT endpoint, just mark synced
      await db.workouts.update(workout.id, { syncStatus: "synced" });
      continue;
    }
    const { data } = await client.POST("/api/workouts/");
    if (!data) continue;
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
      const { error } = await client.PUT(
        "/api/workouts/{workout_id}/sets/{id}/",
        {
          params: { path: { workout_id: workout.remoteId, id: set.remoteId } },
          body: {
            exercise_id: set.exerciseId,
            reps: set.reps,
            weight: set.weight,
          },
        },
      );
      if (!error) {
        await db.workoutSets.update(set.id, { syncStatus: "synced" });
      }
    } else {
      // Create new
      const { data } = await client.POST("/api/workouts/{workout_id}/sets/", {
        params: { path: { workout_id: workout.remoteId } },
        body: {
          exercise_id: set.exerciseId,
          reps: set.reps,
          weight: set.weight,
        },
      });
      if (data) {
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
