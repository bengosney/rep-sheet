import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Exercise, type WorkoutSet } from "@/db/schema";
import { useSync } from "@/hooks/useSync";

function useElapsed(startedAt: string): string {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

type SetInputState = { weight: string; reps: string };

export function ActiveWorkoutPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { triggerSync } = useSync();

  const workout = useLiveQuery(() => (id ? db.workouts.get(id) : undefined), [id]);
  const sets = useLiveQuery(
    () => (id ? db.workoutSets.where("workoutId").equals(id).filter((s) => !s.deletedAt).sortBy("order") : []),
    [id],
  );
  const exercises = useLiveQuery(() => db.exercises.toArray());

  const [activeExerciseId, setActiveExerciseId] = useState<number | null>(null);
  const [inputState, setInputState] = useState<SetInputState>({ weight: "", reps: "" });
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const elapsedStr = useElapsed(workout?.startedAt ?? new Date().toISOString());

  // Group sets by exercise
  const setsByExercise = new Map<number, WorkoutSet[]>();
  for (const s of sets ?? []) {
    if (!setsByExercise.has(s.exerciseId)) setsByExercise.set(s.exerciseId, []);
    setsByExercise.get(s.exerciseId)!.push(s);
  }

  const exerciseIds = Array.from(setsByExercise.keys());

  // Default to first exercise
  useEffect(() => {
    if (exerciseIds.length > 0 && activeExerciseId === null) {
      setActiveExerciseId(exerciseIds[0]!);
    }
  }, [exerciseIds, activeExerciseId]);

  const exerciseMap = new Map<number, Exercise>((exercises ?? []).map((e) => [e.id, e]));

  const activeSets = activeExerciseId !== null ? (setsByExercise.get(activeExerciseId) ?? []) : [];
  // For progress bar: show sets logged out of an estimated total (activeSets + 1)
  const progressTotal = Math.max(activeSets.length + 1, 3);

  async function logSet() {
    if (!id || activeExerciseId === null) return;
    const weight = parseFloat(inputState.weight);
    const reps = parseInt(inputState.reps, 10);
    if (isNaN(weight) || isNaN(reps) || reps <= 0) return;

    const setId = crypto.randomUUID();
    const order = activeSets.length;
    await db.workoutSets.add({
      id: setId,
      remoteId: null,
      workoutId: id,
      exerciseId: activeExerciseId,
      reps,
      weight,
      order,
      syncStatus: "pending",
      deletedAt: null,
    });
    // Pre-fill next set with same values
    if (navigator.onLine) triggerSync();
  }

  async function deleteSet(setId: string) {
    await db.workoutSets.delete(setId);
  }

  async function finishWorkout() {
    if (!id) return;
    const now = new Date().toISOString();
    await db.workouts.update(id, { completedAt: now, syncStatus: "pending" });
    if (navigator.onLine) triggerSync();
    navigate("/history");
  }

  function selectExercise(ex: Exercise) {
    setActiveExerciseId(ex.id);
    if (!setsByExercise.has(ex.id)) {
      setInputState({ weight: "", reps: "" });
    } else {
      const exSets = setsByExercise.get(ex.id) ?? [];
      const last = exSets[exSets.length - 1];
      setInputState(last ? { weight: String(last.weight), reps: String(last.reps) } : { weight: "", reps: "" });
    }
    setShowExercisePicker(false);
  }

  const filteredExercises = (exercises ?? []).filter((e) =>
    e.name.toLowerCase().includes(exerciseSearch.toLowerCase()),
  );

  if (!workout) return null;

  const currentExercise = activeExerciseId !== null ? exerciseMap.get(activeExerciseId) : null;

  // Next exercise in list
  const currentIdx = exerciseIds.indexOf(activeExerciseId ?? -1);
  const nextExerciseId = exerciseIds[currentIdx + 1];
  const nextExercise = nextExerciseId !== undefined ? exerciseMap.get(nextExerciseId) : null;

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      {/* Header */}
      <header className="active-header">
        <div className="active-header-left">
          <button className="active-header-back" onClick={() => navigate(-1)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <div>
            <div className="active-header-label">Active Session</div>
            <div className="active-header-name">
              {workout.name || new Date(workout.startedAt).toLocaleDateString("en-US", { weekday: "long" })}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="active-header-timer">{elapsedStr}</span>
          <button
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "20px", lineHeight: 1, padding: "4px" }}
            onClick={finishWorkout}
            title="Finish workout"
          >
            ✓
          </button>
        </div>
      </header>

      <div className="active-page">
        {/* Progress overview */}
        <div className="progress-section">
          <div className="progress-label">
            <span className="progress-text">Progress</span>
            <span className="progress-done">{activeSets.length}/{progressTotal} Sets</span>
          </div>
          <div className="progress-track">
            {Array.from({ length: progressTotal }, (_, i) => (
              <div key={i} className={`progress-segment ${i < activeSets.length ? "done" : ""}`} />
            ))}
          </div>
        </div>

        {/* Current exercise block */}
        <div className="exercise-block">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div className="exercise-title" style={{ marginBottom: 0 }}>
              {currentExercise?.name ?? "No exercise selected"}
            </div>
            <button
              style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              onClick={() => setShowExercisePicker(true)}
              title="Change exercise"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
              </svg>
            </button>
          </div>

          {/* Set table */}
          <div className="set-table">
            <div className="set-table-header">
              <div className="set-table-col">SET</div>
              <div className="set-table-col">LBS</div>
              <div className="set-table-col">REPS</div>
              <div className="set-table-col" />
            </div>

            {/* Logged sets */}
            {activeSets.map((s, i) => (
              <div key={s.id} className="set-row logged">
                <div className="set-num">{i + 1}</div>
                <div className="set-cell"><span className="set-logged-value">{s.weight}</span></div>
                <div className="set-cell"><span className="set-logged-value">{s.reps}</span></div>
                <div className="set-cell">
                  <button
                    style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "4px" }}
                    onClick={() => deleteSet(s.id)}
                    title="Delete set"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14H6L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}

            {/* Active input row */}
            <div className="set-row active">
              <div className="set-num" style={{ color: "var(--accent)" }}>{activeSets.length + 1}</div>
              <div className="set-cell" style={{ padding: "0 4px" }}>
                <input
                  className="set-input"
                  type="number"
                  min="0"
                  step="2.5"
                  placeholder="—"
                  value={inputState.weight}
                  onChange={(e) => setInputState((s) => ({ ...s, weight: e.target.value }))}
                />
              </div>
              <div className="set-cell" style={{ padding: "0 4px" }}>
                <input
                  className="set-input secondary"
                  type="number"
                  min="1"
                  placeholder="—"
                  value={inputState.reps}
                  onChange={(e) => setInputState((s) => ({ ...s, reps: e.target.value }))}
                />
              </div>
              <div className="set-cell">
                <button className="set-log-btn" onClick={logSet}>LOG</button>
              </div>
            </div>
          </div>

          {/* Add set / change exercise */}
          <button className="add-set-btn" onClick={() => setShowExercisePicker(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            ADD EXERCISE
          </button>
        </div>

        {/* Up next */}
        {nextExercise && (
          <div className="up-next-section">
            <div className="up-next-label">Up Next</div>
            <div className="up-next-card">
              <div className="up-next-icon">💪</div>
              <div>
                <div className="up-next-name">{nextExercise.name}</div>
                <div className="up-next-meta">{nextExercise.primaryMuscles.join(" • ")}</div>
              </div>
            </div>
          </div>
        )}

        {/* Finish workout */}
        <button className="finish-btn" onClick={finishWorkout}>
          FINISH WORKOUT
        </button>
      </div>

      {/* Exercise picker */}
      {showExercisePicker && (
        <div className="exercise-selector">
          <div className="exercise-selector-header">
            <span className="exercise-selector-title">Select Exercise</span>
            <button className="exercise-selector-close" onClick={() => setShowExercisePicker(false)}>×</button>
          </div>
          <div style={{ padding: "12px 20px 0", background: "var(--bg)", flexShrink: 0 }}>
            <div className="search-bar">
              <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                className="search-input"
                type="text"
                placeholder="SEARCH EXERCISE"
                value={exerciseSearch}
                onChange={(e) => setExerciseSearch(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <div className="exercise-selector-list">
            {filteredExercises.length === 0 ? (
              <div className="empty-state">No exercises found</div>
            ) : (
              filteredExercises.map((ex) => (
                <div key={ex.id} className="exercise-option" onClick={() => selectExercise(ex)}>
                  <div>
                    <div className="exercise-option-name">{ex.name}</div>
                    <div className="exercise-option-muscles">{ex.primaryMuscles.join(" • ")}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
