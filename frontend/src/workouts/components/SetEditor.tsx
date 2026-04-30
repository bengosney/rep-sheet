import { useLiveQuery } from "dexie-react-hooks";
import { db, type WorkoutSet } from "@/db/schema";
import { queueChange } from "@/db/sync";

interface SetEditorProps {
  set: WorkoutSet;
}

export function SetEditor({ set }: SetEditorProps) {
  const exercises = useLiveQuery(() =>
    db.exercises.filter((e) => !e.deletedAt).toArray(),
  );

  async function updateSet(fields: Record<string, unknown>) {
    const updatedAt = new Date().toISOString();
    await db.workoutSets.update(set.id, { ...fields, updatedAt });
    await queueChange("workoutSets", set.id, "update", { ...fields, updatedAt });
  }

  async function deleteSet() {
    const deletedAt = new Date().toISOString();
    await db.workoutSets.update(set.id, { deletedAt, updatedAt: deletedAt });
    await queueChange("workoutSets", set.id, "delete", { deletedAt });
  }

  return (
    <div className="set-editor">
      <select
        value={set.exerciseId}
        onChange={(e) => updateSet({ exerciseId: e.target.value })}
      >
        <option value="">Select exercise</option>
        {exercises?.map((ex) => (
          <option key={ex.id} value={ex.id}>
            {ex.name}
          </option>
        ))}
      </select>
      <input
        type="number"
        placeholder="Reps"
        value={set.reps ?? ""}
        onChange={(e) => updateSet({ reps: e.target.value ? Number(e.target.value) : null })}
      />
      <input
        type="number"
        placeholder="Weight (kg)"
        value={set.weight ?? ""}
        step="0.5"
        onChange={(e) =>
          updateSet({ weight: e.target.value ? Number(e.target.value) : null })
        }
      />
      <input
        type="number"
        placeholder="Duration (s)"
        value={set.durationSeconds ?? ""}
        onChange={(e) =>
          updateSet({
            durationSeconds: e.target.value ? Number(e.target.value) : null,
          })
        }
      />
      <button onClick={deleteSet} className="btn-small btn-danger">
        Remove
      </button>
    </div>
  );
}
