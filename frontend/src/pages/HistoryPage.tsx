import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";
import { calcVolume } from "@/utils/formatting";
import { EmptyState } from "@/components/EmptyState";

export function HistoryPage() {
  const navigate = useNavigate();

  const workouts = useLiveQuery(() =>
    db.workouts.filter((w) => !w.deletedAt).toArray(),
  );

  const allSets = useLiveQuery(() =>
    db.workoutSets.filter((s) => !s.deletedAt).toArray(),
  );

  if (!workouts || !allSets) return null;

  const getWorkoutSets = (localId: string) =>
    allSets.filter((s) => s.workoutId === localId);

  return (
    <div className="page">
      <div className="page-header">
        <h1>History</h1>
      </div>

      {workouts.length === 0 ? (
        <EmptyState>No workouts yet. Start your first session!</EmptyState>
      ) : (
        workouts.map((w) => {
          const sets = getWorkoutSets(w.localId);
          const vol = calcVolume(sets);
          return (
            <div
              key={w.localId}
              className="workout-card"
              onClick={() => navigate(`/workout/${w.localId}`)}
            >
              <div className="workout-card-header">
                <div className="workout-card-name">
                  Workout #{w.id ?? "..."}
                </div>
              </div>
              <div className="workout-stats">
                <div className="workout-stat">
                  <div className="workout-stat-label">VOL</div>
                  <div className="workout-stat-value">
                    {vol > 0 ? `${vol.toLocaleString()} kg` : "—"}
                  </div>
                </div>
                <div className="workout-stat">
                  <div className="workout-stat-label">SETS</div>
                  <div className="workout-stat-value neutral">
                    {sets.length}
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
