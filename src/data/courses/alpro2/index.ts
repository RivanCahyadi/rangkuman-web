import type { CourseData } from '../../../types/course';
import { chaptersPart1 } from './chaptersPart1';
import { chaptersPart2 } from './chaptersPart2';
import { alpro2UasBank } from './uasBank';

export const alpro2Course: CourseData = {
  id: 'if2110-alpro2',
  slug: 'if2110',
  code: 'IF2110',
  name: 'Algoritma dan Pemrograman 2',
  institution: 'STEI — Institut Teknologi Bandung',
  semesterInfo: 'Paruh Prosedural · Minggu 9–15 + Bedah UAS 2025/2026',
  tagline: 'Rangkuman interaktif murni Notasi Algoritma ITB, simulator state nyata, dan Simulasi UAS.',
  chapters: [...chaptersPart1, ...chaptersPart2],
  uasQuestions: alpro2UasBank
};
