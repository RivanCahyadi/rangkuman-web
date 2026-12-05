import type { CourseData } from '../../../types/course';
import { osChaptersPart1 } from './chaptersPart1';
import { osChaptersPart2 } from './chaptersPart2';
import { osUasBank } from './uasBank';

export const osCourse: CourseData = {
  id: 'if2130-os',
  slug: 'if2130',
  code: 'IF2130',
  name: 'Sistem Operasi',
  institution: 'STEI — Institut Teknologi Bandung',
  semesterInfo: 'Paruh Kedua (Memori, Storage, File System & Proteksi/Keamanan) + UAS 2025/2026',
  tagline: 'Rangkuman terpadu slide PDF IF2130 + K2, 8 simulator state nyata, dan Mockup UAS.',
  accentTheme: 'cobalt',
  codeBlockDefaultBadge: 'Ringkasan & Rumus OS',
  uasBadgeText: 'Dual-Mode Mockup UAS · Sistem Operasi IF2130',
  uasSummaryText:
    'Mencakup 22 soal terpadu (5 Uraian Pola UAS 2025/2026 & 2024/2025 ber-rubrik, 6 Trace Hitungan OS, dan 11 Pilihan Ganda kurasi K2 Millionaire + arsip UAS) yang merangkum seluruh 8 bab.',
  uasExamNote:
    'Dalam mode ujian, seluruh 22 soal dikerjakan dengan hitung mundur. Pembahasan lengkap, rumus trace, dan rubrik penilaian mandiri baru dibuka setelah tombol Kumpulkan & Lihat Nilai ditekan.',
  essayDraftLabel: 'Draf Jawaban & Langkah Perhitungan (tersimpan otomatis di browser)',
  essayDraftTip: 'Tip: tulis asumsi arah/satuan secara eksplisit',
  essayDraftPlaceholder:
    'Tulis pemetaan hole / lintasan silinder / evaluasi permission / poin uraian di sini sebelum membuka rubrik...',
  referenceSolutionTitle: 'Pembahasan & Jawaban Referensi UAS IF2130',
  chapters: [...osChaptersPart1, ...osChaptersPart2],
  uasQuestions: osUasBank
};
