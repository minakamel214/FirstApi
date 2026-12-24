import { useEffect, useRef, type KeyboardEvent } from 'react';
import { trapFocus } from '../lib/focus';
import type { TaskItem } from '../lib/types';

export function ConfirmDialog({
  task,
  busy,
  onCancel,
  onConfirm,
}: {
  task: TaskItem | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const open = task !== null;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    return () => prev?.focus?.();
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && !busy) {
      onCancel();
      return;
    }
    trapFocus(e, dialogRef.current);
  };

  if (!task) return null;

  return (
    <>
      <div className="sheet-backdrop" data-open="true" onClick={onCancel} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        onKeyDown={onKeyDown}
      >
        <div className="dialog__body">
          <h2 id="confirm-title" className="dialog__title">حذف المهمة؟</h2>
          <p id="confirm-text" className="dialog__text">
            سيُحذف «{task.title}» نهائيًا ولا يمكن التراجع عن ذلك.
          </p>
        </div>
        <div className="dialog__actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn--outline"
            disabled={busy}
            onClick={onCancel}
          >
            إلغاء
          </button>
          <button
            type="button"
            className="btn btn--solid-danger"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? 'جارٍ الحذف…' : 'حذف'}
          </button>
        </div>
      </div>
    </>
  );
}
