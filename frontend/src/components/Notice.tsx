import { useEffect } from 'react';

export interface NoticeState {
  message: string;
  tone: 'success' | 'error';
  id: number;
}

export function Notice({
  notice,
  onDismiss,
}: {
  notice: NoticeState | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 4500);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice) return null;

  return (
    <div
      className="notice"
      data-tone={notice.tone}
      role={notice.tone === 'error' ? 'alert' : 'status'}
      aria-live={notice.tone === 'error' ? 'assertive' : 'polite'}
    >
      {notice.message}
    </div>
  );
}
