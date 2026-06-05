import React from "react";
import { clsx } from "clsx";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  (
    | { children: React.ReactNode; icon?: string }
    | { children?: never; icon: string }
  );

export function Button({ children, icon, className, ...props }: ButtonProps) {
  // If no children are provided, we assume it's an icon-only utility button.
  if (!children) {
    return (
      <button
        className={clsx(
          "w-10 h-10 flex items-center justify-center text-primary-fixed dark:text-primary-fixed-dim hover:bg-surface-variant transition-colors rounded active:scale-95 cursor-pointer",
          className,
        )}
        {...props}
      >
        <span className="material-symbols-outlined">{icon}</span>
      </button>
    );
  }

  // Otherwise, render the primary "hero" style button.
  return (
    <button
      className={clsx(
        "w-full bg-primary-fixed text-on-primary-fixed font-headline-md text-headline-md uppercase tracking-tight py-4 px-6 rounded-xl flex items-center justify-between active:scale-95 transition-all shadow-[0_0_15px_rgba(195,244,0,0.2)] hover:shadow-[0_0_25px_rgba(195,244,0,0.4)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {icon && (
        <span
          className="material-symbols-outlined text-3xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
      )}
    </button>
  );
}
