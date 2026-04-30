import Dexie, { type EntityTable } from "dexie";

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Workout {
  id: string;
  name: string;
  date: string;
  notes: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  order: number;
  reps: number | null;
  weight: number | null;
  durationSeconds: number | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface SyncQueueEntry {
  id?: number;
  table: string;
  recordId: string;
  action: "create" | "update" | "delete";
  payload: string;
  createdAt: string;
}

const db = new Dexie("WorkoutTracker") as Dexie & {
  exercises: EntityTable<Exercise, "id">;
  workouts: EntityTable<Workout, "id">;
  workoutSets: EntityTable<WorkoutSet, "id">;
  syncQueue: EntityTable<SyncQueueEntry, "id">;
};

db.version(1).stores({
  exercises: "id, name, muscleGroup, updatedAt",
  workouts: "id, date, updatedAt",
  workoutSets: "id, workoutId, exerciseId, updatedAt",
  syncQueue: "++id, table, recordId, createdAt",
});

export { db };
