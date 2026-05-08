import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";
import { useSync } from "@/hooks/useSync";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getWeekBounds() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((day + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { monday, sunday };
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (diffDays < 7) return days[date.getDay()]!;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDuration(startedAt: string, completedAt: string | null): string {
  if (!completedAt) return "";
  const ms = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function calcVolume(sets: { reps: number; weight: number }[]): number {
  return sets.reduce((sum, s) => sum + s.reps * s.weight, 0);
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { triggerSync } = useSync();

  const { monday, sunday } = getWeekBounds();

  const allWorkouts = useLiveQuery(() =>
    db.workouts
      .filter((w) => !w.deletedAt)
      .reverse()
      .sortBy("startedAt"),
  );

  const allSets = useLiveQuery(() => db.workoutSets.filter((s) => !s.deletedAt).toArray());

  // This week's workouts
  const weekWorkouts = allWorkouts?.filter((w) => {
    const d = new Date(w.startedAt);
    return d >= monday && d <= sunday;
  }) ?? [];

  // Weekly volume
  const weekWorkoutIds = new Set(weekWorkouts.map((w) => w.id));
  const weekSets = (allSets ?? []).filter((s) => weekWorkoutIds.has(s.workoutId));
  const weekVolume = calcVolume(weekSets);

  // Weekly bar chart data (Mon–Sun)
  const chartData = DAYS.map((label, i) => {
    const dayDate = new Date(monday);
    dayDate.setDate(monday.getDate() + i);
    const dayStr = dayDate.toDateString();
    const dayWorkoutIds = new Set(
      weekWorkouts.filter((w) => new Date(w.startedAt).toDateString() === dayStr).map((w) => w.id),
    );
    const dayVol = calcVolume((allSets ?? []).filter((s) => dayWorkoutIds.has(s.workoutId)));
    const isToday = new Date().toDateString() === dayStr;
    return { label, volume: dayVol, isToday };
  });

  const maxVol = Math.max(...chartData.map((d) => d.volume), 1);

  // Recent activity (last 3)
  const recentWorkouts = (allWorkouts ?? []).slice(0, 3);

  async function startNewWorkout() {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.workouts.add({
      id,
      remoteId: null,
      name: "",
      startedAt: now,
      completedAt: null,
      syncStatus: "pending",
      deletedAt: null,
    });
    if (navigator.onLine) triggerSync();
    navigate(`/workout/${id}`);
  }

  const getWorkoutSets = (workoutId: string) =>
    (allSets ?? []).filter((s) => s.workoutId === workoutId && !s.deletedAt);

  return (
    <div className="page">
      {/* Bento summary */}
      <div className="bento-grid" style={{ marginBottom: "4px" }}>
        <div className="bento-cell">
          <div className="bento-cell-label">Sessions</div>
          <div className="bento-cell-value">{weekWorkouts.length}</div>
          <div className="bento-cell-sub">This Week</div>
        </div>
        <div className="bento-cell">
          <div className="bento-cell-label">Volume</div>
          <div className="bento-cell-value-sm" style={{ fontSize: "28px", marginBottom: "2px" }}>
            {weekVolume >= 1000 ? `${(weekVolume / 1000).toFixed(1)}K` : weekVolume.toLocaleString()}
          </div>
          <div className="bento-cell-sub">LBS Moved</div>
        </div>
      </div>

      <div style={{ height: "4px" }} />

      {/* Start session CTA */}
      <button className="cta-btn" onClick={startNewWorkout} style={{ marginBottom: "4px" }}>
        START NEW SESSION
        <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor">
          <path d="M0 0l14 9-14 9V0z"/>
        </svg>
      </button>

      <div style={{ height: "4px" }} />

      {/* Weekly output chart */}
      <div className="chart-section" style={{ marginBottom: "16px" }}>
        <div className="chart-header">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
          Weekly Output
        </div>
        <div className="chart-bars">
          {chartData.map((d, i) => {
            const heightPct = maxVol > 0 ? (d.volume / maxVol) * 100 : 0;
            return (
              <div key={i} className="chart-bar-wrap">
                {d.volume > 0 && (
                  <div className="chart-bar-label">
                    {d.volume >= 1000 ? `${Math.round(d.volume / 1000)}K` : d.volume}
                  </div>
                )}
                <div
                  className={`chart-bar ${d.isToday ? "active" : ""}`}
                  style={{ height: `${Math.max(heightPct, 4)}%` }}
                >
                  <span className="chart-bar-day">{d.label}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="chart-divider" />
      </div>

      {/* Recent activity */}
      <div className="section-heading">
        <span className="section-title">Recent Activity</span>
        <a className="section-link" href="/history">View All</a>
      </div>
      <div className="activity-list">
        {recentWorkouts.length === 0 ? (
          <div className="empty-state">No workouts yet. Start your first session!</div>
        ) : (
          recentWorkouts.map((w) => {
            const sets = getWorkoutSets(w.id);
            const vol = calcVolume(sets);
            const duration = formatDuration(w.startedAt, w.completedAt);
            const dateLabel = formatRelativeDate(w.startedAt);
            return (
              <div
                key={w.id}
                className="activity-item"
                onClick={() => navigate(`/workout/${w.id}`)}
              >
                <div className="activity-item-left">
                  <div className="activity-icon">💪</div>
                  <div>
                    <div className="activity-name">{w.name || dateLabel}</div>
                    <div className="activity-meta">
                      {dateLabel}{duration ? ` • ${duration}` : ""}
                    </div>
                  </div>
                </div>
                {vol > 0 && (
                  <div className="activity-vol">
                    <div className="activity-vol-value">{vol.toLocaleString()}</div>
                    <div className="activity-vol-unit">LBS</div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
