/**
 * Thin HTTP client for the Almarzoq backend.
 *
 * Attaches the session JWT as `Authorization: Bearer <token>` (the mobile
 * auth path the backend's lib/auth.ts reads) and unwraps JSON / errors.
 */
import { Env } from '@/constants/env';
import { getToken } from '@/lib/token-store';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Skip attaching the auth token (e.g. sign-in itself). */
  auth?: boolean;
  signal?: AbortSignal;
};

export async function apiFetch<T>(
  path: string,
  { method = 'GET', body, auth = true, signal }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${Env.apiUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    throw new ApiError(
      `Network request failed. Is the backend reachable at ${Env.apiUrl}?`,
      0,
    );
  }

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const message =
      (payload && (payload.error || payload.message)) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status, payload?.code);
  }

  return payload as T;
}

// ---- Response types (mirror the backend route handlers) ----

export type Role = 'STUDENT' | 'TEACHER';

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  imageUrl?: string | null;
};

export type SignInResponse = { token: string; user: SessionUser };

export type HomeCourse = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  price: number | null;
  createdAt: string;
};

export type DashboardCourse = {
  id: string;
  title: string;
  categoryId: string | null;
  imageUrl: string;
  chaptersLength: number;
  price: number;
  progress: number;
  category: string | null;
  masters: string[];
};

export type CourseChapter = {
  id: string;
  title: string;
  isLocked: boolean;
};

export type CourseDetail = {
  id: string;
  title: string;
  imageUrl: string;
  description: string | null;
  category: string | null;
  masters: string[];
  chapters: CourseChapter[];
};

// ---- Endpoints ----

export const api = {
  signIn: (email: string, password: string) =>
    apiFetch<SignInResponse>('/api/auth/sign-in', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),

  signUp: (name: string, email: string, password: string) =>
    apiFetch<{ requiresVerification: boolean; email: string }>('/api/auth/sign-up', {
      method: 'POST',
      body: { name, email, password },
      auth: false,
    }),

  forgotPassword: (email: string) =>
    apiFetch<{ success: boolean }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  resendVerification: (email: string) =>
    apiFetch<{ success: boolean }>('/api/auth/verify-email/resend', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  me: () => apiFetch<{ user: SessionUser | null }>('/api/auth/me'),

  home: () => apiFetch<{ courses: HomeCourse[] }>('/api/mobile/home', { auth: false }),

  dashboard: () =>
    apiFetch<{
      completedCourses: DashboardCourse[];
      coursesInProgress: DashboardCourse[];
    }>('/api/mobile/dashboard'),

  course: (courseId: string) =>
    apiFetch<CourseDetail>(`/api/mobile/courses/${courseId}`),
};
