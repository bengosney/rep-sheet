import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/schema";
import { Link } from "react-router-dom";
import { useSync } from "@/hooks/useSync";

export function WorkoutListPage() {
  const { online, syncing } = useSync();

  const workouts = useLiveQuery(() =>
    db.workouts
      .where("deletedAt")
      .equals("")
      .or("deletedAt")
      .equals(null as unknown as string)
      .reverse()
      .sortBy("date"),
  );

  return (
    <div className="workout-list">
      <header>
        <h1>Workouts</h1>
        <span className={`status ${online ? "online" : "offline"}`}>
          {syncing ? "Syncing..." : online ? "Online" : "Offline"}
        </span>
      </header>
      <Link to="/workouts/new" className="btn-primary">
        New Workout
      </Link>
      {workouts === undefined ? (
        <p>Loading...</p>
      ) : workouts.length === 0 ? (
        <p>No workouts yet. Start your first one!</p>
      ) : (
        <ul>
          {workouts.map((workout) => (
            <li key={workout.id}>
              <Link to={`/workouts/${workout.id}`}>
                <strong>{workout.name || "Untitled Workout"}</strong>
                <time>{new Date(workout.date).toLocaleDateString()}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
