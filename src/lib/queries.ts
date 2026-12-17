/**
 * Every server read and write in one place: query keys, hooks, and the
 * cache updates that keep screens in step (finishing a chapter in the Player
 * updates the course page, My Learning and the profile stats).
 */
import { useEffect } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api, type ChapterPlayback, type CourseDetail, type ProfileUpdate } from '@/lib/api';

export type HomeFilters = { title?: string; categoryId?: string; free?: boolean };

export const queryKeys = {
  home: (filters: HomeFilters) => ['home', filters] as const,
  categories: ['categories'] as const,
  masters: ['masters'] as const,
  master: (id: string) => ['master', id] as const,
  course: (id: string) => ['course', id] as const,
  chapter: (courseId: string, chapterId: string) => ['chapter', courseId, chapterId] as const,
  dashboard: ['dashboard'] as const,
};

export function useHome(filters: HomeFilters) {
  return useQuery({
    queryKey: queryKeys.home(filters),
    queryFn: () => api.home(filters),
    // Keep the current list on screen while a new search loads.
    placeholderData: keepPreviousData,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: async () => (await api.categories()).categories,
    staleTime: 10 * 60_000,
  });
}

// Shared by the hooks and the tab preloader, so both fill the same cache entry.
const mastersQuery = {
  queryKey: queryKeys.masters,
  queryFn: async () => (await api.masters()).masters,
};
const dashboardQuery = { queryKey: queryKeys.dashboard, queryFn: () => api.dashboard() };

export function useMasters() {
  return useQuery(mastersQuery);
}

/**
 * Once Discover has loaded, quietly fetch what the Masters and My Learning
 * tabs need, so switching to them shows content right away. Data only: no
 * screen is rendered early. prefetchQuery skips anything still fresh, and
 * failures are ignored (the tab simply loads on open as before).
 */
export function usePreloadTabs(when: boolean) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!when) return;
    qc.prefetchQuery(mastersQuery);
    qc.prefetchQuery(dashboardQuery);
  }, [when, qc]);
}

export function useMaster(id: string) {
  return useQuery({ queryKey: queryKeys.master(id), queryFn: () => api.master(id) });
}

export function useCourse(id: string) {
  return useQuery({ queryKey: queryKeys.course(id), queryFn: () => api.course(id) });
}

export function useChapter(
  courseId: string,
  chapterId: string,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: queryKeys.chapter(courseId, chapterId),
    queryFn: () => api.chapter(courseId, chapterId),
    enabled,
  });
}

export function useDashboard({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ ...dashboardQuery, enabled });
}

type ProgressVars = { courseId: string; chapterId: string; isCompleted: boolean };

/**
 * Marks a chapter (un)complete. Updates every cached copy of that chapter
 * optimistically, rolls back on failure, and refetches the views whose
 * numbers are derived server-side (course page, dashboard).
 */
export function useSetChapterProgress() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ courseId, chapterId, isCompleted }: ProgressVars) =>
      api.setChapterProgress(courseId, chapterId, isCompleted),

    onMutate: async ({ courseId, chapterId, isCompleted }) => {
      await qc.cancelQueries({ queryKey: ['chapter', courseId] });
      const previous = qc.getQueriesData<ChapterPlayback>({ queryKey: ['chapter', courseId] });

      qc.setQueriesData<ChapterPlayback>({ queryKey: ['chapter', courseId] }, (old) =>
        old
          ? {
              ...old,
              isCompleted: old.chapterId === chapterId ? isCompleted : old.isCompleted,
              chapters: old.chapters.map((c) => (c.id === chapterId ? { ...c, isCompleted } : c)),
            }
          : old,
      );
      // The course page reads completion from the course payload too.
      const previousCourse = qc.getQueryData<CourseDetail>(queryKeys.course(courseId));
      if (previousCourse) {
        qc.setQueryData<CourseDetail>(queryKeys.course(courseId), {
          ...previousCourse,
          chapters: previousCourse.chapters.map((c) =>
            c.id === chapterId && c.isCompleted !== undefined ? { ...c, isCompleted } : c,
          ),
        });
      }
      return { previous, previousCourse };
    },

    onError: (_error, { courseId }, context) => {
      context?.previous.forEach(([key, data]) => qc.setQueryData(key, data));
      if (context?.previousCourse) qc.setQueryData(queryKeys.course(courseId), context.previousCourse);
    },

    onSettled: (_data, _error, { courseId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.course(courseId) });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function useUpdateProfile() {
  return useMutation({ mutationFn: (body: ProfileUpdate) => api.updateProfile(body) });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { currentPassword?: string; newPassword: string }) =>
      api.changePassword(body),
  });
}

export type { CourseDetail };

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password?: string) =>
      api.deleteAccount({ ...(password ? { password } : {}), confirm: true }),
  });
}
