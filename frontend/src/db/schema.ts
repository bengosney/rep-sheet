import Dexie, { type EntityTable } from "dexie";

export interface Exercise {
  id: number;           // API integer ID (authoritative)
  name: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  updatedAt: string;
}

export interface Workout {
  id: string;           // local UUID
  remoteId: number | null;  // API integer ID after sync
  name: string;         // local-only label
  startedAt: string;    // ISO timestamp
  completedAt: string | null;
  syncStatus: "synced" | "pending";
  deletedAt: string | null;
}

export interface WorkoutSet {
  id: string;           // local UUID
  remoteId: number | null;  // API integer ID after sync
  workoutId: string;    // local workout UUID
  exerciseId: number;   // API exercise integer ID
  reps: number;
  weight: number;
  order: number;
  syncStatus: "synced" | "pending";
  deletedAt: string | null;
}

const db = new Dexie("RepSheet") as Dexie & {
  exercises: EntityTable<Exercise, "id">;
  workouts: EntityTable<Workout, "id">;
  workoutSets: EntityTable<WorkoutSet, "id">;
};

db.version(1).stores({
  exercises: "id, name, updatedAt",
  workouts: "id, remoteId, startedAt, syncStatus",
  workoutSets: "id, remoteId, workoutId, exerciseId, syncStatus",
});

export { db };
