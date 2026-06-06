import { useState } from "react";
import { CardBase } from "../ui/Card";
import { Button } from "../ui/Button";
import { db, type Exercise } from "../../lib/db";
import { triggerBackgroundSync } from "../../lib/backgroundSync";

interface LogSetFormProps {
  workoutInternalId: number | null;
  exercises: Exercise[];
}

export function LogSetForm({ workoutInternalId, exercises }: LogSetFormProps) {
  const [selectedExerciseInternalId, setSelectedExerciseInternalId] = useState<
    number | ""
  >("");
  const [reps, setReps] = useState(10);
  const [weight, setWeight] = useState(60);

  const selectedExercise =
    exercises.find((e) => e.internalId === selectedExerciseInternalId) ?? null;

  async function handleLogSet() {
    if (workoutInternalId == null || !selectedExercise || !selectedExercise.id)
      return;

    await triggerBackgroundSync();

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
              step={2.5}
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
  );
}
