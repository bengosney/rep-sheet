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
  await sync(data, db, db.workouts);
};
