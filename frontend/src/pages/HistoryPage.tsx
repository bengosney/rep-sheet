import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";

function calcVolume(sets: { reps: number; weight: number }[]): number {
  return sets.reduce((sum, s) => sum + s.reps * s.weight, 0);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function formatDuration(startedAt: string, completedAt: string | null): string {
  if (!completedAt) return "In progress";
  const ms = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function getMonthKey(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase();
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

  const allSets = useLiveQuery(() => db.workoutSets.filter((s) => !s.deletedAt).toArray());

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
        <div className="empty-state">No workouts yet. Start your first session!</div>
      ) : (
        Array.from(groups.entries()).map(([month, monthWorkouts]) => (
          <div key={month} className="month-group">
            <div className="month-heading">{month}</div>
            {monthWorkouts.map((w) => {
              const sets = getWorkoutSets(w.id);
              const vol = calcVolume(sets);
              const duration = formatDuration(w.startedAt, w.completedAt);
              return (
                <div
                  key={w.id}
                  className="workout-card"
                  onClick={() => navigate(`/workout/${w.id}`)}
                >
                  <div className="workout-card-header">
                    <div>
                      <div className="workout-card-name">
                        {w.name || new Date(w.startedAt).toLocaleDateString("en-US", { weekday: "long" })}
                      </div>
                      <div className="workout-card-date">
                        <svg width="12" height="13" viewBox="0 0 12 14" fill="none">
                          <rect x="1" y="2" width="10" height="11" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                          <path d="M1 5h10" stroke="currentColor" strokeWidth="1.2"/>
                          <path d="M4 1v2M8 1v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                        </svg>
                        {getCardDate(w.startedAt)}
                      </div>
                    </div>
                    <span className="workout-card-op">{getOpCode(w.startedAt)}</span>
                  </div>
                  <div className="workout-stats">
                    <div className="workout-stat">
                      <div className="workout-stat-label">VOL</div>
                      <div className="workout-stat-value">
                        {vol > 0 ? `${vol.toLocaleString()} lbs` : "—"}
                      </div>
                    </div>
                    <div className="workout-stat">
                      <div className="workout-stat-label">TIME</div>
                      <div className="workout-stat-value neutral">{duration}</div>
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
