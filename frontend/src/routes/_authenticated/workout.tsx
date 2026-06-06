import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { DashboardLayout } from "../../components/ui/Layout";
import { Button } from "../../components/ui/Button";
import { CardBase } from "../../components/ui/Card";
import { db, type WorkoutSet } from "../../lib/db";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const sync = async () => {
  if ("serviceWorker" in navigator) {
    const reg = await navigator.serviceWorker.ready;
    if ("sync" in reg) {
      await (
        reg as ServiceWorkerRegistration & {
          sync: { register: (tag: string) => Promise<void> };
        }
      ).sync.register("push-workouts");
    }
  }
};

const SESSION_ID_KEY = "workout_session_id";
const SESSION_START_KEY = "workout_session_start";

function Workout() {
  const [workoutInternalId, setWorkoutInternalId] = useState<number | null>(
    null,
  );
  const [selectedExerciseInternalId, setSelectedExerciseInternalId] = useState<
    number | ""
  >("");
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(60);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const storedId = sessionStorage.getItem(SESSION_ID_KEY);
    const storedStart = sessionStorage.getItem(SESSION_START_KEY);

    if (storedId && storedStart) {
      const id = parseInt(storedId);
      db.workouts.get(id).then((workout) => {
        if (workout) {
          startRef.current = parseInt(storedStart);
          setWorkoutInternalId(id);
        } else {
          createWorkout();
        }
      });
    } else {
      createWorkout();
    }

    function createWorkout() {
      const start = Date.now();
      db.workouts
        .add({
          internalId: undefined as unknown as number,
          synced: false,
          created: new Date(start).toISOString(),
          sets: [],
        })
        .then((id) => {
          const numId = id as number;
          sessionStorage.setItem(SESSION_ID_KEY, String(numId));
          sessionStorage.setItem(SESSION_START_KEY, String(start));
          startRef.current = start;
          setWorkoutInternalId(numId);
        });
    }
  }, []);

  useEffect(() => {
    const iv = setInterval(
      () => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)),
      1000,
    );
    return () => clearInterval(iv);
  }, []);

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

  const navigate = useNavigate();

  function handleFinish() {
    sessionStorage.removeItem(SESSION_ID_KEY);
    sessionStorage.removeItem(SESSION_START_KEY);
    navigate({ to: "/" });
  }

  const selectedExercise =
    exercises.find((e) => e.internalId === selectedExerciseInternalId) ?? null;

  async function handleLogSet() {
    if (workoutInternalId == null || !selectedExercise || !selectedExercise.id)
      return;

    await sync();

    await db.workoutSets.add({
      internalId: undefined as unknown as number,
      synced: false,
      workout_id: workoutInternalId,
      exercise: {
        id: selectedExercise.id,
        name: selectedExercise.name,
        primary_muscles: selectedExercise.primary_muscles,
        secondary_muscles: selectedExercise.secondary_muscles,
      },
      reps,
      weight,
    });
  }

  return (
    <DashboardLayout>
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

        <CardBase>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                Exercise
              </label>
              <select
                className="w-full bg-surface-variant rounded-lg px-4 py-3 text-body-md appearance-none cursor-pointer border border-white/5"
                value={selectedExerciseInternalId}
                onChange={(e) =>
                  setSelectedExerciseInternalId(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              >
                <option value="">Select exercise...</option>
                {exercises.map((ex) => (
                  <option key={ex.internalId} value={ex.internalId}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Reps
                </label>
                <input
                  type="number"
                  min={1}
                  value={reps}
                  disabled={!selectedExercise}
                  onChange={(e) =>
                    setReps(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="bg-surface-variant rounded-lg px-4 py-3 text-data-mono text-center w-full border border-white/5 disabled:opacity-40"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={weight}
                  disabled={!selectedExercise}
                  onChange={(e) =>
                    setWeight(Math.max(0, parseFloat(e.target.value) || 0))
                  }
                  className="bg-surface-variant rounded-lg px-4 py-3 text-data-mono text-center w-full border border-white/5 disabled:opacity-40"
                />
              </div>
            </div>

            <Button
              icon="add"
              onClick={handleLogSet}
              disabled={!selectedExercise || workoutInternalId == null}
            >
              Log Set
            </Button>
          </div>
        </CardBase>

        <Button icon="check" onClick={handleFinish}>
          Finish Workout
        </Button>

        {sets.length > 0 && (
          <section className="flex flex-col gap-2">
            <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">
              {sets.length} {sets.length === 1 ? "Set" : "Sets"} Logged
            </p>
            {[...sets].reverse().map((set, i) => (
              <div
                key={set.internalId ?? i}
                className="flex items-center justify-between bg-surface-container-high rounded-xl px-4 py-3 inner-glow border border-white/5"
              >
                <span className="text-body-md">{set.exercise.name}</span>
                <span className="text-data-mono text-primary-fixed">
                  {set.reps} × {set.weight}kg
                </span>
              </div>
            ))}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

export const Route = createFileRoute("/_authenticated/workout")({
  component: Workout,
});
