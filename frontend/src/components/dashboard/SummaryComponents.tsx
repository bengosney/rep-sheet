import React from "react";

const numberFormatter = new Intl.NumberFormat();

interface SummaryCardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<SummaryCardProps> = ({
  children,
  className = "",
}) => (
  <div
    className={`bg-surface-container-high rounded-xl p-stack-md inner-glow relative overflow-hidden group ${className}`}
  >
    <div className="relative z-10 flex flex-col h-full justify-between">
      {children}
    </div>
  </div>
);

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

export const WeeklyOutputChart: React.FC = () => {
  const days = [
    { label: "M", height: "40%", value: "" },
    { label: "W", height: "80%", value: "6K" },
    { label: "T", height: "20%", value: "" },
    { label: "F", height: "100%", value: "12K", active: true },
    { label: "S", height: "60%", value: "" },
  ];

  return (
    <section className="bg-surface-container brushed-metal rounded-xl p-stack-md inner-glow relative">
      <span className="absolute top-2 right-2 font-label-sm text-label-sm text-on-surface-variant opacity-50">
        CHRT-V1
      </span>
      <div className="flex items-center gap-2 mb-stack-lg">
        <span className="material-symbols-outlined text-on-surface-variant text-lg">
          bar_chart
        </span>
        <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
          Weekly Output
        </h2>
      </div>
      {/* Pseudo Chart Blocks */}
      <div className="flex items-end gap-2 h-32 w-full mt-4">
        {days.map((day, idx) => (
          <div
            key={idx}
            className={`w-1/5 inner-glow rounded-t-sm flex items-end justify-center pb-2 relative transition-all ${
              day.active
                ? "bg-primary-fixed inner-glow-accent shadow-[0_0_10px_rgba(195,244,0,0.3)]"
                : "bg-surface-variant"
            }`}
            style={{ height: day.height }}
          >
            {day.value && (
              <div
                className={`absolute bottom-full mb-1 w-full text-center font-data-mono text-[10px] ${
                  day.active
                    ? "text-primary-fixed font-bold"
                    : "text-primary-fixed"
                }`}
              >
                {day.value}
              </div>
            )}
            <span
              className={`font-label-sm text-label-sm ${
                day.active
                  ? "text-on-primary-fixed font-bold"
                  : "text-on-surface-variant opacity-50"
              }`}
            >
              {day.label}
            </span>
          </div>
        ))}
      </div>
      <div className="w-full h-px bg-white/10 mt-1"></div>
    </section>
  );
};
