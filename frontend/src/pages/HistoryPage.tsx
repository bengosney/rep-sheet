import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";
import { calcVolume, formatDuration, formatTime } from "@/utils/formatting";
import { CalendarIcon } from "@/components/Icon";
import { EmptyState } from "@/components/EmptyState";

function getMonthKey(iso: string): string {
  return new Date(iso)
    .toLocaleDateString("en-US", { month: "long", year: "numeric" })
    .toUpperCase();
}

function getCardDate(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${formatTime(iso)}`;
}

function getOpCode(iso: string): string {
  const d = new Date(iso);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `OP-${mm}.${dd}`;
}

export function HistoryPage() {
  const navigate = useNavigate();

  const workouts = useLiveQuery(() =>
    db.workouts
      .filter((w) => !w.deletedAt)
      .reverse()
      .sortBy("startedAt"),
  );

  const allSets = useLiveQuery(() =>
    db.workoutSets.filter((s) => !s.deletedAt).toArray(),
  );

  if (!workouts || !allSets) return null;

  const getWorkoutSets = (workoutId: string) =>
    allSets.filter((s) => s.workoutId === workoutId);

  // Group by month
  const groups = new Map<string, typeof workouts>();
  for (const w of workouts) {
    const key = getMonthKey(w.startedAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(w);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>History</h1>
        <p>Review past operations. Track progressive overload.</p>
      </div>

      {workouts.length === 0 ? (
        <EmptyState>No workouts yet. Start your first session!</EmptyState>
      ) : (
        Array.from(groups.entries()).map(([month, monthWorkouts]) => (
          <div key={month} className="month-group">
            <div className="month-heading">{month}</div>
            {monthWorkouts.map((w) => {
              const sets = getWorkoutSets(w.localId);
              const vol = calcVolume(sets);
              const duration = formatDuration(
                w.startedAt,
                w.completedAt,
                "In progress",
              );
              return (
                <div
                  key={w.localId}
                  className="workout-card"
                  onClick={() => navigate(`/workout/${w.localId}`)}
                >
                  <div className="workout-card-header">
                    <div>
                      <div className="workout-card-name">
                        {w.name ||
                          new Date(w.startedAt).toLocaleDateString("en-US", {
                            weekday: "long",
                          })}
                      </div>
                      <div className="workout-card-date">
                        <CalendarIcon />
                        {getCardDate(w.startedAt)}
                      </div>
                    </div>
                    <span className="workout-card-op">
                      {getOpCode(w.startedAt)}
                    </span>
                  </div>
                  <div className="workout-stats">
                    <div className="workout-stat">
                      <div className="workout-stat-label">VOL</div>
                      <div className="workout-stat-value">
                        {vol > 0 ? `${vol.toLocaleString()} kg` : "—"}
                      </div>
                    </div>
                    <div className="workout-stat">
                      <div className="workout-stat-label">TIME</div>
                      <div className="workout-stat-value neutral">
                        {duration}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}
