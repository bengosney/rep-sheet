import {
  Listbox as HListbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/react";
import type { ReactNode } from "react";

interface ListboxProps<T> {
  value: T;
  onChange: (value: T) => void;
  options: T[];
  displayValue: (option: T) => string;
  placeholder?: string;
  by?: keyof T & string;
  renderOption?: (option: T) => ReactNode;
}

export function Listbox<T>({
  value,
  onChange,
  options,
  displayValue,
  placeholder = "Select…",
  by,
  renderOption,
}: ListboxProps<T>) {
  return (
    <HListbox value={value} onChange={onChange} by={by as never}>
      <div className="ui-listbox">
        <ListboxButton className="ui-listbox-btn">
          <span>{value != null ? displayValue(value) : placeholder}</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M6 8L1 3h10L6 8z" />
          </svg>
        </ListboxButton>
        <ListboxOptions className="ui-listbox-options">
          {options.map((option, i) => (
            <ListboxOption
              key={(by ? (option as never)[by] : i) as never}
              value={option}
              className="ui-listbox-option"
            >
              {renderOption ? renderOption(option) : displayValue(option)}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </HListbox>
  );
}
