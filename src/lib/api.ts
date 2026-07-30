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

/** A course's masters as rendered on a card: name + optional avatar. */
export type CardMaster = {
  name: string;
  profileUrl: string | null;
};

export type HomeCourse = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  price: number | null;
  createdAt: string;
  category: string | null;
  chaptersLength: number;
  masters: CardMaster[];
  /** Percentage for enrolled courses; null when not purchased. */
  progress: number | null;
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

export type Category = {
  id: string;
  name: string;
  iconUrl: string | null;
  courseCount: number;
};

export type Master = {
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  profileUrl: string | null;
  coverUrl: string | null;
  socialLinks: string[];
  courseCount: number;
  studentCount: number;
};

export type MasterDetail = Master & {
  courses: HomeCourse[];
};

export type FeaturedCourse = {
  id: string;
  title: string;
  imageUrl: string | null;
  price: number | null;
  chaptersLength: number;
  master: string | null;
};

export type CourseChapter = {
  id: string;
  title: string;
  isFree: boolean;
  isLocked: boolean;
};

export type CourseMaster = {
  id: string;
  name: string;
  profileUrl: string | null;
};

/** A row in the Player's "Up next" list. */
export type PlayerChapter = {
  id: string;
  title: string;
  isFree: boolean;
  isLocked: boolean;
  isCompleted: boolean;
  durationSeconds: number | null;
  position: number;
};

export type ChapterPlayback = {
  courseId: string;
  courseTitle: string;
  chapterId: string;
  title: string;
  isFree: boolean;
  isLocked: boolean;
  /** HLS (Mux) or direct video URL; null when locked or not yet uploaded. */
  playbackUrl: string | null;
  isCompleted: boolean;
  durationSeconds: number | null;
  position: number;
  chapterCount: number;
  nextChapterId: string | null;
  chapters: PlayerChapter[];
};

export type CourseDetail = {
  id: string;
  title: string;
  imageUrl: string | null;
  description: string | null;
  category: string | null;
  price: number | null;
  isFree: boolean;
  hasAccess: boolean;
  /** Where paid enrollment sends the student (Telegram contact for now). */
  enrollContactUrl: string;
  duration: string | null;
  masters: CourseMaster[];
  chapters: CourseChapter[];
  chapterCount: number;
};

// ---- Endpoints ----

export const api = {
  signIn: (email: string, password: string) =>
    apiFetch<SignInResponse>('/api/auth/sign-in', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),

  googleSignIn: (idToken: string) =>
    apiFetch<SignInResponse>('/api/auth/google/native', {
      method: 'POST',
      body: { idToken },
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

  home: (params?: { title?: string; categoryId?: string; free?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.title) query.set('title', params.title);
    if (params?.categoryId) query.set('categoryId', params.categoryId);
    if (params?.free) query.set('free', '1');
    const qs = query.toString();
    return apiFetch<{ featured: FeaturedCourse | null; courses: HomeCourse[] }>(
      `/api/mobile/home${qs ? `?${qs}` : ''}`,
      { auth: false },
    );
  },

  categories: () =>
    apiFetch<{ categories: Category[] }>('/api/mobile/categories', { auth: false }),

  masters: () => apiFetch<{ masters: Master[] }>('/api/mobile/masters', { auth: false }),

  master: (masterId: string) =>
    apiFetch<MasterDetail>(`/api/mobile/masters/${masterId}`, { auth: false }),

  dashboard: () =>
    apiFetch<{
      completedCourses: DashboardCourse[];
      coursesInProgress: DashboardCourse[];
    }>('/api/mobile/dashboard'),

  course: (courseId: string) =>
    apiFetch<CourseDetail>(`/api/mobile/courses/${courseId}`),

  chapter: (courseId: string, chapterId: string) =>
    apiFetch<ChapterPlayback>(
      `/api/mobile/courses/${courseId}/chapters/${chapterId}`,
    ),

  setChapterProgress: (courseId: string, chapterId: string, isCompleted: boolean) =>
    apiFetch<{ isCompleted: boolean }>(
      `/api/mobile/courses/${courseId}/chapters/${chapterId}`,
      { method: 'PUT', body: { isCompleted } },
    ),
};
