import { Fragment } from "react";
import {
  Menu as HMenu,
  MenuButton,
  MenuItems,
  MenuItem,
} from "@headlessui/react";
import type { ReactNode } from "react";

export interface MenuItemDef {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  danger?: boolean;
}

interface MenuProps {
  trigger: ReactNode;
  items: MenuItemDef[];
}

export function Menu({ trigger, items }: MenuProps) {
  return (
    <HMenu as="div" className="ui-menu">
      <MenuButton as={Fragment}>{trigger}</MenuButton>
      <MenuItems className="ui-menu-items">
        {items.map((item) => (
          <MenuItem key={item.label}>
            <button
              className={`ui-menu-item${item.danger ? " ui-menu-item-danger" : ""}`}
              onClick={item.onClick}
            >
              {item.icon}
              {item.label}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </HMenu>
  );
}
