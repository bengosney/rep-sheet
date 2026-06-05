import React from "react";
import { Card } from "../ui/Card";

interface SessionsCardOpts {
  count: number | null;
  days?: number;
}

export const SessionsCard: React.FC<SessionsCardOpts> = ({
  count,
  days = 7,
}) => {
  return (
    <Card loading={count === null}>
      <div className="flex items-center gap-2 mb-stack-md">
        <span className="material-symbols-outlined text-primary-fixed text-lg">
          fitness_center
        </span>
        <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
          Sessions
        </h2>
      </div>
      <div>
        <div className="font-display-lg text-display-lg text-primary m-0 leading-none">
          {count}
        </div>
        <div className="font-body-md text-body-md text-on-surface-variant mt-1">
          Last {days} days
        </div>
      </div>
    </Card>
  );
};
