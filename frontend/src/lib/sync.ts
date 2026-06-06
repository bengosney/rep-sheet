import type { Table } from "dexie";
import type { Client as ApiClient } from "./client";
import type { DB } from "./db";

type DataRow = { id: number } & Record<string, unknown>;

const sync = async (data: DataRow[], db: DB, table: Table) => {
  await db.transaction("rw", table, async () => {
    const existing = await table.toArray();
    const existingById = new Map(
      existing.filter((e) => e.id != null).map((e) => [e.id, e]),
    );

    await table.bulkPut(
      data.map(({ id, ...rest }) => ({
        ...rest,
        id,
        internalId: existingById.get(id)?.internalId,
        synced: true,
      })),
    );
  });
};

export const syncExercises = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const { data, error } = await apiClient.GET("/api/exercises/");
  if (error || !data) return;
  await sync(data, db, db.exercises);
};

export const syncMuscles = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const { data, error } = await apiClient.GET("/api/muscles/");
  if (error || !data) return;
  await sync(data, db, db.muscles);
};

export const syncMuscleGroups = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const { data, error } = await apiClient.GET("/api/muscle-groups/");
  if (error || !data) return;
  await sync(data, db, db.muscleGroups);
};

export const syncWorkouts = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const { data, error } = await apiClient.GET("/api/workouts/");
  if (error || !data) return;

  await sync(
    data.map(({ sets: _sets, ...rest }) => rest),
    db,
    db.workouts,
  );
};

export const pushMuscleGroups = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const unsynced = await db.muscleGroups.where("synced").equals(0).toArray();
  for (const record of unsynced) {
    const body = { name: record.name };
    if (record.id == null) {
      const { data, error } = await apiClient.POST("/api/muscle-groups/", {
        body,
      });
      if (error || !data) continue;
      await db.muscleGroups.update(record.internalId, {
        id: data.id,
        synced: true,
      });
    } else {
      const { error } = await apiClient.PUT("/api/muscle-groups/{id}/", {
        params: { path: { id: record.id } },
        body,
      });
      if (error) continue;
      await db.muscleGroups.update(record.internalId, { synced: true });
    }
  }
};

export const pushMuscles = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const unsynced = await db.muscles.where("synced").equals(0).toArray();
  for (const record of unsynced) {
    const body = {
      name: record.name,
      groups: record.groups.map((g: { id: number }) => g.id),
    };
    if (record.id == null) {
      const { data, error } = await apiClient.POST("/api/muscles/", { body });
      if (error || !data) continue;
      await db.muscles.update(record.internalId, { id: data.id, synced: true });
    } else {
      const { error } = await apiClient.PUT("/api/muscles/{id}/", {
        params: { path: { id: record.id } },
        body,
      });
      if (error) continue;
      await db.muscles.update(record.internalId, { synced: true });
    }
  }
};

export const pushExercises = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const unsynced = await db.exercises.where("synced").equals(0).toArray();
  for (const record of unsynced) {
    const body = {
      name: record.name,
      primary_muscles: record.primary_muscles.map((m: { id: number }) => m.id),
      secondary_muscles: record.secondary_muscles.map(
        (m: { id: number }) => m.id,
      ),
    };
    if (record.id == null) {
      const { data, error } = await apiClient.POST("/api/exercises/", { body });
      if (error || !data) continue;
      await db.exercises.update(record.internalId, {
        id: data.id,
        synced: true,
      });
    } else {
      const { error } = await apiClient.PUT("/api/exercises/{id}/", {
        params: { path: { id: record.id } },
        body,
      });
      if (error) continue;
      await db.exercises.update(record.internalId, { synced: true });
    }
  }
};

export const pushWorkouts = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const unsyncedWorkouts = await db.workouts
    .where("synced")
    .equals(0)
    .toArray();
  for (const workout of unsyncedWorkouts) {
    if (workout.id == null) {
      const { data, error } = await apiClient.POST("/api/workouts/", {});
      if (error || !data) continue;
      await db.workouts.update(workout.internalId, {
        id: data.id,
        synced: true,
      });
    }
  }

  // Push unsynced sets — workout must have an id by now
  const unsyncedSets = await db.workoutSets.where("synced").equals(0).toArray();
  for (const set of unsyncedSets) {
    const workout = await db.workouts.get({ internalId: set.workout_id });
    if (!workout?.id) continue; // parent not synced yet
    const body = {
      exercise_id: set.exercise.id,
      reps: set.reps,
      weight: set.weight,
    };
    if (set.id == null) {
      const { data, error } = await apiClient.POST(
        "/api/workouts/{workout_id}/sets/",
        {
          params: { path: { workout_id: workout.id } },
          body,
        },
      );
      if (error || !data) continue;
      await db.workoutSets.update(set.internalId, {
        id: data.id,
        synced: true,
      });
    } else {
      const { error } = await apiClient.PUT(
        "/api/workouts/{workout_id}/sets/{id}/",
        {
          params: { path: { workout_id: workout.id, id: set.id } },
          body,
        },
      );
      if (error) continue;
      await db.workoutSets.update(set.internalId, { synced: true });
    }
  }
};
