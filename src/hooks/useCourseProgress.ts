import { useState, useEffect, useCallback } from 'react';
import type { CourseProgress, UasAttemptSummary } from '../types/course';

const EMPTY_PROGRESS: CourseProgress = {
  understoodSections: [],
  essayDrafts: {}
};

function getStorageKey(courseId: string) {
  return `rangkuman-if::${courseId}::progress-v1`;
}

export function useCourseProgress(courseId: string) {
  const [progress, setProgress] = useState<CourseProgress>(() => {
    try {
      const raw = localStorage.getItem(getStorageKey(courseId));
      if (!raw) return EMPTY_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<CourseProgress>;
      return {
        understoodSections: Array.isArray(parsed.understoodSections) ? parsed.understoodSections : [],
        essayDrafts: parsed.essayDrafts && typeof parsed.essayDrafts === 'object' ? parsed.essayDrafts : {},
        lastAttempt: parsed.lastAttempt
      };
    } catch {
      return EMPTY_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(courseId), JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [courseId, progress]);

  const toggleUnderstood = useCallback((sectionKey: string) => {
    setProgress((prev) => {
      const exists = prev.understoodSections.includes(sectionKey);
      return {
        ...prev,
        understoodSections: exists
          ? prev.understoodSections.filter((s) => s !== sectionKey)
          : [...prev.understoodSections, sectionKey]
      };
    });
  }, []);

  const saveEssayDraft = useCallback((questionId: string, draft: string) => {
    setProgress((prev) => ({
      ...prev,
      essayDrafts: {
        ...prev.essayDrafts,
        [questionId]: draft
      }
    }));
  }, []);

  const saveAttempt = useCallback((summary: UasAttemptSummary) => {
    setProgress((prev) => ({
      ...prev,
      lastAttempt: summary
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
    try {
      localStorage.removeItem(getStorageKey(courseId));
    } catch {
      // ignore
    }
  }, [courseId]);

  return {
    progress,
    toggleUnderstood,
    saveEssayDraft,
    saveAttempt,
    resetProgress
  };
}
