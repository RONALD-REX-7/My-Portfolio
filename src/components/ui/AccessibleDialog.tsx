import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface AccessibleDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/** Lightweight native <dialog> primitive for future certificate preview modals. */
export function AccessibleDialog({ open, onClose, title, children }: AccessibleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 text-[var(--ink-primary)] shadow-[var(--shadow-lg)] backdrop:bg-[#0F1B33]/50"
    >
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
        <h2 id={titleId} className="text-lg font-bold tracking-[var(--tracking-tight)]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-secondary)] transition-colors duration-[var(--duration-fast)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)] focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
