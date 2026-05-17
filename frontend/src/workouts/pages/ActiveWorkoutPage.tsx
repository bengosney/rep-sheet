import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import {
  db,
  type Exercise,
  type WorkoutSet,
  type ApiWorkoutSet,
} from "@/db/schema";
import { useSync } from "@/hooks/useSync";
import {
  BackArrowIcon,
  DotsIcon,
  TrashIcon,
  PlusIcon,
} from "@/components/Icon";
import { SearchBar } from "@/components/SearchBar";
import { Modal } from "@/components/Modal";
import { EmptyState } from "@/components/EmptyState";

type SetInputState = { weight: string; reps: string };

export function ActiveWorkoutPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { triggerSync } = useSync();

  const workout = useLiveQuery(
    () => (id ? db.workouts.get(id) : undefined),
    [id],
  );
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
  const exercises = useLiveQuery(() => db.exercises.toArray());

  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(
    null,
  );
  const [inputState, setInputState] = useState<SetInputState>({
    weight: "",
    reps: "",
  });
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");

  // Group sets by exercise
  const setsByExercise = new Map<number, WorkoutSet[]>();
  for (const s of sets ?? []) {
    if (!setsByExercise.has(s.exerciseId)) setsByExercise.set(s.exerciseId, []);
    setsByExercise.get(s.exerciseId)!.push(s);
  }

  const exerciseIds = Array.from(setsByExercise.keys());
  const activeExerciseId =
    selectedExerciseId !== null ? selectedExerciseId : (exerciseIds[0] ?? null);

  const exerciseMap = new Map<number, Exercise>(
    (exercises ?? []).flatMap((e) => (e.id !== null ? [[e.id, e]] : [])),
  );

  const activeSets =
    activeExerciseId !== null
      ? (setsByExercise.get(activeExerciseId) ?? [])
      : [];
  const progressTotal = Math.max(activeSets.length + 1, 3);

  async function logSet() {
    if (!id || activeExerciseId === null) return;
    const weight = parseFloat(inputState.weight);
    const reps = parseInt(inputState.reps, 10);
    if (isNaN(weight) || isNaN(reps) || reps <= 0) return;

    const exercise = exerciseMap.get(activeExerciseId);
    await db.workoutSets.add({
      localId: crypto.randomUUID(),
      id: null,
      workoutId: id,
      exerciseId: activeExerciseId,
      exercise: exercise! as unknown as ApiWorkoutSet["exercise"],
      reps,
      weight,
      order: activeSets.length,
      syncStatus: "pending",
      deletedAt: null,
    });
    if (navigator.onLine) triggerSync();
  }

  async function deleteSet(localId: string) {
    await db.workoutSets.delete(localId);
  }

  async function finishWorkout() {
    if (!id) return;
    await db.workouts.update(id, { syncStatus: "pending" });
    if (navigator.onLine) triggerSync();
    navigate("/history");
  }

  function selectExercise(ex: Exercise) {
    setSelectedExerciseId(ex.id);
    const exSets = ex.id !== null ? (setsByExercise.get(ex.id) ?? []) : [];
    const last = exSets[exSets.length - 1];
    setInputState(
      last
        ? { weight: String(last.weight), reps: String(last.reps) }
        : { weight: "", reps: "" },
    );
    setShowExercisePicker(false);
  }

  const filteredExercises = (exercises ?? []).filter((e) =>
    e.name.toLowerCase().includes(exerciseSearch.toLowerCase()),
  );

  if (!workout) return null;

  const currentExercise =
    activeExerciseId !== null ? exerciseMap.get(activeExerciseId) : null;
  const currentIdx = exerciseIds.indexOf(activeExerciseId ?? -1);
  const nextExercise =
    exerciseIds[currentIdx + 1] !== undefined
      ? exerciseMap.get(exerciseIds[currentIdx + 1]!)
      : null;

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <header className="active-header">
        <div className="active-header-left">
          <button className="active-header-back" onClick={() => navigate(-1)}>
            <BackArrowIcon />
          </button>
          <div>
            <div className="active-header-label">Active Session</div>
            <div className="active-header-name">
              Workout #{workout.id ?? "..."}
            </div>
          </div>
        </div>
        <button
          style={{
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            fontSize: "20px",
            lineHeight: 1,
            padding: "4px",
          }}
          onClick={finishWorkout}
          title="Finish workout"
        >
          ✓
        </button>
      </header>

      <div className="active-page">
        <div className="progress-section">
          <div className="progress-label">
            <span className="progress-text">Progress</span>
            <span className="progress-done">
              {activeSets.length}/{progressTotal} Sets
            </span>
          </div>
          <div className="progress-track">
            {Array.from({ length: progressTotal }, (_, i) => (
              <div
                key={i}
                className={`progress-segment ${i < activeSets.length ? "done" : ""}`}
              />
            ))}
          </div>
        </div>

        <div className="exercise-block">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <div className="exercise-title" style={{ marginBottom: 0 }}>
              {currentExercise?.name ?? "No exercise selected"}
            </div>
            <button
              style={{
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
              }}
              onClick={() => setShowExercisePicker(true)}
              title="Change exercise"
            >
              <DotsIcon />
            </button>
          </div>

          <div className="set-table">
            <div className="set-table-header">
              <div className="set-table-col">SET</div>
              <div className="set-table-col">KG</div>
              <div className="set-table-col">REPS</div>
              <div className="set-table-col" />
            </div>

            {activeSets.map((s, i) => (
              <div key={s.localId} className="set-row logged">
                <div className="set-num">{i + 1}</div>
                <div className="set-cell">
                  <span className="set-logged-value">{s.weight}</span>
                </div>
                <div className="set-cell">
                  <span className="set-logged-value">{s.reps}</span>
                </div>
                <div className="set-cell">
                  <button
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--text-muted)",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                    onClick={() => deleteSet(s.localId)}
                    title="Delete set"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}

            <div className="set-row active">
              <div className="set-num" style={{ color: "var(--accent)" }}>
                {activeSets.length + 1}
              </div>
              <div className="set-cell" style={{ padding: "0 4px" }}>
                <input
                  className="set-input"
                  type="number"
                  min="0"
                  step="2.5"
                  placeholder="—"
                  value={inputState.weight}
                  onChange={(e) =>
                    setInputState((s) => ({ ...s, weight: e.target.value }))
                  }
                />
              </div>
              <div className="set-cell" style={{ padding: "0 4px" }}>
                <input
                  className="set-input secondary"
                  type="number"
                  min="1"
                  placeholder="—"
                  value={inputState.reps}
                  onChange={(e) =>
                    setInputState((s) => ({ ...s, reps: e.target.value }))
                  }
                />
              </div>
              <div className="set-cell">
                <button className="set-log-btn" onClick={logSet}>
                  LOG
                </button>
              </div>
            </div>
          </div>

          <button
            className="add-set-btn"
            onClick={() => setShowExercisePicker(true)}
          >
            <PlusIcon />
            ADD EXERCISE
          </button>
        </div>

        {nextExercise && (
          <div className="up-next-section">
            <div className="up-next-label">Up Next</div>
            <div className="up-next-card">
              <div className="up-next-icon">💪</div>
              <div>
                <div className="up-next-name">{nextExercise.name}</div>
                <div className="up-next-meta">
                  {nextExercise.primary_muscles.map((m) => m.name).join(" • ")}
                </div>
              </div>
            </div>
          </div>
        )}

        <button className="finish-btn" onClick={finishWorkout}>
          FINISH WORKOUT
        </button>
      </div>

      {showExercisePicker && (
        <Modal
          title="Select Exercise"
          onClose={() => setShowExercisePicker(false)}
        >
          <div
            style={{
              padding: "12px 20px 0",
              background: "var(--bg)",
              flexShrink: 0,
            }}
          >
            <SearchBar
              value={exerciseSearch}
              onChange={setExerciseSearch}
              placeholder="SEARCH EXERCISE"
              autoFocus
            />
          </div>
          <div className="exercise-selector-list">
            {filteredExercises.length === 0 ? (
              <EmptyState>No exercises found</EmptyState>
            ) : (
              filteredExercises.map((ex) => (
                <div
                  key={ex.localId}
                  className="exercise-option"
                  onClick={() => selectExercise(ex)}
                >
                  <div>
                    <div className="exercise-option-name">{ex.name}</div>
                    <div className="exercise-option-muscles">
                      {ex.primary_muscles.map((m) => m.name).join(" • ")}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
