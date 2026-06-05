import React from "react";
import { clsx } from "clsx";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  loading?: boolean;
}

export function CardBase({
  children,
  className,
  ...props
}: Omit<CardProps, "loading">) {
  return (
    <div
      className={clsx(
        "bg-surface-container-high rounded-xl p-stack-md inner-glow relative overflow-hidden group",
        className,
      )}
      {...props}
    >
      <div className="relative z-10 flex flex-col h-full justify-between">
        {children}
      </div>
    </div>
  );
}

export function CardSkeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        "bg-surface-container-high rounded-xl p-stack-md inner-glow relative overflow-hidden animate-pulse",
        className,
      )}
      {...props}
    >
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center gap-2 mb-stack-md">
          <div className="w-6 h-6 rounded bg-surface-variant" />
          <div className="w-20 h-3 rounded bg-surface-variant" />
        </div>
        <div>
          <div className="w-16 h-10 rounded bg-surface-variant mb-1" />
          <div className="w-24 h-4 rounded bg-surface-variant" />
        </div>
      </div>
    </div>
  );
}

export function Card({
  children,
  loading = false,
  className,
  ...props
}: CardProps) {
  if (loading) {
    return <CardSkeleton className={className} {...props} />;
  }
  return (
    <CardBase className={className} {...props}>
      {children}
    </CardBase>
  );
}
