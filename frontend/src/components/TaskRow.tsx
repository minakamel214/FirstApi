import type { CSSProperties } from 'react';
import {
  formatCreatedAt,
  formatDueDate,
  isOverdue,
} from '../lib/format';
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

export function TaskRow({
  task,
  busy,
  onStatusChange,
  onOpenDetail,
  onEdit,
  onDelete,
}: {
  task: TaskItem;
  busy: boolean;
  onStatusChange: (task: TaskItem, status: TaskStatus) => void;
  onOpenDetail: (task: TaskItem) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (task: TaskItem) => void;
}) {
  const overdue = isOverdue(task.dueDate, task.status === 2);

  return (
    <div className="task-row" data-status={task.status}>
      <div className="task-row__main">
        <button
          type="button"
          className="task-row__title"
          onClick={() => onOpenDetail(task)}
          aria-label={`عرض تفاصيل: ${task.title}`}
        >
          {task.title}
        </button>
        {task.description && <p className="task-row__desc">{task.description}</p>}
        {task.createdAt && (
          <div className="task-row__created mono">{formatCreatedAt(task.createdAt)}</div>
        )}
      </div>

      <div className="task-row__attributes">
        <div className="status-control" style={{ '--status-color': STATUS_COLORS[task.status] } as CSSProperties}>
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

        <div
          className="priority-tag"
          style={{ '--priority-color': PRIORITY_COLORS[task.priority] } as CSSProperties}
        >
          <span className="priority-mark" aria-hidden="true" />
          <span>{PRIORITY_LABELS[task.priority]}</span>
        </div>

        <div className="due-date" data-overdue={overdue}>
          {formatDueDate(task.dueDate)}
          {overdue && <span className="due-date__flag">موعد فات</span>}
        </div>
      </div>

      <div className="task-row__actions">
        <div className="row-actions">
          <button
            type="button"
            className="btn btn--text"
            disabled={busy}
            onClick={() => onEdit(task)}
          >
            تعديل
          </button>
          <button
            type="button"
            className="btn btn--text btn--danger"
            disabled={busy}
            onClick={() => onDelete(task)}
          >
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}
