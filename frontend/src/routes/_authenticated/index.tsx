import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "../../components/ui/Layout";
import { SummaryBento } from "../../components/dashboard/SummaryComponents";
import { WeeklyOutputChart } from "../../components/dashboard/WeeklyOutputChart";
import { RecentActivity } from "../../components/dashboard/RecentActivity";

function Dashboard() {
  return (
    <DashboardLayout>
      {/* Weekly Summary Bento */}
      <SummaryBento />

      {/* Start New Session CTA */}
      <section>
        <button className="w-full bg-primary-fixed text-on-primary-fixed font-headline-md text-headline-md uppercase tracking-tight py-4 px-6 rounded-xl flex items-center justify-between active:scale-95 transition-all shadow-[0_0_15px_rgba(195,244,0,0.2)] hover:shadow-[0_0_25px_rgba(195,244,0,0.4)] cursor-pointer">
          <span>Start New Session</span>
          <span
            className="material-symbols-outlined text-3xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            play_arrow
          </span>
        </button>
      </section>

      {/* Volume Chart Area */}
      <WeeklyOutputChart />

      {/* Recent Activity List */}
      <RecentActivity />
    </DashboardLayout>
  );
}

export const Route = createFileRoute("/_authenticated/")({
  component: Dashboard,
});
