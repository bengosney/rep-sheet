import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "../../components/ui/Layout";

function Workout() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <header>
          <h2 className="text-headline-md font-bold uppercase tracking-tight">
            New Session
          </h2>
          <p className="text-on-surface-variant">
            Track your workout progress.
          </p>
        </header>

        <section className="bg-surface-container-high rounded-xl p-6 inner-glow border border-white/5">
          <p className="text-center py-12 text-on-surface-variant italic">
            Workout session tracking coming soon...
          </p>
        </section>
      </div>
    </DashboardLayout>
  );
}

export const Route = createFileRoute("/_authenticated/workout")({
  component: Workout,
});
