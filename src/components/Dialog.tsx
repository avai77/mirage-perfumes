/**
 * Pop-up panel built on the browser's own <dialog>: it keeps keyboard focus
 * inside, closes with Esc, and returns focus to the button that opened it.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { CloseIcon } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 'side' slides in from the right, 'top' drops from the top. */
  kind?: 'side' | 'top';
  children: ReactNode;
}

export function Dialog({ open, onClose, title, kind = 'side', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${kind}`}
      aria-label={title}
      onClose={onClose}
      // A click on the dark area outside the panel lands on <dialog> itself.
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog__panel">
        <div className="dialog__head">
          <h2 className="dialog__title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть"><CloseIcon /></button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}
