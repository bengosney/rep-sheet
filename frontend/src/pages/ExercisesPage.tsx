import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/schema";
import { SearchBar } from "@/components/SearchBar";
import { EmptyState } from "@/components/EmptyState";

const MUSCLE_EMOJI: Record<string, string> = {
  chest: "💪",
  back: "🏋️",
  legs: "🦵",
  arms: "💪",
  shoulders: "🤸",
  core: "🎯",
  glutes: "🏃",
  hamstrings: "🦵",
  quadriceps: "🦵",
  calves: "🦵",
};

function getMuscleEmoji(muscles: string[]): string {
  for (const m of muscles) {
    const key = m.toLowerCase();
    for (const [k, v] of Object.entries(MUSCLE_EMOJI)) {
      if (key.includes(k)) return v;
    }
  }
  return "💪";
}

export function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const exercises = useLiveQuery(() => db.exercises.orderBy("name").toArray());

  if (!exercises) return null;

  // Derive filter chips from unique muscle group names
  const allMuscles = new Set<string>();
  for (const ex of exercises) {
    for (const m of ex.primary_muscles) {
      allMuscles.add(m.name.toUpperCase());
    }
  }
  const filters = ["ALL", ...Array.from(allMuscles).sort()];

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      activeFilter === "ALL" ||
      ex.primary_muscles.some((m) => m.name.toUpperCase() === activeFilter) ||
      ex.secondary_muscles.some((m) => m.name.toUpperCase() === activeFilter);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h1>Exercises</h1>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="SEARCH EXERCISE"
        style={{ marginBottom: "12px" }}
      />

      {/* Filter chips */}
      <div className="filter-chips">
        {filters.map((f) => (
          <button
            key={f}
            className={`filter-chip ${activeFilter === f ? "active" : ""}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Exercise list */}
      {exercises.length === 0 ? (
        <EmptyState>
          No exercises loaded yet. Connect to the server to sync.
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState>No exercises match your search.</EmptyState>
      ) : (
        filtered.map((ex) => (
          <div key={ex.localId} className="exercise-card">
            <div className="exercise-thumbnail">
              {getMuscleEmoji(ex.primary_muscles.map((m) => m.name))}
            </div>
            <div className="exercise-info">
              <div className="exercise-name">{ex.name}</div>
              <div className="exercise-muscles">
                {ex.primary_muscles.map((m) => m.name).join(" • ")}
              </div>
              {ex.secondary_muscles.length > 0 && (
                <div className="exercise-tag">
                  +{ex.secondary_muscles.length} secondary
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
