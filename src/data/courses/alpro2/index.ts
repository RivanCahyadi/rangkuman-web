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
  accentTheme: 'teal',
  codeBlockDefaultBadge: 'Notasi Algoritma',
  uasBadgeText: 'Dual-Mode Mockup UAS · Murni Notasi Algoritma',
  uasSummaryText:
    'Mencakup 16 soal campuran (Pilihan Ganda Konseptual, Trace Output Notasi, dan 4 Soal Uraian Asli UAS 2025/2026 lengkap dengan rubrik penilaian mandiri).',
  uasExamNote:
    'Dalam mode ujian, seluruh 16 soal dikerjakan dengan hitung mundur. Pembahasan dan kunci Notasi Algoritma baru dibuka sesudah tombol Kumpulkan & Lihat Nilai ditekan (atau otomatis saat waktu habis).',
  essayDraftLabel: 'Draf Notasi Algoritma (tersimpan otomatis di browser)',
  essayDraftTip: 'Tip: pakai ←, →, ↑, NIL',
  essayDraftPlaceholder:
    '{ Tulis realisasi Notasi Algoritma di sini... }\nKAMUS LOKAL\n  ...\nALGORITMA\n  ...',
  referenceSolutionTitle: 'Jawaban Referensi Resmi (Notasi Algoritma ITB)',
  chapters: [...chaptersPart1, ...chaptersPart2],
  uasQuestions: alpro2UasBank
};
