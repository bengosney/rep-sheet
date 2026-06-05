import React from "react";
import { SessionsCard } from "./SessionsCard";
import { TotalCard } from "./TotalCard";

export const SummaryBento: React.FC = () => {
  return (
    <section className="grid grid-cols-2 gap-unit">
      <SessionsCard count={4} />
      <TotalCard moved={23_000} />
    </section>
  );
};
