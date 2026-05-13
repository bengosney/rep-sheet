import {
  Combobox as HCombobox,
  ComboboxInput,
  ComboboxOptions,
  ComboboxOption,
} from "@headlessui/react";
import type { ReactNode } from "react";
import { SearchIcon } from "@/components/Icon";

interface ComboboxProps<T> {
  options: T[];
  value: T | null;
  onChange: (value: T | null) => void;
  displayValue: (option: T) => string;
  subValue?: (option: T) => string;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  by?: keyof T & string;
  empty?: ReactNode;
}

export function Combobox<T>({
  options,
  value,
  onChange,
  displayValue,
  subValue,
  query,
  onQueryChange,
  placeholder = "Search",
  by,
  empty,
}: ComboboxProps<T>) {
  return (
    <HCombobox value={value} onChange={onChange} by={by as never}>
      <div className="ui-combobox">
        <div className="ui-combobox-input-wrap">
          <SearchIcon className="ui-combobox-search-icon" />
          <ComboboxInput
            className="ui-combobox-input"
            displayValue={displayValue}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
          />
        </div>
        <ComboboxOptions className="ui-combobox-options">
          {options.length === 0 ? (
            <li className="ui-combobox-empty">
              {empty ?? (query ? "No results" : "No options")}
            </li>
          ) : (
            options.map((option, i) => (
              <ComboboxOption
                key={(by ? (option as never)[by] : i) as never}
                value={option}
                className="ui-combobox-option"
              >
                <div className="ui-combobox-option-label">
                  {displayValue(option)}
                </div>
                {subValue && (
                  <div className="ui-combobox-option-sub">
                    {subValue(option)}
                  </div>
                )}
              </ComboboxOption>
            ))
          )}
        </ComboboxOptions>
      </div>
    </HCombobox>
  );
}
