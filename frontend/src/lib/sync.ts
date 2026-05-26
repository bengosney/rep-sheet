import type { Client as ApiClient } from "./client";
import type { DB } from "./db";

export const syncExercises = async (
  apiClient: ApiClient,
  db: DB,
): Promise<void> => {
  const { data, error } = await apiClient.GET("/api/exercises/");
  if (error || !data) return;

  await db.transaction("rw", db.exercises, async () => {
    const existing = await db.exercises.toArray();
    const existingById = new Map(
      existing.filter((e) => e.id != null).map((e) => [e.id, e]),
    );

    await db.exercises.bulkPut(
      data.map(({ id, ...rest }) => ({
        ...rest,
        id,
        internalId: existingById.get(id)?.internalId,
        synced: true,
      })),
    );
  });
};
