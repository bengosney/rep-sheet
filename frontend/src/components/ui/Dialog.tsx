import {
  Dialog as HDialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import type { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Dialog({ open, onClose, title, children }: DialogProps) {
  return (
    <HDialog open={open} onClose={onClose}>
      <DialogBackdrop className="ui-dialog-backdrop" />
      <DialogPanel className="ui-dialog-panel">
        {title != null && (
          <div className="ui-dialog-header">
            <DialogTitle className="ui-dialog-title">{title}</DialogTitle>
            <button
              className="ui-btn ui-btn-ghost ui-btn-sm"
              onClick={onClose}
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        )}
        <div className="ui-dialog-body">{children}</div>
      </DialogPanel>
    </HDialog>
  );
}
