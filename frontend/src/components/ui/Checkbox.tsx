import { Checkbox as HCheckbox, Field, Label } from "@headlessui/react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  indeterminate?: boolean;
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
  indeterminate,
}: CheckboxProps) {
  return (
    <Field className="ui-checkbox-wrap">
      <HCheckbox
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        indeterminate={indeterminate}
        className="ui-checkbox"
      >
        <svg className="ui-checkbox-tick" viewBox="0 0 14 14" fill="none">
          <path
            d="M3 7l3 3 5-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </HCheckbox>
      {label && <Label className="ui-checkbox-label">{label}</Label>}
    </Field>
  );
}
