export function EmptyState({
  filtered,
  onAdd,
  onReset,
}: {
  filtered: boolean;
  onAdd: () => void;
  onReset: () => void;
}) {
  return (
    <div className="empty">
      <div className="empty__index">{filtered ? '00 / MATCH' : '00 / ENTRIES'}</div>
      <h2 className="empty__title">
        {filtered ? 'لا توجد مهام تطابق اختيارك' : 'الدفتر ما زال فارغًا'}
      </h2>
      <p className="empty__text">
        {filtered
          ? 'جرّب تغيير الحالة أو الأولوية أو مسح البحث لترى بقية مهامك.'
          : 'ابدأ بأول مهمة، حتى لو كانت صغيرة. كل سطر تكتبه يقرّبك من إنجازها.'}
      </p>
      <div className="empty__rule" aria-hidden="true" />
      {filtered ? (
        <button type="button" className="btn btn--outline" onClick={onReset}>
          إظهار كل المهام
        </button>
      ) : (
        <button type="button" className="btn btn--primary" onClick={onAdd}>
          إضافة مهمة أولى
        </button>
      )}
    </div>
  );
}
