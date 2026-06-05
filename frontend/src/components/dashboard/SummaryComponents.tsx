import React from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../lib/db";
import { SessionsCard } from "./SessionsCard";
import { TotalCard } from "./TotalCard";

type OrNull<T> = T | null;

export const SummaryBento: React.FC = () => {
  const days = 7;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const sessionsCount: OrNull<number> =
    useLiveQuery(async () => {
      const workouts = await db.workouts
        .filter((w) => new Date(w.created) >= cutoff)
        .toArray();
      return workouts.length;
    }) ?? null;

  const totalVolume: OrNull<number> =
    useLiveQuery(async () => {
      const recentWorkouts = await db.workouts
        .filter((w) => new Date(w.created) >= cutoff)
        .toArray();
      const workoutIds = new Set(recentWorkouts.map((w) => w.internalId));
      const sets = await db.workoutSets
        .filter((s) => workoutIds.has(s.workout_id))
        .toArray();
      return sets.reduce((acc, set) => acc + set.reps * set.weight, 0);
    }) ?? null;

  return (
    <section className="grid grid-cols-2 gap-unit">
      <SessionsCard count={sessionsCount} days={days} />
      <TotalCard moved={totalVolume} />
    </section>
  );
};
