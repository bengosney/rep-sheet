import React from "react";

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
