import React from "react";
import { Card } from "../ui/Card";

const numberFormatter = new Intl.NumberFormat();

interface TotalCardOpts {
  moved: number | null;
}

export const TotalCard: React.FC<TotalCardOpts> = ({ moved }) => {
  const total = numberFormatter.format(moved || 0);
  return (
    <Card loading={moved === null}>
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
