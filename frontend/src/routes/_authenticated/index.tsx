import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DashboardLayout } from "../../components/ui/Layout";
import { SummaryBento } from "../../components/dashboard/SummaryComponents";
import { WeeklyOutputChart } from "../../components/dashboard/WeeklyOutputChart";
import { RecentActivity } from "../../components/dashboard/RecentActivity";
import { Button } from "../../components/ui/Button";

function Dashboard() {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      {/* Weekly Summary Bento */}
      <SummaryBento />

      {/* Start New Session CTA */}
      <section>
        <Button icon="play_arrow" onClick={() => navigate({ to: "/workout" })}>
          Start New Session
        </Button>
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
