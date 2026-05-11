export function calcVolume(sets: { reps: number; weight: number }[]): number {
  return sets.reduce((sum, s) => sum + s.reps * s.weight, 0);
}

export function formatDuration(
  startedAt: string,
  completedAt: string | null,
  fallback = "",
): string {
  if (!completedAt) return fallback;
  const ms = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  if (diffDays < 7) return days[date.getDay()]!;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatVolume(vol: number): string {
  return vol >= 1000 ? `${(vol / 1000).toFixed(1)}K` : vol.toLocaleString();
}
