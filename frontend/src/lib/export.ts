import { formatDueDate, formatCreatedAt } from './format';
import { PRIORITY_LABELS, STATUS_LABELS, type TaskItem } from './types';

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function exportTasksCsv(tasks: TaskItem[]): void {
  const headers = ['المعرف', 'العنوان', 'الوصف', 'الحالة', 'الأولوية', 'الموعد', 'تاريخ الإضافة'];
  const rows = tasks.map((t) =>
    [
      String(t.id),
      t.title,
      t.description ?? '',
      STATUS_LABELS[t.status],
      PRIORITY_LABELS[t.priority],
      formatDueDate(t.dueDate),
      formatCreatedAt(t.createdAt),
    ]
      .map(csvCell)
      .join(','),
  );

  // BOM علشان Excel يقرأ العربية بشكل صحيح
  const content = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `sijill-tasks-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
