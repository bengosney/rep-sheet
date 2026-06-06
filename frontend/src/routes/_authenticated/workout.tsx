import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { Layout } from "../../components/ui/Layout";
import { Button } from "../../components/ui/Button";
import { db, type WorkoutSet } from "../../lib/db";
import { useWorkoutSession } from "../../hooks/useWorkoutSession";
import { LogSetForm } from "../../components/workout/LogSetForm";
import { SetLog } from "../../components/workout/SetLog";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function Workout() {
  const { workoutInternalId, elapsed, finish } = useWorkoutSession();
  const navigate = useNavigate();

  const exercises =
    useLiveQuery(() => db.exercises.filter((e) => e.id != null).toArray()) ??
    [];

  const sets =
    useLiveQuery(
      () =>
        workoutInternalId != null
          ? db.workoutSets
              .filter((s) => s.workout_id === workoutInternalId)
              .toArray()
          : Promise.resolve([] as WorkoutSet[]),
      [workoutInternalId],
    ) ?? [];

  function handleFinish() {
    finish();
    navigate({ to: "/" });
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <header className="flex items-start justify-between">
          <div>
            <h2 className="text-headline-md font-bold uppercase tracking-tight">
              New Session
            </h2>
            <p className="text-on-surface-variant">
              Track your workout progress.
            </p>
          </div>
          <span className="text-data-mono text-primary-fixed tabular-nums pt-1">
            {formatTime(elapsed)}
          </span>
        </header>

        <LogSetForm
          workoutInternalId={workoutInternalId}
          exercises={exercises}
        />

        <Button icon="check" onClick={handleFinish}>
          Finish Workout
        </Button>

        <SetLog sets={sets} />
      </div>
    </Layout>
  );
}

export const Route = createFileRoute("/_authenticated/workout")({
  component: Workout,
});
