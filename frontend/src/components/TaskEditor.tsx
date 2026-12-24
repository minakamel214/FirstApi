import { useEffect, useRef, useState, type FormEvent } from 'react';
import { friendlyError, toDateInputValue } from '../lib/format';
import { trapFocus } from '../lib/focus';
import {
  PRIORITY_LABELS,
  PRIORITY_VALUES,
  STATUS_LABELS,
  STATUS_VALUES,
  type TaskFormValues,
  type TaskItem,
  type TaskSaveValues,
} from '../lib/types';

interface Props {
  open: boolean;
  task: TaskItem | null;
  onClose: () => void;
  onSave: (values: TaskSaveValues) => Promise<void>;
}

const EMPTY_VALUES: TaskFormValues = {
  title: '',
  description: '',
  status: 0,
  priority: 1,
  dueDate: '',
};

export function TaskEditor({ open, task, onClose, onSave }: Props) {
  const [values, setValues] = useState<TaskFormValues>(EMPTY_VALUES);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    setValues({
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 0,
      priority: task?.priority ?? 1,
      dueDate: toDateInputValue(task?.dueDate ?? null),
    });
    setError('');
    const frame = requestAnimationFrame(() => titleRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      restoreRef.current?.focus?.();
    };
  }, [open, task]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const title = values.title.trim();
    if (!title) {
      setError('عنوان المهمة مطلوب');
      titleRef.current?.focus();
      return;
    }
    if (title.length > 200) {
      setError('العنوان لا يمكن أن يتجاوز ٢٠٠ حرف');
      return;
    }
    if (values.description.length > 2000) {
      setError('الوصف لا يمكن أن يتجاوز ٢٠٠٠ حرف');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await onSave({
        ...values,
        title,
        description: values.description.trim() || null,
        dueDate: values.dueDate || null,
      });
      onClose();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        className="sheet-backdrop"
        data-open={open}
        inert={!open}
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        ref={sheetRef}
        className="sheet"
        data-open={open}
        inert={!open}
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !saving) {
            e.stopPropagation();
            onClose();
          }
          trapFocus(e, sheetRef.current);
        }}
      >
        <div className="sheet__header">
          <h2 id="editor-title" className="sheet__title">
            {task ? 'تعديل المهمة' : 'مهمة جديدة'}
          </h2>
          <button
            type="button"
            className="btn btn--text"
            onClick={onClose}
            disabled={saving}
            aria-label="إغلاق"
          >
            إغلاق
          </button>
        </div>

        <div className="sheet__body">
          <form id="task-form" className="form" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="form__error" role="alert">
                {error}
              </div>
            )}

            <div className="field">
              <label className="field__label" htmlFor="task-title">
                العنوان
              </label>
              <input
                ref={titleRef}
                id="task-title"
                className="field__control"
                type="text"
                maxLength={200}
                required
                value={values.title}
                placeholder="ماذا تريد أن تُنجز؟"
                onChange={(e) => setValues({ ...values, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="task-description">
                الوصف <span className="field__hint">(اختياري)</span>
              </label>
              <textarea
                id="task-description"
                className="field__control"
                maxLength={2000}
                value={values.description}
                placeholder="تفاصيل تساعدك عند العودة إليها…"
                onChange={(e) => setValues({ ...values, description: e.target.value })}
              />
            </div>

            <div className="form__row">
              <div className="field">
                <label className="field__label" htmlFor="task-priority">
                  الأولوية
                </label>
                <div className="select-wrap select-wrap--field">
                  <select
                    id="task-priority"
                    className="field__control"
                    value={values.priority}
                    onChange={(e) =>
                      setValues({ ...values, priority: Number(e.target.value) as TaskFormValues['priority'] })
                    }
                  >
                    {PRIORITY_VALUES.map((p) => (
                      <option key={p} value={p}>
                        {PRIORITY_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="task-due">
                  الموعد <span className="field__hint">(اختياري)</span>
                </label>
                <input
                  id="task-due"
                  className="field__control"
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => setValues({ ...values, dueDate: e.target.value })}
                />
              </div>
            </div>

            {task && (
              <div className="field">
                <label className="field__label" htmlFor="task-status">
                  الحالة
                </label>
                <div className="select-wrap select-wrap--field">
                  <select
                    id="task-status"
                    className="field__control"
                    value={values.status}
                    onChange={(e) =>
                      setValues({ ...values, status: Number(e.target.value) as TaskFormValues['status'] })
                    }
                  >
                    {STATUS_VALUES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="sheet__footer">
          <button type="button" className="btn btn--outline" onClick={onClose} disabled={saving}>
            إلغاء
          </button>
          <button type="submit" form="task-form" className="btn btn--primary" disabled={saving}>
            {saving ? 'جارٍ الحفظ…' : task ? 'حفظ التعديلات' : 'إضافة المهمة'}
          </button>
        </div>
      </section>
    </>
  );
}
