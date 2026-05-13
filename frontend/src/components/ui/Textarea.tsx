import { Textarea as HTextarea } from "@headlessui/react";
import type { TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  id,
  className,
  ...props
}: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="ui-field">
      {label && (
        <label className="ui-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <HTextarea
        id={inputId}
        invalid={!!error}
        className={`ui-textarea${className ? ` ${className}` : ""}`}
        {...props}
      />
      {error && <span className="ui-input-error">{error}</span>}
    </div>
  );
}
