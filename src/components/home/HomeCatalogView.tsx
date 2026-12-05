import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  GraduationCap,
  Layers,
  Moon,
  SlidersHorizontal,
  Sun
} from 'lucide-react';
import type { CourseData, CourseProgress } from '../../types/course';

interface HomeCatalogViewProps {
  courses: CourseData[];
  dark: boolean;
  onToggleTheme: () => void;
  onNavigate: (to: string) => void;
}

function readCourseProgressSummary(course: CourseData): {
  understoodCount: number;
  totalSections: number;
  pct: number;
  lastScore?: number;
} {
  const totalSections = course.chapters.reduce((acc, ch) => acc + ch.sections.length, 0);
  try {
    const raw = localStorage.getItem(`rangkuman-if::${course.id}::progress-v1`);
    if (!raw) {
      return { understoodCount: 0, totalSections, pct: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<CourseProgress>;
    const validKeys = new Set(
      course.chapters.flatMap((ch) => ch.sections.map((s) => `${ch.id}::${s.id}`))
    );
    const understoodCount = Array.isArray(parsed.understoodSections)
      ? parsed.understoodSections.filter((k) => validKeys.has(k)).length
      : 0;
    const pct = totalSections > 0 ? Math.round((understoodCount / totalSections) * 100) : 0;
    const lastScore = parsed.lastAttempt?.scorePercent;
    return { understoodCount, totalSections, pct, lastScore };
  } catch {
    return { understoodCount: 0, totalSections, pct: 0 };
  }
}

export const HomeCatalogView: React.FC<HomeCatalogViewProps> = ({
  courses,
  dark,
  onToggleTheme,
  onNavigate
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  const handleCopyUrl = (key: string, path: string) => {
    const fullUrl = `${window.location.origin}${path}`;
    navigator.clipboard?.writeText(fullUrl).then(() => {
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1600);
    });
  };

  return (
    <div className="min-h-screen bg-paper text-ink dark:bg-canvas-dark dark:text-ink-dark">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border-light bg-paper/95 backdrop-blur-xs dark:border-border-dark dark:bg-canvas-dark/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-mono text-xs font-bold text-white dark:bg-teal-500 dark:text-zinc-950">
              IF
            </span>
            <div>
              <div className="text-xs font-bold tracking-tight text-ink dark:text-ink-dark">
                Arsip Belajar Informatika
              </div>
              <div className="font-mono text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                Catatan Interaktif · Simulator · Mockup UAS
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Ganti mode terang/gelap"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
          >
            {dark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-teal-700" />}
            <span>{dark ? 'Mode Terang' : 'Mode Gelap'}</span>
          </button>
        </div>
      </header>

      {/* Main Catalog Container */}
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="space-y-2 border-b border-border-light pb-6 dark:border-border-dark">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-300/80 bg-teal-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300">
            <Layers className="h-3.5 w-3.5" />
            <span>{courses.length} Mata Kuliah Tersedia · Multi-Route Siap Share</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl dark:text-ink-dark">
            Katalog Catatan &amp; Latihan Informatika
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-[15px] dark:text-ink-dark-muted">
            Link Catatan Materi, Latihan UAS, dan Lab Simulator tiap mata kuliah sudah dipisahkan per URL agar mudah dibagikan langsung, namun tetap terhubung satu sama lain.
          </p>
        </section>

        {/* Course Cards Grid */}
        <section className="grid grid-cols-1 gap-6">
          {courses.map((course) => {
            const stats = readCourseProgressSummary(course);
            const catatanPath = `/${course.slug}/catatan`;
            const latihanPath = `/${course.slug}/latihan`;
            const simulatorPath = `/${course.slug}/simulator`;

            return (
              <article
                key={course.id}
                data-course-theme={course.accentTheme ?? 'teal'}
                className="rounded-2xl border border-border-light bg-surface p-5 shadow-xs sm:p-6 dark:border-border-dark dark:bg-surface-dark"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-light pb-4 dark:border-border-dark">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-brand-700 px-2 py-0.5 font-mono text-xs font-bold text-white dark:bg-brand-400 dark:text-zinc-950">
                        {course.code}
                      </span>
                      <span className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">
                        {course.institution}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-ink-dark">
                      {course.name}
                    </h2>
                    <div className="font-mono text-xs text-brand-800 dark:text-brand-300">
                      {course.semesterInfo}
                    </div>
                    <p className="max-w-2xl text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                      {course.tagline}
                    </p>
                  </div>

                  {/* Stats & Progress */}
                  <div className="w-full rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 sm:w-64 dark:border-border-dark dark:bg-surface-dark-subtle">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink-muted dark:text-ink-dark-muted">Progres Materi</span>
                      <span className="font-mono font-bold text-brand-700 tabular-nums dark:text-brand-300">
                        {stats.pct}% ({stats.understoodCount}/{stats.totalSections})
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-300 dark:bg-brand-400"
                        style={{ width: `${stats.pct}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted tabular-nums dark:text-ink-dark-muted">
                      <span>
                        {course.chapters.length} Bab · {course.chapters.length} Simulator · {course.uasQuestions.length} Soal UAS
                      </span>
                    </div>
                    {stats.lastScore !== undefined && (
                      <div className="mt-1.5 border-t border-border-light pt-1.5 font-mono text-[11px] font-semibold text-emerald-700 dark:border-border-dark dark:text-emerald-300">
                        Skor UAS terakhir: {stats.lastScore}%
                      </div>
                    )}
                  </div>
                </div>

                {/* 3 Direct Route Links */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <a
                    href={catatanPath}
                    onClick={(e) => handleLinkClick(e, catatanPath)}
                    className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 transition-colors duration-150 hover:border-brand-500/60 hover:bg-brand-50/60 dark:border-border-dark dark:bg-surface-dark-subtle dark:hover:border-brand-500/50 dark:hover:bg-brand-950/35"
                  >
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink dark:text-ink-dark">
                        <BookOpen className="h-4 w-4 text-brand-700 dark:text-brand-400" />
                        <span>Catatan Materi</span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                        {catatanPath}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" />
                  </a>

                  <a
                    href={latihanPath}
                    onClick={(e) => handleLinkClick(e, latihanPath)}
                    className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-brand-300/80 bg-brand-50/70 p-3.5 transition-colors duration-150 hover:border-brand-500 hover:bg-brand-100/70 dark:border-brand-800 dark:bg-brand-950/40 dark:hover:bg-brand-900/50"
                  >
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-950 dark:text-brand-100">
                        <GraduationCap className="h-4 w-4 text-brand-700 dark:text-brand-300" />
                        <span>Latihan &amp; Simulasi UAS</span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-brand-800/80 dark:text-brand-300/80">
                        {latihanPath}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-300" />
                  </a>

                  <a
                    href={simulatorPath}
                    onClick={(e) => handleLinkClick(e, simulatorPath)}
                    className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 transition-colors duration-150 hover:border-brand-500/60 hover:bg-brand-50/60 dark:border-border-dark dark:bg-surface-dark-subtle dark:hover:border-brand-500/50 dark:hover:bg-brand-950/35"
                  >
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink dark:text-ink-dark">
                        <SlidersHorizontal className="h-4 w-4 text-brand-700 dark:text-brand-400" />
                        <span>Lab Simulator</span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                        {simulatorPath}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" />
                  </a>
                </div>

                {/* 1-Click Share Link Copy Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-light pt-3.5 dark:border-border-dark">
                  <span className="font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                    Bagikan link terpisah untuk teman sekelas:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(`${course.id}-catatan`, catatanPath)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-brand-500/50 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
                    >
                      {copiedKey === `${course.id}-catatan` ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" />
                          <span>Salin Link Catatan</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(`${course.id}-latihan`, latihanPath)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-300 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-900 transition-colors duration-150 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-200 dark:hover:bg-brand-900/60"
                    >
                      {copiedKey === `${course.id}-latihan` ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Salin Link Latihan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
};
