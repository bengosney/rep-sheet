import { useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { ChevronDown, Check } from "lucide-react";

interface Option {
  id: number | string;
  value: string;
}

interface ListBoxProps {
  options: Option[];
  value?: Option;
  onChange?: (option: Option) => void;
  placeholder?: string;
}

export function ListBox({
  options,
  value: valueProp,
  onChange,
  placeholder = "Select an option",
}: ListBoxProps) {
  const [internalValue, setInternalValue] = useState<Option | undefined>(
    valueProp,
  );
  const isControlled = valueProp !== undefined || onChange !== undefined;
  const value = isControlled ? valueProp : internalValue;
  const handleChange = isControlled
    ? onChange!
    : (opt: Option) => setInternalValue(opt);

  return (
    <Listbox value={value} onChange={handleChange}>
      <div className="relative">
        <ListboxButton
          className={`w-full flex items-center justify-between px-3 py-2 rounded-md border bg-base-200 cursor-pointer ${value ? "border-white/20" : "border-white/10"}`}
        >
          <span
            className={
              value ? "text-base-content font-medium" : "text-base-content/40"
            }
          >
            {value ? value.value : placeholder}
          </span>
          <ChevronDown className="size-4 shrink-0 text-base-content/40" />
        </ListboxButton>
        <ListboxOptions
          style={{ position: "absolute", top: "100%", left: 0, width: "100%" }}
          className="mt-1 rounded-md border border-white/10 bg-base-200 shadow-lg z-10 max-h-60 overflow-y-auto flex flex-col p-1 gap-0.5"
        >
          {options.map((option) => (
            <ListboxOption key={option.id} value={option}>
              {({ selected, focus }) => (
                <button
                  type="button"
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm cursor-pointer ${selected ? "text-primary" : "text-base-content"} ${focus ? "bg-white/10" : ""}`}
                >
                  {selected ? (
                    <Check className="size-4 shrink-0 text-primary" />
                  ) : (
                    <span className="size-4 shrink-0" />
                  )}
                  {option.value}
                </button>
              )}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
