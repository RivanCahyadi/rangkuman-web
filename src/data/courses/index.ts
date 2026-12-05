import type { CourseData } from '../../types/course';
import { alpro2Course } from './alpro2';

export const COURSES: CourseData[] = [alpro2Course];
export const DEFAULT_COURSE = alpro2Course;

export function getCourseBySlug(slug: string): CourseData | undefined {
  const norm = slug.trim().toLowerCase();
  return COURSES.find((c) => c.slug.toLowerCase() === norm);
}
