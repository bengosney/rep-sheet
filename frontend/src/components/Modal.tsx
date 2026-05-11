import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="exercise-selector">
      <div className="exercise-selector-header">
        <span className="exercise-selector-title">{title}</span>
        <button className="exercise-selector-close" onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </div>
  );
}
