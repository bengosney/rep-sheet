import Dexie, { type EntityTable } from "dexie";

export interface Exercise {
  localId: string; // local UUID (primary key)
  id: number | null; // API integer ID (authoritative)
  name: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  updatedAt: string;
}

export interface Workout {
  localId: string; // local UUID (primary key)
  id: number | null; // API integer ID after sync
  name: string; // local-only label
  startedAt: string; // ISO timestamp
  completedAt: string | null;
  syncStatus: "synced" | "pending";
  deletedAt: string | null;
}

export interface WorkoutSet {
  localId: string; // local UUID (primary key)
  id: number | null; // API integer ID after sync
  workoutId: string; // local workout UUID
  exerciseId: number; // API exercise integer ID
  reps: number;
  weight: number;
  order: number;
  syncStatus: "synced" | "pending";
  deletedAt: string | null;
}

const db = new Dexie("RepSheet") as Dexie & {
  exercises: EntityTable<Exercise, "localId">;
  workouts: EntityTable<Workout, "localId">;
  workoutSets: EntityTable<WorkoutSet, "localId">;
};

db.version(1).stores({
  exercises: "localId, id, name, updatedAt",
  workouts: "localId, id, startedAt, syncStatus",
  workoutSets: "localId, id, workoutId, exerciseId, syncStatus",
});

export { db };
