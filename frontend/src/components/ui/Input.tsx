import { Input as HInput } from "@headlessui/react";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, id, className, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="ui-field">
      {label && (
        <label className="ui-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <HInput
        id={inputId}
        invalid={!!error}
        className={`ui-input${className ? ` ${className}` : ""}`}
        {...props}
      />
      {error && <span className="ui-input-error">{error}</span>}
    </div>
  );
}
