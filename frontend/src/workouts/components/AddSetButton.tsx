import { db } from "@/db/schema";
import { queueChange } from "@/db/sync";

interface AddSetButtonProps {
  workoutId: string;
  currentSetCount: number;
}

export function AddSetButton({ workoutId, currentSetCount }: AddSetButtonProps) {
  async function addSet() {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const set = {
      id,
      workoutId,
      exerciseId: "",
      order: currentSetCount,
      reps: null,
      weight: null,
      durationSeconds: null,
      notes: "",
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await db.workoutSets.add(set);
    await queueChange("workoutSets", id, "create", set);
  }

  return (
    <button onClick={addSet} className="btn-secondary">
      Add Set
    </button>
  );
}
