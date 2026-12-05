import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Moon,
  PanelLeftClose,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X
} from 'lucide-react';
import type { CourseData } from '../../types/course';

interface SidebarProps {
  course: CourseData;
  activeView: 'chapter' | 'lab' | 'uas';
  activeChapterId: string;
  understoodSections: string[];
  totalSections: number;
  dark: boolean;
  mobileOpen: boolean;
  onGoHome: () => void;
  onSelectChapter: (chapterId: string) => void;
  onSelectLab: () => void;
  onSelectUas: () => void;
  onToggleTheme: () => void;
  onResetProgress: () => void;
  onCollapseDesktop: () => void;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  course,
  activeView,
  activeChapterId,
  understoodSections,
  totalSections,
  dark,
  mobileOpen,
  onGoHome,
  onSelectChapter,
  onSelectLab,
  onSelectUas,
  onToggleTheme,
  onResetProgress,
  onCollapseDesktop,
  onCloseMobile
}) => {
  const pct = totalSections > 0 ? Math.round((understoodSections.length / totalSections) * 100) : 0;

  const content = (
    <div className="flex h-full flex-col bg-surface dark:bg-surface-dark">
      {/* Back to All Courses Link */}
      <div className="border-b border-border-light px-3 py-2 dark:border-border-dark">
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onGoHome();
            onCloseMobile();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] font-semibold text-brand-700 transition-colors duration-150 hover:bg-paper-subtle hover:text-brand-900 dark:text-brand-400 dark:hover:bg-surface-dark-subtle dark:hover:text-brand-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Semua Mata Kuliah</span>
        </a>
      </div>

      {/* Course Title Header */}
      <div className="flex items-start justify-between gap-2 border-b border-border-light px-4 py-3.5 dark:border-border-dark">
        <div className="min-w-0">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            {course.code} · ITB
          </div>
          <div className="mt-0.5 font-display text-base leading-snug font-bold text-ink dark:text-ink-dark">
            {course.name}
          </div>
        </div>
        <button
          type="button"
          onClick={onCollapseDesktop}
          aria-label="Sembunyikan sidebar"
          className="hidden cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-paper-subtle hover:text-ink lg:inline-flex dark:text-ink-dark-muted dark:hover:bg-surface-dark-subtle"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu"
          className="inline-flex cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-paper-subtle lg:hidden dark:text-ink-dark-muted dark:hover:bg-surface-dark-subtle"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Study Progress Bar */}
      <div className="border-b border-border-light px-4 py-3 dark:border-border-dark">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink-muted dark:text-ink-dark-muted">Kesiapan Belajar</span>
          <span className="font-mono font-bold text-brand-700 tabular-nums dark:text-brand-300">
            {pct}% ({understoodSections.length}/{totalSections})
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-subtle dark:bg-surface-dark-subtle">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300 dark:bg-brand-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Prominent Shortcuts: Mockup UAS & Lab Simulator */}
      <div className="space-y-2 px-3 pt-3">
        <button
          type="button"
          onClick={() => {
            onSelectUas();
            onCloseMobile();
          }}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors duration-150 ${
            activeView === 'uas'
              ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
              : 'border-brand-300/80 bg-brand-50/70 text-brand-900 hover:bg-brand-100/70 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200 dark:hover:bg-brand-950/70'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span>Mockup Simulasi UAS</span>
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
              activeView === 'uas'
                ? 'bg-white/20 text-white dark:bg-black/15 dark:text-zinc-950'
                : 'bg-brand-700 text-white dark:bg-brand-400 dark:text-zinc-950'
            }`}
          >
            {course.uasQuestions.length} Soal
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectLab();
            onCloseMobile();
          }}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors duration-150 ${
            activeView === 'lab'
              ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
              : 'border-border-light bg-paper-subtle/70 text-ink hover:border-brand-500/50 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark dark:hover:bg-zinc-800'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            <span>Lab Simulator</span>
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
              activeView === 'lab'
                ? 'bg-white/20 text-white dark:bg-black/15 dark:text-zinc-950'
                : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            {course.chapters.length} Alat
          </span>
        </button>
      </div>

      {/* Chapters List */}
      <nav aria-label="Daftar Bab" className="flex-1 overflow-y-auto px-3 py-3">
        <div className="mb-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
          Daftar Bab &amp; Materi
        </div>
        <ul className="space-y-1">
          {course.chapters.map((ch) => {
            const isActive = activeView === 'chapter' && activeChapterId === ch.id;
            const doneCount = ch.sections.filter((s) =>
              understoodSections.includes(`${ch.id}::${s.id}`)
            ).length;
            const allDone = doneCount === ch.sections.length && ch.sections.length > 0;

            return (
              <li key={ch.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(ch.id);
                    onCloseMobile();
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
                    isActive
                      ? 'bg-paper-subtle font-semibold text-brand-800 ring-1 ring-brand-500/30 dark:bg-surface-dark-subtle dark:text-brand-300'
                      : 'text-ink-muted hover:bg-paper-subtle/60 hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-subtle/60 dark:hover:text-ink-dark'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold opacity-70 tabular-nums">
                      {ch.number}
                    </span>
                    <span className="truncate">{ch.shortTitle}</span>
                  </span>
                  {allDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : ch.uasBadge ? (
                    <span className="shrink-0 rounded bg-amber-100 px-1 py-0.5 font-mono text-[9px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      UAS
                    </span>
                  ) : (
                    <BookOpen className="h-3 w-3 shrink-0 opacity-35" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Utilities */}
      <div className="flex items-center justify-between gap-2 border-t border-border-light px-3 py-3 dark:border-border-dark">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border-light bg-paper-subtle/70 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark dark:hover:bg-zinc-800"
        >
          {dark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-brand-700" />}
          <span>{dark ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>

        <button
          type="button"
          onClick={onResetProgress}
          title="Reset semua progres belajar"
          aria-label="Reset semua progres belajar"
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border-light bg-surface p-1.5 text-ink-muted transition-colors duration-150 hover:border-rose-400 hover:text-rose-600 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden h-screen w-68 shrink-0 border-r border-border-light lg:sticky lg:top-0 lg:block dark:border-border-dark">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[84vw] border-r border-border-light shadow-xl dark:border-border-dark">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
