import { Fragment } from "react";
import {
  Popover as HPopover,
  PopoverButton,
  PopoverPanel,
} from "@headlessui/react";
import type { ReactNode } from "react";

interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  anchor?:
    | "bottom"
    | "bottom start"
    | "bottom end"
    | "top"
    | "top start"
    | "top end";
}

export function Popover({
  trigger,
  children,
  anchor = "bottom end",
}: PopoverProps) {
  return (
    <HPopover className="ui-popover">
      <PopoverButton as={Fragment}>{trigger}</PopoverButton>
      <PopoverPanel anchor={anchor} className="ui-popover-panel">
        {children}
      </PopoverPanel>
    </HPopover>
  );
}
