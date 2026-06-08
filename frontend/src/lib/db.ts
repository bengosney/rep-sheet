import type { components } from "./api/v1";
import { triggerBackgroundSync } from "./backgroundSync";
import { Dexie, type EntityTable } from "dexie";

interface BaseSyncSchema {
  id?: number;
  internalId: number;
  synced: boolean;
}

type DexieKey<T> = keyof T | `++${string & keyof T}`;
type StripPrefix<T, K> = K extends `++${infer F extends string & keyof T}`
  ? F
  : K;

function dexieIndexes<T>() {
  return <K extends DexieKey<T>[]>(
    arr: K & ([keyof T] extends [StripPrefix<T, K[number]>] ? K : never),
  ) => arr;
}

const baseSyncIndexes = dexieIndexes<BaseSyncSchema>()([
  "++internalId",
  "id",
  "synced",
]);

type OpenApiSchemas = components["schemas"];
type Schema<T> = Omit<T, "id"> & BaseSyncSchema;
type SyncTable<T extends BaseSyncSchema> = EntityTable<T, "internalId">;

export type Exercise = Schema<OpenApiSchemas["ExerciseSchema"]>;
export type Muscle = Schema<OpenApiSchemas["MuscleSchema"]>;
export type MuscleGroup = Schema<OpenApiSchemas["MuscleGroupSchema"]>;
export type Workout = Schema<Omit<OpenApiSchemas["WorkoutSchema"], "sets">>;
export type WorkoutSet = Schema<OpenApiSchemas["WorkoutSetSchema"]>;

export const db = new Dexie("RepSheetDatabase") as Dexie & {
  exercises: SyncTable<Exercise>;
  muscles: SyncTable<Muscle>;
  muscleGroups: SyncTable<MuscleGroup>;
  workouts: SyncTable<Workout>;
  workoutSets: SyncTable<WorkoutSet>;
};

export type DB = typeof db;

db.version(1).stores({
  exercises: [...baseSyncIndexes].join(","),
  muscles: [...baseSyncIndexes].join(","),
  muscleGroups: [...baseSyncIndexes].join(","),
  workouts: [...baseSyncIndexes].join(","),
  workoutSets: [...baseSyncIndexes].join(","),
});

export const useDB = (): DB => db;

db.workoutSets.hook("creating", () => {
  triggerBackgroundSync();
});
