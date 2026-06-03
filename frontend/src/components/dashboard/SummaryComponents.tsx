import React from "react";
import { Card } from "../ui/Card";

const numberFormatter = new Intl.NumberFormat();

interface SessionsCardOpts {
  count: number;
  days?: number;
}

export const SessionsCard: React.FC<SessionsCardOpts> = ({
  count,
  days = 7,
}) => {
  return (
    <Card>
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

interface TotalCardOpts {
  moved: number;
}

export const TotalCard: React.FC<TotalCardOpts> = ({ moved }) => {
  const total = numberFormatter.format(moved);
  return (
    <Card>
      <div className="flex items-center gap-2 mb-stack-md">
        <span className="material-symbols-outlined text-primary-fixed text-lg">
          monitoring
        </span>
        <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
          Volume
        </h2>
      </div>
      <div>
        <div className="font-data-mono text-data-mono text-primary m-0 leading-none">
          {total}
        </div>
        <div className="font-body-md text-body-md text-on-surface-variant mt-1">
          KG Moved
        </div>
      </div>
    </Card>
  );
};

export const SummaryBento: React.FC = () => {
  return (
    <section className="grid grid-cols-2 gap-unit">
      <SessionsCard count={4} />
      <TotalCard moved={23_000} />
    </section>
  );
};
