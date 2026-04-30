import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";
import { queueChange } from "@/db/sync";

export function NewWorkoutPage() {
  const navigate = useNavigate();

  async function createWorkout() {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const today = now.split("T")[0]!;

    const workout = {
      id,
      name: "",
      date: today,
      notes: "",
      completedAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    await db.workouts.add(workout);
    await queueChange("workouts", id, "create", workout);
    navigate(`/workouts/${id}`);
  }

  createWorkout();

  return <p>Creating workout...</p>;
}
