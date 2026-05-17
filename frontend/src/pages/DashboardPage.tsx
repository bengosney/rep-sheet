import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "@/db/schema";
import { useSync } from "@/hooks/useSync";
import { calcVolume, formatVolume } from "@/utils/formatting";
import { PlayIcon } from "@/components/Icon";
import { EmptyState } from "@/components/EmptyState";

export function DashboardPage() {
  const navigate = useNavigate();
  const { triggerSync } = useSync();

  const allWorkouts = useLiveQuery(() =>
    db.workouts.filter((w) => !w.deletedAt).toArray(),
  );

  const allSets = useLiveQuery(() =>
    db.workoutSets.filter((s) => !s.deletedAt).toArray(),
  );

  const totalVolume = calcVolume(allSets ?? []);

  async function startNewWorkout() {
    const localId = crypto.randomUUID();
    await db.workouts.add({
      localId,
      id: null,
      sets: [],
      syncStatus: "pending",
      deletedAt: null,
    });
    if (navigator.onLine) triggerSync();
    navigate(`/workout/${localId}`);
  }

  const getWorkoutSets = (localId: string) =>
    (allSets ?? []).filter((s) => s.workoutId === localId && !s.deletedAt);

  return (
    <div className="page">
      <div className="bento-grid" style={{ marginBottom: "4px" }}>
        <div className="bento-cell">
          <div className="bento-cell-label">Sessions</div>
          <div className="bento-cell-value">{allWorkouts?.length ?? 0}</div>
          <div className="bento-cell-sub">Total</div>
        </div>
        <div className="bento-cell">
          <div className="bento-cell-label">Volume</div>
          <div
            className="bento-cell-value-sm"
            style={{ fontSize: "28px", marginBottom: "2px" }}
          >
            {formatVolume(totalVolume)}
          </div>
          <div className="bento-cell-sub">KG Moved</div>
        </div>
      </div>

      <div style={{ height: "4px" }} />

      <button
        className="cta-btn"
        onClick={startNewWorkout}
        style={{ marginBottom: "4px" }}
      >
        START NEW SESSION
        <PlayIcon />
      </button>

      <div style={{ height: "4px" }} />

      <div className="section-heading">
        <span className="section-title">Recent Activity</span>
        <a className="section-link" href="/history">
          View All
        </a>
      </div>
      <div className="activity-list">
        {(allWorkouts ?? []).length === 0 ? (
          <EmptyState>No workouts yet. Start your first session!</EmptyState>
        ) : (
          (allWorkouts ?? []).slice(0, 3).map((w) => {
            const sets = getWorkoutSets(w.localId);
            const vol = calcVolume(sets);
            return (
              <div
                key={w.localId}
                className="activity-item"
                onClick={() => navigate(`/workout/${w.localId}`)}
              >
                <div className="activity-item-left">
                  <div className="activity-icon">💪</div>
                  <div>
                    <div className="activity-name">
                      Workout #{w.id ?? "..."}
                    </div>
                  </div>
                </div>
                {vol > 0 && (
                  <div className="activity-vol">
                    <div className="activity-vol-value">
                      {vol.toLocaleString()}
                    </div>
                    <div className="activity-vol-unit">KG</div>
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
