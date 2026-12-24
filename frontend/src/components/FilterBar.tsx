import {
  PRIORITY_LABELS,
  PRIORITY_VALUES,
  STATUS_LABELS,
  STATUS_VALUES,
  type TaskPriority,
  type TaskStatus,
} from '../lib/types';

export interface Filters {
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  sort: 'newest' | 'due' | 'priority';
  query: string;
}

interface StatusCounts {
  all: number;
  byStatus: Record<TaskStatus, number>;
}

export function FilterBar({
  filters,
  counts,
  onChange,
}: {
  filters: Filters;
  counts: StatusCounts;
  onChange: (next: Filters) => void;
}) {
  const tabs = [
    { key: 'all' as const, label: 'الكل', count: counts.all },
    ...STATUS_VALUES.map((s) => ({
      key: s,
      label: STATUS_LABELS[s],
      count: counts.byStatus[s],
    })),
  ];

  return (
    <div className="toolbar" role="search" aria-label="فلترة وترتيب المهام">
      <div className="filter-tabs" role="group" aria-label="تصفية حسب الحالة">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className="filter-tab"
            aria-pressed={filters.status === tab.key}
            onClick={() => onChange({ ...filters, status: tab.key })}
          >
            {tab.label}
            <span className="filter-tab__count">{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="toolbar__controls">
        <label className="select-wrap">
          <span className="sr-only">تصفية حسب الأولوية</span>
          <select
            className="select-control"
            value={filters.priority}
            onChange={(e) =>
              onChange({
                ...filters,
                priority: e.target.value === 'all' ? 'all' : (Number(e.target.value) as TaskPriority),
              })
            }
          >
            <option value="all">كل الأولويات</option>
            {PRIORITY_VALUES.map((p) => (
              <option key={p} value={p}>
                أولوية {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </label>

        <label className="select-wrap">
          <span className="sr-only">ترتيب المهام</span>
          <select
            className="select-control"
            value={filters.sort}
            onChange={(e) => onChange({ ...filters, sort: e.target.value as Filters['sort'] })}
          >
            <option value="newest">الأحدث إضافة</option>
            <option value="due">الأقرب موعدًا</option>
            <option value="priority">الأعلى أولوية</option>
          </select>
        </label>

        <label className="search-field">
          <span className="sr-only">بحث في العنوان أو الوصف</span>
          <input
            type="search"
            value={filters.query}
            placeholder="بحث…"
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
