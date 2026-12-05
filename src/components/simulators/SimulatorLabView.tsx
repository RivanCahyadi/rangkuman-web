import React from 'react';
import { BookOpen, SlidersHorizontal } from 'lucide-react';
import type { CourseData } from '../../types/course';
import { SimulatorRouter } from './SimulatorRouter';

interface SimulatorLabViewProps {
  course: CourseData;
  selectedChapterId: string;
  onSelectChapterId: (chapterId: string) => void;
  onOpenChapter: (chapterId: string) => void;
}

export const SimulatorLabView: React.FC<SimulatorLabViewProps> = ({
  course,
  selectedChapterId,
  onSelectChapterId,
  onOpenChapter
}) => {
  const activeChapter =
    course.chapters.find((c) => c.id === selectedChapterId) ?? course.chapters[0];

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Lab Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-light pb-4 dark:border-border-dark">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-300/80 bg-brand-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Lab Simulator · {course.chapters.length} Alat Interaktif</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl dark:text-ink-dark">
            Pusat Simulator State Nyata {course.code}
          </h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-ink-dark-muted">
            Akses langsung seluruh simulator dengan ruang kanvas penuh tanpa terpotong teks bacaan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenChapter(activeChapter.id)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-light bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:border-brand-500/60 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
        >
          <BookOpen className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" />
          <span>Buka Materi Bab {activeChapter.number}</span>
        </button>
      </div>

      {/* Simulator Selector Strip */}
      <div className="flex flex-wrap gap-1.5">
        {course.chapters.map((ch) => {
          const active = ch.id === activeChapter.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChapterId(ch.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                active
                  ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                  : 'border-border-light bg-surface text-ink-muted hover:border-brand-500/40 hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark'
              }`}
            >
              <span className="font-mono text-[11px] font-bold opacity-80 tabular-nums">
                {ch.number}
              </span>
              <span>{ch.shortTitle}</span>
              {ch.uasBadge && (
                <span
                  className={`rounded px-1 py-0.2 font-mono text-[9px] font-bold ${
                    active
                      ? 'bg-white/20 text-white dark:bg-black/20 dark:text-zinc-950'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  UAS
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Full-Width Simulator Card */}
      <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-border-light bg-surface p-4 shadow-xs sm:p-6 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border-light pb-3.5 dark:border-border-dark">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Bab {activeChapter.number} · {activeChapter.sourceSlides.join(' + ')}
            </div>
            <h2 className="mt-0.5 font-display text-xl font-bold text-ink dark:text-ink-dark">
              {activeChapter.simulatorTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
              {activeChapter.simulatorCaption}
            </p>
          </div>
        </div>

        <div className="w-full min-w-0">
          <SimulatorRouter simulatorId={activeChapter.simulatorId} />
        </div>
      </section>
    </div>
  );
};
