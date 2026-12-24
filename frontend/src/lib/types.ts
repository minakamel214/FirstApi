// قيم الـ enums في الباك-إند تُرسل كأرقام افتراضيًا:
// Status: Pending=0, InProgress=1, Completed=2
// Priority: Low=0, Medium=1, High=2
export const STATUS_VALUES = [0, 1, 2] as const;
export const PRIORITY_VALUES = [0, 1, 2] as const;

export type TaskStatus = (typeof STATUS_VALUES)[number];
export type TaskPriority = (typeof PRIORITY_VALUES)[number];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  0: 'قيد الانتظار',
  1: 'قيد التنفيذ',
  2: 'مكتملة',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  0: 'منخفضة',
  1: 'متوسطة',
  2: 'عالية',
};

const STATUS_NAMES = ['Pending', 'InProgress', 'Completed'];
const PRIORITY_NAMES = ['Low', 'Medium', 'High'];

function normalizeEnum(raw: unknown, names: string[], fallback: 0 | 1 | 2): number {
  if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 2) return raw;
  if (typeof raw === 'string') {
    const byName = names.findIndex((name) => name.toLowerCase() === raw.trim().toLowerCase());
    if (byName >= 0) return byName;
    const asNumber = Number(raw);
    if (Number.isInteger(asNumber) && asNumber >= 0 && asNumber <= 2) return asNumber;
  }
  return fallback;
}

export interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface UpdateTaskPayload {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
}

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD أو سلسلة فارغة
}

export interface TaskSaveValues {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
}

export function parseTask(raw: unknown): TaskItem {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    id: Number(obj.id ?? 0),
    title: typeof obj.title === 'string' ? obj.title : '',
    description: typeof obj.description === 'string' ? obj.description : null,
    status: normalizeEnum(obj.status, STATUS_NAMES, 0) as TaskStatus,
    priority: normalizeEnum(obj.priority, PRIORITY_NAMES, 1) as TaskPriority,
    dueDate: typeof obj.dueDate === 'string' ? obj.dueDate : null,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : '',
  };
}
