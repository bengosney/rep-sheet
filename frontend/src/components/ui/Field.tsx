import {
  Field as HField,
  Label as HLabel,
  Description as HDescription,
  Fieldset as HFieldset,
  Legend as HLegend,
  CloseButton as HCloseButton,
} from "@headlessui/react";
import type { ComponentPropsWithoutRef } from "react";

export function Fieldset({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HFieldset>) {
  return (
    <HFieldset
      className={`ui-fieldset${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}

export function Legend({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HLegend>) {
  return (
    <HLegend
      className={`ui-legend${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}

export function Field({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HField>) {
  return (
    <HField
      className={`ui-field${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}

export function Label({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HLabel>) {
  return (
    <HLabel
      className={`ui-label${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}

export function Description({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof HDescription>) {
  return (
    <HDescription
      className={`ui-description${className ? ` ${className}` : ""}`}
      {...props}
    />
  );
}

export { HCloseButton as CloseButton };
