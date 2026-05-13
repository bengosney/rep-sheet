import { Switch as HSwitch, Field, Label } from "@headlessui/react";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <Field className="ui-switch-wrap">
      <HSwitch checked={checked} onChange={onChange} className="ui-switch">
        <span className="ui-switch-thumb" />
      </HSwitch>
      {label && <Label className="ui-switch-label">{label}</Label>}
    </Field>
  );
}
