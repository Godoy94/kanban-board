import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useBoard } from '../board/board-context';
import { trapTab } from '../ui/a11y';

export function ConfirmDialog() {
  const { confirm, acceptConfirm, cancelConfirm } = useBoard();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confirm) return;
    const timer = window.setTimeout(() => document.getElementById('confirm-cancel')?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [confirm]);

  if (!confirm) return null;

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      cancelConfirm();
      return;
    }
    if (dialogRef.current) trapTab(event.nativeEvent, dialogRef.current);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onMouseDown={cancelConfirm}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full rounded-t-3xl bg-card p-5 shadow-pop sm:max-w-md sm:rounded-3xl"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <h2 id="confirm-title" className="font-display text-xl font-semibold">
          {confirm.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">{confirm.message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button id="confirm-cancel" type="button" className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium" onClick={cancelConfirm}>
            Cancelar
          </button>
          <button type="button" className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink" onClick={acceptConfirm}>
            {confirm.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
