import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FilterBar, type Filters } from '../components/FilterBar';
import { Notice, type NoticeState } from '../components/Notice';
import { TaskDetailSheet } from '../components/TaskDetailSheet';
import { TaskEditor } from '../components/TaskEditor';
import { TaskRow } from '../components/TaskRow';
import { api } from '../lib/api';
import { exportTasksCsv } from '../lib/export';
import { friendlyError } from '../lib/format';
import {
  type TaskItem,
  type TaskSaveValues,
  type TaskStatus,
} from '../lib/types';

const INITIAL_FILTERS: Filters = {
  status: 'all',
  priority: 'all',
  sort: 'newest',
  query: '',
};

export function DashboardPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);

  const [editorOpen, setEditorOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const showNotice = useCallback((message: string, tone: NoticeState['tone'] = 'success') => {
    setNotice({ message, tone, id: Date.now() });
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      setTasks(await api.getTasks());
    } catch (err) {
      setLoadError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const counts = useMemo(() => {
    const byStatus: Record<TaskStatus, number> = { 0: 0, 1: 0, 2: 0 };
    for (const task of tasks) byStatus[task.status] += 1;
    return { all: tasks.length, byStatus };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = tasks.filter((task) => {
      if (filters.status !== 'all' && task.status !== filters.status) return false;
      if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
      if (
        q &&
        !task.title.toLowerCase().includes(q) &&
        !(task.description ?? '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sort === 'priority') {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return b.id - a.id;
      }
      if (filters.sort === 'due') {
        const ad = a.dueDate ? a.dueDate.slice(0, 10) : '9999-12-31';
        const bd = b.dueDate ? b.dueDate.slice(0, 10) : '9999-12-31';
        if (ad !== bd) return ad.localeCompare(bd);
        return b.id - a.id;
      }
      const ac = a.createdAt || '';
      const bc = b.createdAt || '';
      if (ac !== bc) return bc.localeCompare(ac);
      return b.id - a.id;
    });
  }, [tasks, filters]);

  const detailTask = useMemo(
    () => tasks.find((t) => t.id === detailId) ?? null,
    [tasks, detailId],
  );

  const openCreate = () => {
    setEditingTask(null);
    setEditorOpen(true);
  };

  const openEdit = (task: TaskItem) => {
    setDetailId(null);
    setEditingTask(task);
    setEditorOpen(true);
  };

  const openDelete = (task: TaskItem) => {
    setDetailId(null);
    setDeletingTask(task);
  };

  const handleSave = async (values: TaskSaveValues) => {
    if (editingTask) {
      await api.updateTask(editingTask.id, {
        title: values.title,
        description: values.description,
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate,
      });
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingTask.id
            ? { ...t, ...values, dueDate: values.dueDate, description: values.description }
            : t,
        ),
      );
      showNotice('حُفظت التعديلات');
    } else {
      const created = await api.createTask({
        title: values.title,
        description: values.description,
        priority: values.priority,
        dueDate: values.dueDate,
      });
      setTasks((prev) => [created, ...prev]);
      showNotice('أُضيفت المهمة إلى دفترك');
    }
  };

  const handleStatusChange = async (task: TaskItem, status: TaskStatus) => {
    setBusyId(task.id);
    try {
      await api.updateTask(task.id, {
        title: task.title,
        description: task.description,
        status,
        priority: task.priority,
        dueDate: task.dueDate,
      });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status } : t)));
      showNotice('تم تحديث الحالة');
    } catch (err) {
      showNotice(friendlyError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    setBusyId(deletingTask.id);
    try {
      await api.deleteTask(deletingTask.id);
      setTasks((prev) => prev.filter((t) => t.id !== deletingTask.id));
      setDeletingTask(null);
      showNotice('حُذفت المهمة');
    } catch (err) {
      setDeletingTask(null);
      showNotice(friendlyError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const isFiltered =
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.query.trim() !== '';

  return (
    <div className="app-shell">
      <main className="app-main" id="main-content">
        <div className="print-header" aria-hidden="true">
          <div className="print-header__brand">سِجِلّ</div>
          <h1>قائمة المهام</h1>
          <p>
            <span className="mono">{visibleTasks.length}</span> مهمة ·{' '}
            <span className="mono">{counts.byStatus[2]}</span> مكتملة
          </p>
        </div>

        <div className="dashboard-head">
          <div>
            <h1 className="dashboard-head__title">مهامي</h1>
            <p className="dashboard-head__meta">
              <span className="mono">{tasks.length}</span>
              <span>مهمة مسجّلة</span>
              <span aria-hidden="true">·</span>
              <span className="mono">{counts.byStatus[2]}</span>
              <span>مكتملة</span>
            </p>
          </div>
          <div className="dashboard-head__actions">
            <button
              type="button"
              className="btn btn--text"
              disabled={visibleTasks.length === 0}
              onClick={() => exportTasksCsv(visibleTasks)}
            >
              تصدير CSV
            </button>
            <button
              type="button"
              className="btn btn--text"
              disabled={visibleTasks.length === 0}
              onClick={() => window.print()}
            >
              طباعة
            </button>
            <button type="button" className="btn btn--primary" onClick={openCreate}>
              مهمة جديدة
            </button>
          </div>
        </div>

        <FilterBar filters={filters} counts={counts} onChange={setFilters} />

        {loading ? (
          <p className="loading-line" role="status">
            جارٍ تحميل مهامك…
          </p>
        ) : loadError ? (
          <div className="empty">
            <div className="empty__index">ERR / LOAD</div>
            <h2 className="empty__title">تعذّر تحميل المهام</h2>
            <p className="empty__text">{loadError}</p>
            <div className="empty__rule" aria-hidden="true" />
            <button type="button" className="btn btn--outline" onClick={loadTasks}>
              إعادة المحاولة
            </button>
          </div>
        ) : tasks.length === 0 || visibleTasks.length === 0 ? (
          <EmptyState
            filtered={tasks.length > 0 && isFiltered}
            onAdd={openCreate}
            onReset={() => setFilters(INITIAL_FILTERS)}
          />
        ) : (
          <div className="ledger">
            <div className="ledger__head" aria-hidden="true">
              <span>المهمة</span>
              <span>الحالة</span>
              <span>الأولوية</span>
              <span>الموعد</span>
              <span>إجراءات</span>
            </div>
            {visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                busy={busyId === task.id}
                onStatusChange={handleStatusChange}
                onOpenDetail={(t) => setDetailId(t.id)}
                onEdit={openEdit}
                onDelete={openDelete}
              />
            ))}
          </div>
        )}
      </main>

      <TaskDetailSheet
        task={detailTask}
        busy={detailTask !== null && busyId === detailTask.id}
        onClose={() => setDetailId(null)}
        onStatusChange={handleStatusChange}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <TaskEditor
        open={editorOpen}
        task={editingTask}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        task={deletingTask}
        busy={deletingTask !== null && busyId === deletingTask.id}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleDelete}
      />

      <Notice notice={notice} onDismiss={() => setNotice(null)} />
    </div>
  );
}
