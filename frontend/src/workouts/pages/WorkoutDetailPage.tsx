import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/schema";
import { queueChange } from "@/db/sync";
import { SetEditor } from "@/workouts/components/SetEditor";

export function WorkoutDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const workout = useLiveQuery(() => (id ? db.workouts.get(id) : undefined), [id]);

  const sets = useLiveQuery(
    () =>
      id
        ? db.workoutSets
            .where("workoutId")
            .equals(id)
            .filter((s) => !s.deletedAt)
            .sortBy("order")
        : [],
    [id],
  );

  if (!workout) return <p>Loading...</p>;

  async function updateWorkout(fields: Record<string, unknown>) {
    if (!id) return;
    const updatedAt = new Date().toISOString();
    await db.workouts.update(id, { ...fields, updatedAt });
    await queueChange("workouts", id, "update", { ...fields, updatedAt });
  }

  async function deleteWorkout() {
    if (!id) return;
    const deletedAt = new Date().toISOString();
    await db.workouts.update(id, { deletedAt, updatedAt: deletedAt });
    await queueChange("workouts", id, "delete", { deletedAt });
    navigate("/");
  }

  return (
    <div className="workout-detail">
      <input
        type="text"
        value={workout.name}
        onChange={(e) => updateWorkout({ name: e.target.value })}
        placeholder="Workout name"
        className="workout-name-input"
      />
      <input
        type="date"
        value={workout.date}
        onChange={(e) => updateWorkout({ date: e.target.value })}
      />
      <textarea
        value={workout.notes}
        onChange={(e) => updateWorkout({ notes: e.target.value })}
        placeholder="Notes..."
      />

      <h2>Sets</h2>
      {sets?.map((set) => <SetEditor key={set.id} set={set} />)}

      <button onClick={deleteWorkout} className="btn-danger">
        Delete Workout
      </button>
    </div>
  );
}
