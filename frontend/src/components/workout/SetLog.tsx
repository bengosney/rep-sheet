import type { WorkoutSet } from "../../lib/db";

interface SetLogProps {
  sets: WorkoutSet[];
}

export function SetLog({ sets }: SetLogProps) {
  if (sets.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <p className="text-label-sm uppercase tracking-wider text-on-surface-variant">
        {sets.length} {sets.length === 1 ? "Set" : "Sets"} Logged
      </p>
      {[...sets].reverse().map((set, i) => (
        <div
          key={set.internalId ?? i}
          className="flex items-center justify-between bg-surface-container-high rounded-xl px-4 py-3 inner-glow border border-white/5"
        >
          <span className="text-body-md">{set.exercise.name}</span>
          <span className="text-data-mono text-primary-fixed">
            {set.reps} × {set.weight}kg
          </span>
        </div>
      ))}
    </section>
  );
}
