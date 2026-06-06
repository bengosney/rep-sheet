import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Layout } from "../../components/ui/Layout";
import { SummaryBento } from "../../components/dashboard/SummaryComponents";
import { WeeklyOutputChart } from "../../components/dashboard/WeeklyOutputChart";
import { RecentActivity } from "../../components/dashboard/RecentActivity";
import { Button } from "../../components/ui/Button";

function Dashboard() {
  const navigate = useNavigate();

  return (
    <Layout>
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
    </Layout>
  );
}

export const Route = createFileRoute("/_authenticated/")({
  component: Dashboard,
});
