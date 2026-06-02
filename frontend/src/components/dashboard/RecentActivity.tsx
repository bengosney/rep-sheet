import React from "react";

interface ActivityItemProps {
  title: string;
  time: string;
  value?: string;
  unit?: string;
  icon: string;
  accent?: string;
  badge?: string;
}

const ActivityItem: React.FC<ActivityItemProps> = ({
  title,
  time,
  value,
  unit,
  icon,
  accent = "text-primary-fixed",
  badge,
}) => {
  return (
    <div className="bg-surface-container-low rounded-xl p-stack-md inner-glow flex items-center justify-between active:scale-98 transition-transform cursor-pointer">
      <div className="flex items-center gap-stack-md">
        <div
          className={`w-12 h-12 rounded bg-surface-bright flex items-center justify-center inner-glow ${accent}`}
        >
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <div>
          <h3 className="font-body-lg text-body-lg text-primary font-bold leading-tight">
            {title}
          </h3>
          <div className="font-label-sm text-label-sm text-on-surface-variant mt-1">
            {time}
          </div>
        </div>
      </div>
      <div className="text-right">
        {value ? (
          <>
            <div className="font-data-mono text-data-mono text-primary">
              {value}
            </div>
            <div className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              {unit}
            </div>
          </>
        ) : badge ? (
          <span className="bg-secondary-container text-on-secondary-container px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
            {badge}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export const RecentActivity: React.FC = () => {
  return (
    <section>
      <div className="flex items-center justify-between mb-stack-md">
        <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
          Recent Activity
        </h2>
        <a
          className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-widest hover:underline"
          href="#"
        >
          View All
        </a>
      </div>
      <div className="flex flex-col gap-unit">
        <ActivityItem
          title="Heavy Legs"
          time="Yesterday • 1h 15m"
          value="12,000"
          unit="LBS"
          icon="fitness_center"
        />
        <ActivityItem
          title="Push Day / Chest"
          time="Wed • 55m"
          value="8,500"
          unit="LBS"
          icon="fitness_center"
          accent="text-on-surface"
        />
        <ActivityItem
          title="Zone 2 Cardio"
          time="Mon • 45m"
          badge="Recovery"
          icon="directions_run"
          accent="text-secondary"
        />
      </div>
    </section>
  );
};
