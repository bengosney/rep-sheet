import React from "react";
import { clsx } from "clsx";
import { Check } from "lucide-react";

type CheckboxProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label: string;
};

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const inputId = id ?? `checkbox-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <label
      htmlFor={inputId}
      className={clsx(
        "inline-flex items-center gap-3 cursor-pointer group",
        props.disabled && "cursor-not-allowed opacity-40",
        className,
      )}
    >
      <div className="relative w-5 h-5 shrink-0">
        <input
          type="checkbox"
          id={inputId}
          className="peer sr-only"
          {...props}
        />
        <div
          className={clsx(
            "w-5 h-5 rounded border border-white/10 bg-surface-variant transition-all",
            "peer-checked:bg-primary-fixed peer-checked:border-primary-fixed",
            "group-hover:border-white/20",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-fixed",
          )}
        />
        <Check
          className={clsx(
            "absolute inset-0 m-auto size-3 text-on-primary-fixed",
            "opacity-0 peer-checked:opacity-100 transition-opacity",
            "pointer-events-none",
          )}
          strokeWidth={3}
        />
      </div>
      <span className="font-body-md text-body-md text-on-surface-variant select-none">
        {label}
      </span>
    </label>
  );
}
