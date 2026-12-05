import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookmarkCheck,
  Check,
  Columns2,
  Compass,
  GraduationCap,
  Maximize2,
  SlidersHorizontal,
  X
} from 'lucide-react';
import type { Chapter } from '../../types/course';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { RichText } from '../common/RichText';
import { SimulatorRouter } from '../simulators/SimulatorRouter';

interface ChapterViewProps {
  chapter: Chapter;
  prevChapter?: Chapter;
  nextChapter?: Chapter;
  courseCodeBadge?: string;
  understoodSections: string[];
  onToggleUnderstood: (sectionKey: string) => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenUas: () => void;
}

type DesktopLayoutMode = 'split' | 'focus-sim' | 'focus-read';
type MobileTab = 'read' | 'sim';

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  prevChapter,
  nextChapter,
  courseCodeBadge,
  understoodSections,
  onToggleUnderstood,
  onSelectChapter,
  onOpenUas
}) => {
  const [layoutMode, setLayoutMode] = useState<DesktopLayoutMode>('split');
  const [mobileTab, setMobileTab] = useState<MobileTab>('read');
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  // Close expanded simulator modal on Escape
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Reset mobile tab to read on chapter change if desired, or keep user's current view
  useEffect(() => {
    setModalOpen(false);
  }, [chapter.id]);

  const simulatorHeader = (isModal: boolean) => (
    <div className="mb-3.5 flex items-start justify-between gap-3 border-b border-border-light pb-3 dark:border-border-dark">
      <div className="min-w-0">
        <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Simulator State Nyata</span>
        </div>
        <h3 className="mt-1 font-display text-lg font-bold text-ink dark:text-ink-dark">
          {chapter.simulatorTitle}
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
          {chapter.simulatorCaption}
        </p>
      </div>

      {isModal ? (
        <button
          type="button"
          onClick={() => setModalOpen(false)}
          aria-label="Tutup mode layar penuh"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
        >
          <X className="h-3.5 w-3.5" />
          <span>Tutup</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Perluas simulator ke modal layar penuh"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-paper-subtle/80 px-2.5 py-1.5 text-xs font-semibold text-ink-muted transition-colors duration-150 hover:border-brand-500/50 hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark-muted dark:hover:text-ink-dark"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Perluas</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Chapter Editorial Header */}
      <header className="mb-6 border-b border-border-light pb-5 dark:border-border-dark">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-paper-subtle px-2 py-0.5 font-mono text-xs font-bold text-brand-800 dark:bg-surface-dark-subtle dark:text-brand-300">
              BAB {chapter.number}
            </span>
            {chapter.uasBadge && (
              <span className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                {chapter.uasBadge}
              </span>
            )}
            <span className="font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
              Sumber: {chapter.sourceSlides.join(' + ')}
            </span>
          </div>

          {/* Desktop Layout Switcher (Split | Fokus Simulator | Fokus Materi) */}
          <div className="hidden items-center gap-1 rounded-xl border border-border-light bg-paper-subtle p-1 lg:inline-flex dark:border-border-dark dark:bg-surface-dark-subtle">
            {(
              [
                ['split', 'Split', Columns2],
                ['focus-sim', 'Fokus Simulator', SlidersHorizontal],
                ['focus-read', 'Fokus Materi', BookOpen]
              ] as const
            ).map(([id, label, Icon]) => {
              const active = layoutMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLayoutMode(id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
                    active
                      ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                      : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted dark:hover:text-ink-dark'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[2.1rem] dark:text-ink-dark">
          {chapter.title}
        </h1>

        {/* Mobile / Tablet Tab Switcher (Materi Bab vs Simulator Interaktif) */}
        <div className="mt-4 flex rounded-xl border border-border-light bg-paper-subtle p-1 lg:hidden dark:border-border-dark dark:bg-surface-dark-subtle">
          <button
            type="button"
            onClick={() => setMobileTab('read')}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors duration-150 ${
              mobileTab === 'read'
                ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Materi Bab</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('sim')}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors duration-150 ${
              mobileTab === 'sim'
                ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Simulator Interaktif</span>
          </button>
        </div>
      </header>

      {/* Main Split / Focus Workspace */}
      <div
        className={
          layoutMode === 'split'
            ? 'grid grid-cols-1 items-start gap-8 lg:grid-cols-12'
            : 'block'
        }
      >
        {/* LEFT COLUMN: Editorial Reading & Pure Notasi Algoritma */}
        <div
          className={`min-w-0 space-y-8 ${
            mobileTab === 'sim' ? 'hidden lg:block' : 'block'
          } ${
            layoutMode === 'focus-sim'
              ? 'lg:hidden'
              : layoutMode === 'focus-read'
                ? 'mx-auto max-w-4xl'
                : 'lg:col-span-6'
          }`}
        >
          {layoutMode === 'focus-read' && (
            <div className="hidden justify-end lg:flex">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-300 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-200 dark:hover:bg-brand-900/60"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Buka Simulator di Modal</span>
              </button>
            </div>
          )}

          {/* "Intinya Gini" 3-Point Box */}
          <section className="rounded-2xl border border-brand-300/70 bg-brand-50/60 p-5 dark:border-brand-900/80 dark:bg-brand-950/30">
            <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              <Compass className="h-4 w-4" />
              <span>Intinya Gini (3 Poin Cepat)</span>
            </div>
            <ol className="space-y-2 text-[15px] leading-relaxed text-ink dark:text-ink-dark">
              {chapter.intinyaGini.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-700 font-mono text-[11px] font-bold text-white dark:bg-brand-400 dark:text-zinc-950">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Sections */}
          {chapter.sections.map((section) => {
            const sectionKey = `${chapter.id}::${section.id}`;
            const isUnderstood = understoodSections.includes(sectionKey);

            return (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-20 space-y-4 border-b border-border-light pb-8 last:border-b-0 dark:border-border-dark"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl dark:text-ink-dark">
                    {section.title}
                  </h2>

                  <button
                    type="button"
                    onClick={() => onToggleUnderstood(sectionKey)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                      isUnderstood
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-border-light bg-surface text-ink-muted hover:border-brand-500/60 hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
                    }`}
                  >
                    {isUnderstood ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Sudah Paham</span>
                      </>
                    ) : (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        <span>Tandai Sudah Paham</span>
                      </>
                    )}
                  </button>
                </div>

                {section.analogy && (
                  <div className="rounded-xl border-l-4 border-brand-600 bg-paper-subtle/80 px-4 py-3 text-[15px] leading-relaxed text-ink dark:border-brand-400 dark:bg-surface-dark-subtle/80 dark:text-ink-dark">
                    <span className="mr-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
                      Analogi:
                    </span>
                    <RichText text={section.analogy} />
                  </div>
                )}

                <div className="max-w-[68ch] space-y-3.5 text-[16px] leading-[1.72] text-ink dark:text-ink-dark">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>

                {section.notations && section.notations.length > 0 && (
                  <div className="space-y-3 pt-1">
                    {section.notations.map((nb) => (
                      <NotationCodeBlock
                        key={nb.id}
                        title={nb.title}
                        subtitle={nb.subtitle}
                        code={nb.code}
                        badge={nb.badge ?? courseCodeBadge}
                        variant={nb.variant}
                      />
                    ))}
                  </div>
                )}

                {section.tables && section.tables.length > 0 && (
                  <div className="space-y-4 pt-1">
                    {section.tables.map((tbl, tIdx) => (
                      <div
                        key={tIdx}
                        className="overflow-hidden rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark"
                      >
                        <div className="border-b border-border-light bg-paper-subtle/70 px-3.5 py-2 text-xs font-semibold text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark">
                          {tbl.title}
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-border-light bg-paper-subtle/40 dark:border-border-dark dark:bg-surface-dark-subtle/50">
                                {tbl.headers.map((h, hIdx) => (
                                  <th
                                    key={hIdx}
                                    className="px-3 py-2 font-semibold text-ink dark:text-ink-dark"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border-light dark:divide-border-dark">
                              {tbl.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-paper-subtle/40 dark:hover:bg-surface-dark-subtle/40">
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-3 py-2 align-top leading-snug ${
                                        cIdx === 0
                                          ? 'font-mono font-semibold text-brand-800 dark:text-brand-300'
                                          : 'text-ink dark:text-ink-dark'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        {tbl.footnote && (
                          <div className="border-t border-border-light bg-paper-subtle/40 px-3.5 py-2 text-[11px] text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle/40 dark:text-ink-dark-muted">
                            {tbl.footnote}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.examTraps && section.examTraps.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {section.examTraps.map((trap, trIdx) => (
                      <div
                        key={trIdx}
                        className="flex items-start gap-3 rounded-xl border border-amber-300/90 bg-amber-50/90 p-4 text-amber-950 dark:border-amber-800/80 dark:bg-amber-950/35 dark:text-amber-100"
                      >
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div className="space-y-1 text-sm">
                          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            Peringatan Jebakan Ujian
                          </div>
                          <div className="font-semibold">{trap.title}</div>
                          <p className="text-[13.5px] leading-relaxed opacity-95">{trap.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}

          {/* Chapter Prev / Next Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectChapter(prevChapter.id)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-light bg-surface px-4 py-2.5 text-left text-xs font-semibold text-ink transition-colors duration-150 hover:border-brand-500/50 hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" />
                <span>
                  Bab {prevChapter.number}: {prevChapter.shortTitle}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextChapter ? (
              <button
                type="button"
                onClick={() => onSelectChapter(nextChapter.id)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-right text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
              >
                <span>
                  Lanjut Bab {nextChapter.number}: {nextChapter.shortTitle}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenUas}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
              >
                <GraduationCap className="h-4 w-4" />
                <span>Uji Pemahaman di Mockup UAS</span>
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Scroll-safe Sticky Real-State Interactive Simulator */}
        <aside
          id="interactive-simulator"
          className={`min-w-0 scroll-mt-20 ${
            mobileTab === 'read' ? 'hidden lg:block' : 'block'
          } ${
            layoutMode === 'focus-read'
              ? 'lg:hidden'
              : layoutMode === 'focus-sim'
                ? 'mx-auto max-w-5xl'
                : 'lg:sticky lg:top-[4.25rem] lg:col-span-6'
          }`}
        >
          <div
            className={`flex min-w-0 max-w-full flex-col rounded-2xl border border-border-light bg-surface p-4 shadow-xs sm:p-5 dark:border-border-dark dark:bg-surface-dark ${
              layoutMode === 'split' ? 'lg:max-h-[calc(100vh-5.25rem)]' : ''
            }`}
          >
            <div className="min-w-0 shrink-0">{simulatorHeader(false)}</div>
            <div className={`min-w-0 max-w-full ${layoutMode === 'split' ? 'min-h-0 flex-1 overflow-y-auto pr-1' : ''}`}>
              <SimulatorRouter simulatorId={chapter.simulatorId} />
            </div>
          </div>
        </aside>
      </div>

      {/* Fullscreen Expanded Simulator Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={chapter.simulatorTitle}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-5xl min-w-0 flex-col rounded-2xl border border-border-light bg-surface p-4 shadow-2xl sm:p-6 dark:border-border-dark dark:bg-surface-dark"
          >
            <div className="min-w-0 shrink-0">{simulatorHeader(true)}</div>
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
              <SimulatorRouter simulatorId={chapter.simulatorId} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
