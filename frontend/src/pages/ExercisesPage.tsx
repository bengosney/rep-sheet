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
    for (const m of ex.primaryMuscles) {
      allMuscles.add(m.toUpperCase());
    }
  }
  const filters = ["ALL", ...Array.from(allMuscles).sort()];

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      activeFilter === "ALL" ||
      ex.primaryMuscles.some((m) => m.toUpperCase() === activeFilter) ||
      ex.secondaryMuscles.some((m) => m.toUpperCase() === activeFilter);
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
          <div key={ex.id} className="exercise-card">
            <div className="exercise-thumbnail">
              {getMuscleEmoji(ex.primaryMuscles)}
            </div>
            <div className="exercise-info">
              <div className="exercise-name">{ex.name}</div>
              <div className="exercise-muscles">
                {ex.primaryMuscles.join(" • ")}
              </div>
              {ex.secondaryMuscles.length > 0 && (
                <div className="exercise-tag">
                  +{ex.secondaryMuscles.length} secondary
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
