import { RadioGroup as HRadioGroup, Radio } from "@headlessui/react";
import type { ReactNode } from "react";

interface RadioOption<T> {
  value: T;
  label: ReactNode;
}

interface RadioGroupProps<T> {
  value: T;
  onChange: (value: T) => void;
  options: RadioOption<T>[];
  className?: string;
}

export function RadioGroup<T>({
  value,
  onChange,
  options,
  className,
}: RadioGroupProps<T>) {
  return (
    <HRadioGroup
      value={value}
      onChange={onChange}
      className={`ui-radio-group${className ? ` ${className}` : ""}`}
    >
      {options.map((opt, i) => (
        <Radio key={i} value={opt.value} className="ui-radio">
          {opt.label}
        </Radio>
      ))}
    </HRadioGroup>
  );
}
