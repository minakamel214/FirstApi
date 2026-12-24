import { useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { formatCreatedAt, formatDueDate, isOverdue } from '../lib/format';
import { trapFocus } from '../lib/focus';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  STATUS_VALUES,
  type TaskItem,
  type TaskStatus,
} from '../lib/types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  0: 'var(--muted)',
  1: 'var(--accent)',
  2: 'var(--low)',
};

const PRIORITY_COLORS: Record<TaskItem['priority'], string> = {
  0: 'var(--low)',
  1: 'var(--medium)',
  2: 'var(--high)',
};

export function TaskDetailSheet({
  task,
  busy,
  onClose,
  onStatusChange,
  onEdit,
  onDelete,
}: {
  task: TaskItem | null;
  busy: boolean;
  onClose: () => void;
  onStatusChange: (task: TaskItem, status: TaskStatus) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
}) {
  const open = task !== null;
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      restoreRef.current?.focus?.();
    };
  }, [open]);

  if (!task) return null;

  const overdue = isOverdue(task.dueDate, task.status === 2);

  return (
    <>
      <div className="sheet-backdrop" data-open="true" onClick={onClose} aria-hidden="true" />
      <section
        ref={sheetRef}
        className="sheet sheet--detail"
        data-open="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          if (e.key === 'Escape' && !busy) {
            e.stopPropagation();
            onClose();
          }
          trapFocus(e, sheetRef.current);
        }}
      >
        <div className="sheet__header">
          <span className="sheet__eyebrow mono">#{String(task.id).padStart(4, '0')}</span>
          <button
            ref={closeRef}
            type="button"
            className="btn btn--text"
            onClick={onClose}
            aria-label="إغلاق التفاصيل"
          >
            إغلاق
          </button>
        </div>

        <div className="sheet__body detail-body">
          <h2 id="detail-title" className="detail-body__title" data-status={task.status}>
            {task.title}
          </h2>
          <p className="detail-body__description">
            {task.description || 'لا يوجد وصف لهذه المهمة.'}
          </p>

          <dl className="detail-list">
            <div className="detail-list__row">
              <dt>الحالة</dt>
              <dd>
                <div
                  className="status-control"
                  style={{ '--status-color': STATUS_COLORS[task.status] } as CSSProperties}
                >
                  <span className="status-mark" aria-hidden="true" />
                  <select
                    aria-label={`تغيير حالة المهمة: ${task.title}`}
                    value={task.status}
                    disabled={busy}
                    onChange={(e) => onStatusChange(task, Number(e.target.value) as TaskStatus)}
                  >
                    {STATUS_VALUES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </dd>
            </div>

            <div className="detail-list__row">
              <dt>الأولوية</dt>
              <dd>
                <div
                  className="priority-tag"
                  style={
                    { '--priority-color': PRIORITY_COLORS[task.priority] } as CSSProperties
                  }
                >
                  <span className="priority-mark" aria-hidden="true" />
                  <span>{PRIORITY_LABELS[task.priority]}</span>
                </div>
              </dd>
            </div>

            <div className="detail-list__row">
              <dt>الموعد</dt>
              <dd>
                <span className="due-date" data-overdue={overdue}>
                  {formatDueDate(task.dueDate)}
                  {overdue && <span className="due-date__flag">موعد فات</span>}
                </span>
              </dd>
            </div>

            {task.createdAt && (
              <div className="detail-list__row">
                <dt>أُضيفت</dt>
                <dd>
                  <span className="mono detail-list__date">{formatCreatedAt(task.createdAt)}</span>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="sheet__footer sheet__footer--split">
          <button
            type="button"
            className="btn btn--text btn--danger"
            onClick={() => onDelete(task)}
            disabled={busy}
          >
            حذف
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onEdit(task)}>
            تعديل المهمة
          </button>
        </div>
      </section>
    </>
  );
}
