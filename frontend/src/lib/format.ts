import { ApiError } from './api';

const MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function toDateInputValue(iso: string | null): string {
  return iso && iso.length >= 10 ? iso.slice(0, 10) : '';
}

function parseDateOnly(iso: string): Date | null {
  const match = iso.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function formatDueDate(iso: string | null): string {
  if (!iso) return 'بلا موعد';
  const date = parseDateOnly(iso);
  if (!date) return 'بلا موعد';
  return `${date.getDate()} ${MONTHS_AR[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatCreatedAt(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `أُضيفت ${date.getDate()} ${MONTHS_AR[date.getMonth()]} ${date.getFullYear()}`;
}

export function isOverdue(iso: string | null, completed: boolean): boolean {
  if (!iso || completed) return false;
  const date = parseDateOnly(iso);
  if (!date) return false;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return date.getTime() < todayStart.getTime();
}

function identityErrorToArabic(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('already taken') || t.includes('duplicate') || t.includes('exists')) {
    return 'هذا البريد الإلكتروني مسجّل بالفعل';
  }
  if (t.includes('invalid email')) return 'صيغة البريد الإلكتروني غير صحيحة';
  if (t.includes('password') && t.includes('digit')) return 'كلمة المرور يجب أن تحتوي على رقم';
  if (t.includes('password') && t.includes('uppercase')) {
    return 'كلمة المرور يجب أن تحتوي على حرف كبير';
  }
  if (t.includes('password') && t.includes('lowercase')) {
    return 'كلمة المرور يجب أن تحتوي على حرف صغير';
  }
  if (t.includes('password') && t.includes('non alphanumeric')) {
    return 'كلمة المرور يجب أن تحتوي على رمز خاص (مثل ! أو #)';
  }
  if (t.includes('password') && (t.includes('too short') || t.includes('minimum'))) {
    return 'كلمة المرور قصيرة جدًا';
  }
  return text;
}

export function friendlyError(error: unknown, context: 'auth' | 'task' = 'task'): string {
  if (!(error instanceof ApiError)) {
    return 'حدث خطأ غير متوقع، حاول مرة أخرى';
  }

  if (error.status === 0) return error.message;

  if (error.status === 401 && context === 'auth') {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
  }
  if (error.status === 401) return 'انتهت الجلسة، سجّل الدخول مرة أخرى';

  if (error.status === 403) return 'ليس لديك صلاحية لتنفيذ هذا الإجراء';
  if (error.status === 404) return 'المهمة غير موجودة أو لا تخص حسابك';
  if (error.status === 400) {
    const friendly = error.details.map(identityErrorToArabic);
    if (friendly.length) return friendly.join('؛ ');
    if (context === 'auth') return 'تأكّد من صحة البريد الإلكتروني وكلمة المرور (٦ أحرف على الأقل)';
    return 'بيانات المهمة غير مكتملة أو غير صحيحة. راجع العنوان والتاريخ وحاول مجددًا';
  }

  return 'تعذّر إتمام الطلب، حاول مرة أخرى بعد قليل';
}
