import type { CourseData } from '../../types/course';
import { alpro2Course } from './alpro2';
import { osCourse } from './os';

export const COURSES: CourseData[] = [alpro2Course, osCourse];
export const DEFAULT_COURSE = alpro2Course;

export function getCourseBySlug(slug: string): CourseData | undefined {
  const norm = slug.trim().toLowerCase();
  return COURSES.find((c) => c.slug.toLowerCase() === norm);
}
