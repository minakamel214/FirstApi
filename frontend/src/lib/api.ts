import { parseTask, type CreateTaskPayload, type TaskItem, type UpdateTaskPayload } from './types';

const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const useProxy = import.meta.env.VITE_USE_PROXY !== 'false';

// في التطوير نستخدم /api ليمرّ عبر Vite proxy، وفي الإنتاج نستخدم العنوان المباشر
export const API_ROOT = useProxy ? '/api' : configuredBase ? `${configuredBase}/api` : '/api';

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export const TOKEN_KEY = 'sijill:token';
export const EMAIL_KEY = 'sijill:email';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveSession(token: string, email?: string): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    if (email) localStorage.setItem(EMAIL_KEY, email);
  } catch {
    // localStorage可能被 المتصفح معطّلًا؛ الواجهة تستمر بالجلسة في الذاكرة
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
  } catch {
    // تجاهل
  }
}

export function getSavedEmail(): string | null {
  try {
    return localStorage.getItem(EMAIL_KEY);
  } catch {
    return null;
  }
}

export function emailFromToken(token: string): string | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    );
    const claims = JSON.parse(json) as Record<string, unknown>;
    return typeof claims.email === 'string' ? claims.email : null;
  } catch {
    return null;
  }
}

export const UNAUTHORIZED_EVENT = 'sijill:unauthorized';

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; protected?: boolean } = {},
): Promise<T> {
  const isProtected = options.protected ?? false;
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  if (isProtected) {
    const token = getToken();
    if (!token) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      throw new ApiError(401, 'انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى');
    }
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'تعذّر الوصول إلى الخادم. تأكّد من تشغيل الـ API وأن العنوان صحيح.');
  }

  let data: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (response.status === 401 && isProtected) {
    clearSession();
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    throw new ApiError(401, 'انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى');
  }

  if (!response.ok) {
    const details = extractDetails(data);
    throw new ApiError(response.status, extractMessage(data), details);
  }

  return data as T;
}

function extractDetails(data: unknown): string[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((item) => {
      if (item && typeof item === 'object' && 'description' in item) {
        return String((item as { description: unknown }).description);
      }
      return typeof item === 'string' ? item : '';
    })
    .filter(Boolean);
}

function extractMessage(data: unknown): string {
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data) as unknown;
      if (typeof parsed === 'string') return parsed;
    } catch {
      // نص عادي
    }
    return data;
  }
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (typeof obj.message === 'string') return obj.message;
    if (typeof obj.title === 'string') return obj.title;
    if (Array.isArray(obj.errors)) return extractDetails(obj.errors).join('؛ ');
  }
  return 'حدث خطأ غير متوقع، حاول مرة أخرى';
}

export const api = {
  async register(email: string, password: string): Promise<void> {
    await request('/auth/register', { method: 'POST', body: { email, password } });
  },

  async login(email: string, password: string): Promise<{ token: string }> {
    const data = await request<unknown>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    const token =
      data && typeof data === 'object' && 'token' in data
        ? String((data as { token: unknown }).token)
        : '';
    if (!token) throw new ApiError(401, 'استجابة الدخول لا تحتوي على توكن');
    return { token };
  },

  async getTasks(): Promise<TaskItem[]> {
    const data = await request<unknown>('/tasks', { protected: true });
    return Array.isArray(data) ? data.map(parseTask) : [];
  },

  async getTask(id: number): Promise<TaskItem> {
    const data = await request<unknown>(`/tasks/${id}`, { protected: true });
    return parseTask(data);
  },

  async createTask(payload: CreateTaskPayload): Promise<TaskItem> {
    const data = await request<unknown>('/tasks', {
      method: 'POST',
      body: payload,
      protected: true,
    });
    return parseTask(data);
  },

  async updateTask(id: number, payload: UpdateTaskPayload): Promise<void> {
    await request(`/tasks/${id}`, {
      method: 'PUT',
      body: payload,
      protected: true,
    });
  },

  async deleteTask(id: number): Promise<void> {
    await request(`/tasks/${id}`, { method: 'DELETE', protected: true });
  },
};
