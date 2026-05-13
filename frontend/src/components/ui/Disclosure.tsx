import {
  Disclosure as HDisclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import type { ReactNode } from "react";

interface DisclosureProps {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function Disclosure({
  title,
  children,
  defaultOpen = false,
}: DisclosureProps) {
  return (
    <HDisclosure defaultOpen={defaultOpen}>
      <DisclosureButton className="ui-disclosure-btn">
        <span>{title}</span>
        <svg
          className="ui-disclosure-chevron"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M6 8L1 3h10L6 8z" />
        </svg>
      </DisclosureButton>
      <DisclosurePanel className="ui-disclosure-panel">
        {children}
      </DisclosurePanel>
    </HDisclosure>
  );
}
