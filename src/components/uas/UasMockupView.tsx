import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  GraduationCap,
  HelpCircle,
  Play,
  RotateCcw,
  Send,
  XCircle
} from 'lucide-react';
import type { CourseData, UasAttemptSummary, UasQuestion } from '../../types/course';
import { NotationCodeBlock } from '../common/NotationCodeBlock';

interface UasMockupViewProps {
  course: CourseData;
  essayDrafts: Record<string, string>;
  lastAttempt?: UasAttemptSummary;
  onSaveEssayDraft: (questionId: string, draft: string) => void;
  onSaveAttempt: (summary: UasAttemptSummary) => void;
  onJumpToSection: (chapterId: string, sectionId: string) => void;
}

type Mode = 'study' | 'exam';
type ExamStage = 'setup' | 'running' | 'review';
type ReviewFilter = 'all' | 'wrong' | 'flagged';

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*-\s*/g, '-');
}

function isTraceCorrect(q: UasQuestion, rawInput: string): boolean {
  const norm = normalizeAnswer(rawInput);
  if (!norm) return false;
  return (q.acceptedAnswers ?? []).some((ans) => normalizeAnswer(ans) === norm);
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const UasMockupView: React.FC<UasMockupViewProps> = ({
  course,
  essayDrafts,
  lastAttempt,
  onSaveEssayDraft,
  onSaveAttempt,
  onJumpToSection
}) => {
  const [mode, setMode] = useState<Mode>('study');
  const [stage, setStage] = useState<ExamStage>('setup');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [examMinutes, setExamMinutes] = useState<number>(90);
  const [secondsLeft, setSecondsLeft] = useState<number>(90 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [mcAnswers, setMcAnswers] = useState<Record<string, number>>({});
  const [traceAnswers, setTraceAnswers] = useState<Record<string, string>>({});
  const [rubricChecks, setRubricChecks] = useState<Record<string, string[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [checkedInStudy, setCheckedInStudy] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  // Reset UI view state when switching between courses (e.g., IF2110 <-> IF2130)
  useEffect(() => {
    setMode('study');
    setStage('setup');
    setChapterFilter('all');
    setCurrentIdx(0);
    setMcAnswers({});
    setTraceAnswers({});
    setRubricChecks({});
    setFlagged({});
    setCheckedInStudy({});
    setShowHint({});
    setReviewFilter('all');
  }, [course.id]);

  const questionCounts = useMemo(() => {
    let mc = 0;
    let trace = 0;
    let essay = 0;
    let pastUas = 0;
    for (const q of course.uasQuestions) {
      if (q.type === 'multiple-choice') mc += 1;
      else if (q.type === 'trace-input') trace += 1;
      else essay += 1;
      if (q.isPastUas) pastUas += 1;
    }
    return { mc, trace, essay, pastUas };
  }, [course.uasQuestions]);

  const chapterFilters = useMemo(() => {
    const countsByChapter = new Map<string, number>();
    for (const q of course.uasQuestions) {
      countsByChapter.set(q.chapterId, (countsByChapter.get(q.chapterId) ?? 0) + 1);
    }
    const filters: { id: string; label: string }[] = [
      { id: 'all', label: `Semua (${course.uasQuestions.length})` }
    ];
    if (questionCounts.pastUas > 0) {
      filters.push({
        id: 'past-uas',
        label: `Fokus UAS (${questionCounts.pastUas})`
      });
    }
    for (const ch of course.chapters) {
      if (countsByChapter.has(ch.id)) {
        filters.push({
          id: ch.id,
          label: ch.shortTitle
        });
      }
    }
    return filters;
  }, [course.chapters, course.uasQuestions, questionCounts.pastUas]);

  const activeQuestions = useMemo(() => {
    if (mode === 'exam') return course.uasQuestions;
    if (chapterFilter === 'all') return course.uasQuestions;
    if (chapterFilter === 'past-uas') return course.uasQuestions.filter((q) => q.isPastUas);
    return course.uasQuestions.filter((q) => q.chapterId === chapterFilter);
  }, [course.uasQuestions, mode, chapterFilter]);

  const safeIdx = Math.min(currentIdx, Math.max(0, activeQuestions.length - 1));
  const currentQ = activeQuestions[safeIdx];

  // Countdown timer in Exam Mode
  useEffect(() => {
    if (mode !== 'exam' || stage !== 'running') return;
    const interval = setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stage]);

  const computeQuestionScore = (q: UasQuestion): { earned: number; max: number; isFull: boolean; isAnswered: boolean } => {
    if (q.type === 'multiple-choice') {
      const sel = mcAnswers[q.id];
      const answered = sel !== undefined;
      const correct = answered && sel === q.correctOptionIndex;
      return { earned: correct ? 10 : 0, max: 10, isFull: correct, isAnswered: answered };
    }
    if (q.type === 'trace-input') {
      const val = traceAnswers[q.id] ?? '';
      const answered = val.trim().length > 0;
      const correct = isTraceCorrect(q, val);
      return { earned: correct ? 15 : 0, max: 15, isFull: correct, isAnswered: answered };
    }
    // essay-rubric
    const draft = (essayDrafts[q.id] ?? '').trim();
    const checkedIds = rubricChecks[q.id] ?? [];
    const maxPts = (q.rubric ?? []).reduce((sum, r) => sum + r.points, 0) || 100;
    const earnedPts = (q.rubric ?? [])
      .filter((r) => checkedIds.includes(r.id))
      .reduce((sum, r) => sum + r.points, 0);
    // Scale essay weight to 25 points each in combined score
    const scaledMax = 25;
    const scaledEarned = Math.round((earnedPts / maxPts) * scaledMax);
    return {
      earned: scaledEarned,
      max: scaledMax,
      isFull: earnedPts >= maxPts * 0.75,
      isAnswered: draft.length > 0 || checkedIds.length > 0
    };
  };

  const scoreSummary = useMemo(() => {
    let earned = 0;
    let total = 0;
    const breakdown: Record<string, { earned: number; total: number; label: string }> = {};
    for (const q of activeQuestions) {
      const res = computeQuestionScore(q);
      earned += res.earned;
      total += res.max;
      if (!breakdown[q.chapterId]) {
        breakdown[q.chapterId] = { earned: 0, total: 0, label: q.chapterLabel };
      }
      breakdown[q.chapterId].earned += res.earned;
      breakdown[q.chapterId].total += res.max;
    }
    const percent = total > 0 ? Math.round((earned / total) * 100) : 0;
    return { earned, total, percent, breakdown };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestions, mcAnswers, traceAnswers, rubricChecks, essayDrafts]);

  const handleStartExam = () => {
    setMcAnswers({});
    setTraceAnswers({});
    setRubricChecks({});
    setFlagged({});
    setCheckedInStudy({});
    setShowHint({});
    setCurrentIdx(0);
    setSecondsLeft(examMinutes * 60);
    setElapsedSeconds(0);
    setStage('running');
  };

  const handleFinishExam = () => {
    setStage('review');
    onSaveAttempt({
      timestamp: new Date().toISOString(),
      mode,
      scorePercent: scoreSummary.percent,
      earnedPoints: scoreSummary.earned,
      totalPoints: scoreSummary.total,
      durationSeconds: elapsedSeconds,
      chapterBreakdown: scoreSummary.breakdown
    });
  };

  // Re-save attempt summary when self-check rubric updated in review stage
  useEffect(() => {
    if (stage === 'review') {
      onSaveAttempt({
        timestamp: new Date().toISOString(),
        mode,
        scorePercent: scoreSummary.percent,
        earnedPoints: scoreSummary.earned,
        totalPoints: scoreSummary.total,
        durationSeconds: elapsedSeconds,
        chapterBreakdown: scoreSummary.breakdown
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rubricChecks]);

  const toggleRubric = (qId: string, critId: string) => {
    setRubricChecks((prev) => {
      const cur = prev[qId] ?? [];
      const exists = cur.includes(critId);
      return {
        ...prev,
        [qId]: exists ? cur.filter((id) => id !== critId) : [...cur, critId]
      };
    });
  };

  const isRevealed = (qId: string) => {
    if (stage === 'review') return true;
    if (mode === 'study') return Boolean(checkedInStudy[qId]);
    return false;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-light pb-5 dark:border-border-dark">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-300/80 bg-brand-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>{course.uasBadgeText ?? 'Dual-Mode Mockup UAS'}</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl dark:text-ink-dark">
            Simulasi UAS {course.code} {course.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted dark:text-ink-dark-muted">
            {course.uasSummaryText ??
              `Mencakup ${course.uasQuestions.length} soal campuran (${questionCounts.mc} Pilihan Ganda, ${questionCounts.trace} Trace Hitungan/Output, dan ${questionCounts.essay} Soal Uraian lengkap dengan rubrik penilaian mandiri).`}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
          <button
            type="button"
            onClick={() => {
              setMode('study');
              setStage('running');
              setCurrentIdx(0);
            }}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              mode === 'study'
                ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
            }`}
          >
            Mode Latihan (Study)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('exam');
              setStage('setup');
            }}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              mode === 'exam'
                ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
            }`}
          >
            Mode Simulasi UAS (Exam)
          </button>
        </div>
      </div>

      {/* EXAM SETUP PANEL */}
      {mode === 'exam' && stage === 'setup' && (
        <div className="grid gap-5 md:grid-cols-3">
          <div className="space-y-4 rounded-2xl border border-border-light bg-surface p-6 md:col-span-2 dark:border-border-dark dark:bg-surface-dark">
            <h2 className="font-display text-xl font-bold text-ink dark:text-ink-dark">
              Atur Sesi Simulasi UAS (Timer &amp; Evaluasi Tertahan)
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-dark-muted">
              {course.uasExamNote ??
                `Dalam mode ujian, seluruh ${course.uasQuestions.length} soal dikerjakan dengan hitung mundur. Pembahasan dan kunci jawaban baru dibuka sesudah tombol Kumpulkan & Lihat Nilai ditekan (atau otomatis saat waktu habis).`}
            </p>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-dark-muted">
                Pilih Durasi Timer
              </div>
              <div className="flex flex-wrap gap-2">
                {[30, 60, 90, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setExamMinutes(m)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold tabular-nums transition-colors duration-150 ${
                      examMinutes === m
                        ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                        : 'border-border-light bg-paper-subtle/60 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>{m} Menit</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleStartExam}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950 dark:hover:bg-brand-300"
              >
                <Play className="h-4 w-4" />
                <span>Mulai Simulasi UAS ({examMinutes} Menit)</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-border-light bg-paper-subtle/70 p-5 dark:border-border-dark dark:bg-surface-dark-subtle/70">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Komposisi Soal UAS
            </h3>
            <ul className="space-y-2 text-xs text-ink dark:text-ink-dark">
              <li className="flex justify-between">
                <span>Pilihan Ganda Konseptual</span>
                <span className="font-mono font-bold tabular-nums">{questionCounts.mc} soal</span>
              </li>
              <li className="flex justify-between">
                <span>Trace Hitungan / Output</span>
                <span className="font-mono font-bold tabular-nums">{questionCounts.trace} soal</span>
              </li>
              <li className="flex justify-between">
                <span>Uraian Pola UAS + Rubrik</span>
                <span className="font-mono font-bold text-brand-700 tabular-nums dark:text-brand-300">
                  {questionCounts.essay} soal
                </span>
              </li>
            </ul>
            {lastAttempt && (
              <div className="mt-3 border-t border-border-light pt-3 text-xs dark:border-border-dark">
                <div className="text-ink-muted dark:text-ink-dark-muted">Percobaan terakhir:</div>
                <div className="mt-1 font-mono text-lg font-bold text-brand-700 tabular-nums dark:text-brand-300">
                  {lastAttempt.scorePercent}% ({lastAttempt.earnedPoints}/{lastAttempt.totalPoints} poin)
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STUDY MODE FILTER BAR */}
      {mode === 'study' && stage !== 'review' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-light bg-surface px-3.5 py-2.5 dark:border-border-dark dark:bg-surface-dark">
          <div className="flex flex-wrap items-center gap-1.5">
            {chapterFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setChapterFilter(f.id);
                  setCurrentIdx(0);
                  if (stage === 'setup') setStage('running');
                }}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  chapterFilter === f.id
                    ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                    : 'border-border-light bg-paper-subtle/50 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleFinishExam}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-brand-600/50 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-900 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200 dark:hover:bg-brand-900/60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Lihat Ringkasan Skor</span>
          </button>
        </div>
      )}

      {/* RUNNING WORKSPACE (Both Study Mode & Exam Mode) */}
      {(mode === 'study' ? stage !== 'review' : stage === 'running') && currentQ && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Question Panel */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-border-light bg-surface p-5 sm:p-6 dark:border-border-dark dark:bg-surface-dark">
              {/* Top Question Meta */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-paper-subtle px-2 py-0.5 font-mono text-xs font-bold text-ink tabular-nums dark:bg-surface-dark-subtle dark:text-ink-dark">
                    Soal {safeIdx + 1} / {activeQuestions.length}
                  </span>
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
                    {currentQ.chapterLabel}
                  </span>
                  {currentQ.isPastUas && (
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                      {currentQ.pastUasLabel ?? 'UAS 2025/2026'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFlagged((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                    flagged[currentQ.id]
                      ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                      : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{flagged[currentQ.id] ? 'Ditandai Ragu' : 'Tandai Ragu'}</span>
                </button>
              </div>

              {/* Prompt */}
              <div className="whitespace-pre-line text-[15px] leading-relaxed text-ink dark:text-ink-dark">
                {currentQ.prompt}
              </div>

              {currentQ.notationSnippet && (
                <div className="mt-4">
                  <NotationCodeBlock
                    code={currentQ.notationSnippet}
                    badge={course.codeBlockDefaultBadge}
                    compact
                  />
                </div>
              )}

              {/* Answer Input by Question Type */}
              <div className="mt-5 space-y-3">
                {currentQ.type === 'multiple-choice' && currentQ.options && (
                  <div className="space-y-2">
                    {currentQ.options.map((opt, idx) => {
                      const selected = mcAnswers[currentQ.id] === idx;
                      const revealed = isRevealed(currentQ.id);
                      const isCorrectOpt = idx === currentQ.correctOptionIndex;
                      let stateCls =
                        'border-border-light bg-paper-subtle/40 hover:border-brand-500/60 dark:border-border-dark dark:bg-surface-dark-subtle/40';
                      if (revealed) {
                        if (isCorrectOpt) {
                          stateCls =
                            'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100';
                        } else if (selected && !isCorrectOpt) {
                          stateCls =
                            'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100';
                        }
                      } else if (selected) {
                        stateCls =
                          'border-brand-600 bg-brand-50 text-brand-950 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-100';
                      }

                      return (
                        <button
                          key={`${stage}-${currentQ.id}-${idx}`}
                          type="button"
                          onClick={() => {
                            setMcAnswers((prev) => ({ ...prev, [currentQ.id]: idx }));
                            if (mode === 'study') {
                              setCheckedInStudy((prev) => ({ ...prev, [currentQ.id]: true }));
                            }
                          }}
                          className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${stateCls}`}
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current font-mono text-xs font-bold">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQ.type === 'trace-input' && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                      Jawaban Trace ({currentQ.inputFormatHint})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={traceAnswers[currentQ.id] ?? ''}
                        onChange={(e) => setTraceAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))}
                        placeholder={currentQ.inputPlaceholder}
                        className="flex-1 rounded-xl border border-border-light bg-paper-subtle/50 px-3.5 py-2.5 font-mono text-sm text-ink focus:border-brand-600 focus:outline-none dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
                      />
                      {mode === 'study' && (
                        <button
                          type="button"
                          onClick={() => setCheckedInStudy((prev) => ({ ...prev, [currentQ.id]: true }))}
                          className="cursor-pointer rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
                        >
                          Periksa Jawaban
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {currentQ.type === 'essay-rubric' && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <label className="font-semibold text-ink-muted dark:text-ink-dark-muted">
                        {course.essayDraftLabel ?? 'Draf Jawaban (tersimpan otomatis di browser)'}
                      </label>
                      {course.essayDraftTip && (
                        <span className="font-mono text-[11px] text-brand-700 dark:text-brand-300">
                          {course.essayDraftTip}
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={9}
                      value={essayDrafts[currentQ.id] ?? ''}
                      onChange={(e) => onSaveEssayDraft(currentQ.id, e.target.value)}
                      placeholder={
                        course.essayDraftPlaceholder ??
                        'Tulis poin-poin jawaban atau langkah perhitunganmu di sini sebelum membuka kunci...'
                      }
                      className="w-full rounded-xl border border-border-light bg-paper-subtle/40 p-3.5 font-mono text-xs leading-relaxed text-ink focus:border-brand-600 focus:outline-none dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
                    />
                    {mode === 'study' && (
                      <button
                        type="button"
                        onClick={() => setCheckedInStudy((prev) => ({ ...prev, [currentQ.id]: true }))}
                        className="cursor-pointer rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
                      >
                        Buka Jawaban Referensi &amp; Rubrik Penilaian Mandiri
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Study Mode Hint Button */}
              {mode === 'study' && !isRevealed(currentQ.id) && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-brand-700 hover:underline dark:text-brand-400"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>{showHint[currentQ.id] ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk (Hint)'}</span>
                  </button>
                  {showHint[currentQ.id] && (
                    <div className="mt-2 rounded-lg border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs text-brand-950 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-200">
                      {currentQ.hint}
                    </div>
                  )}
                </div>
              )}

              {/* Study Mode Instant Feedback */}
              {isRevealed(currentQ.id) && (
                <div className="mt-5 space-y-3 border-t border-border-light pt-4 dark:border-border-dark">
                  {currentQ.type !== 'essay-rubric' && (
                    <div
                      className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                        computeQuestionScore(currentQ).isFull
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                          : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                      }`}
                    >
                      {computeQuestionScore(currentQ).isFull ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                      <div>
                        <div className="font-semibold">
                          {computeQuestionScore(currentQ).isFull ? 'Tepat!' : 'Belum Tepat'}
                          {currentQ.type === 'trace-input' && currentQ.acceptedAnswers && (
                            <span className="ml-2 font-mono text-xs">
                              (Kunci: {currentQ.acceptedAnswers[0]})
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed opacity-95">{currentQ.explanation}</p>
                      </div>
                    </div>
                  )}

                  {currentQ.type === 'essay-rubric' && currentQ.referenceSolution && (
                    <div className="space-y-3">
                      <NotationCodeBlock
                        title={course.referenceSolutionTitle ?? 'Jawaban Referensi Resmi'}
                        code={currentQ.referenceSolution}
                        badge={course.codeBlockDefaultBadge ?? 'Referensi UAS'}
                        variant="uas-pattern"
                        compact
                      />
                      <div className="rounded-xl border border-border-light bg-paper-subtle/70 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle">
                        <div className="mb-2 text-xs font-semibold text-ink dark:text-ink-dark">
                          Rubrik Self-Check (Centang kriteria yang sudah terpenuhi di drafmu):
                        </div>
                        <div className="space-y-2">
                          {(currentQ.rubric ?? []).map((crit) => {
                            const checked = (rubricChecks[currentQ.id] ?? []).includes(crit.id);
                            return (
                              <label
                                key={crit.id}
                                className="flex cursor-pointer items-start gap-2.5 text-xs text-ink dark:text-ink-dark"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleRubric(currentQ.id, crit.id)}
                                  className="mt-0.5 h-4 w-4 accent-brand-600"
                                />
                                <span className="flex-1 leading-snug">
                                  {crit.label}{' '}
                                  <span className="font-mono font-semibold text-brand-700 dark:text-brand-300">
                                    (+{crit.points} poin)
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                        <strong>Catatan Koreksi:</strong> {currentQ.explanation}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onJumpToSection(currentQ.chapterId, currentQ.sectionId)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-paper-subtle px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-50 dark:border-border-dark dark:bg-surface-dark-subtle dark:text-brand-300 dark:hover:bg-brand-950/50"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Pelajari Ulang Topik Ini ({currentQ.chapterLabel})</span>
                  </button>
                </div>
              )}

              {/* Prev / Next Footer */}
              <div className="mt-6 flex items-center justify-between border-t border-border-light pt-4 dark:border-border-dark">
                <button
                  type="button"
                  disabled={safeIdx <= 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="cursor-pointer rounded-lg border border-border-light bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-40 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
                >
                  ← Soal Sebelumnya
                </button>
                {safeIdx < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                    className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
                  >
                    Soal Berikutnya →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishExam}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-zinc-950"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Kumpulkan &amp; Lihat Nilai</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Exam Timer & Question Navigation Grid */}
          <div className="space-y-4 lg:col-span-4">
            {mode === 'exam' && (
              <div className="rounded-2xl border border-border-light bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-dark-muted">
                    Sisa Waktu UAS
                  </span>
                  <Clock className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                </div>
                <div
                  className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
                    secondsLeft < 300 ? 'text-rose-600 dark:text-rose-400' : 'text-ink dark:text-ink-dark'
                  }`}
                >
                  {formatTimer(secondsLeft)}
                </div>
                <button
                  type="button"
                  onClick={handleFinishExam}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Kumpulkan &amp; Lihat Nilai</span>
                </button>
              </div>
            )}

            <div className="rounded-2xl border border-border-light bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-ink dark:text-ink-dark">
                <span>Navigasi Soal</span>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums dark:text-ink-dark-muted">
                  {activeQuestions.filter((q) => computeQuestionScore(q).isAnswered).length}/{activeQuestions.length} terisi
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {activeQuestions.map((q, idx) => {
                  const answered = computeQuestionScore(q).isAnswered;
                  const isFlg = Boolean(flagged[q.id]);
                  const isCur = idx === safeIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`relative flex h-10 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums transition-colors duration-150 ${
                        isCur
                          ? 'border-brand-600 bg-brand-600 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                          : isFlg
                            ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                            : answered
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'border-border-light bg-paper-subtle/60 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
                      }`}
                    >
                      {idx + 1}
                      {q.isPastUas && (
                        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-500" title="Soal UAS 2025/2026" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap gap-3 border-t border-border-light pt-3 text-[11px] text-ink-muted dark:border-border-dark dark:text-ink-dark-muted">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded border border-emerald-400 bg-emerald-100 dark:bg-emerald-950" />
                  Terisi
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded border border-amber-400 bg-amber-100 dark:bg-amber-950" />
                  Ragu
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  UAS 25/26
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW & SCORE SUMMARY STAGE */}
      {stage === 'review' && (
        <div className="space-y-6">
          {/* Score Card + Per-Chapter Breakdown */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-brand-300/80 bg-brand-50/70 p-6 lg:col-span-4 dark:border-brand-800 dark:bg-brand-950/35">
              <div>
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-800 dark:text-brand-300">
                  Ringkasan Hasil {mode === 'exam' ? 'Simulasi UAS' : 'Latihan'}
                </div>
                <div className="mt-2 font-display text-5xl font-bold text-ink tabular-nums dark:text-ink-dark">
                  {scoreSummary.percent}%
                </div>
                <div className="mt-1 font-mono text-xs text-ink-muted tabular-nums dark:text-ink-dark-muted">
                  Skor: {scoreSummary.earned} / {scoreSummary.total} poin
                  {mode === 'exam' ? ` · Durasi ${formatTimer(elapsedSeconds)}` : ''}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                  Untuk soal uraian di bawah, centang rubrik self-check sesuai draf jawabanmu agar skor akhir langsung terbarui akurat.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStage(mode === 'exam' ? 'setup' : 'running');
                  setCurrentIdx(0);
                }}
                className="mt-4 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{mode === 'exam' ? 'Ulangi Simulasi UAS' : 'Kembali ke Latihan'}</span>
              </button>
            </div>

            <div className="rounded-2xl border border-border-light bg-surface p-5 lg:col-span-8 dark:border-border-dark dark:bg-surface-dark">
              <h3 className="mb-3 text-sm font-semibold text-ink dark:text-ink-dark">
                Rincian Kesiapan per Bab
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(scoreSummary.breakdown).map(([chId, b]) => {
                  const pct = b.total > 0 ? Math.round((b.earned / b.total) * 100) : 0;
                  return (
                    <div
                      key={chId}
                      className="rounded-xl border border-border-light bg-paper-subtle/50 p-3 dark:border-border-dark dark:bg-surface-dark-subtle"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink dark:text-ink-dark">{b.label}</span>
                        <span className="font-mono font-bold tabular-nums text-brand-700 dark:text-brand-300">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 75 ? 'bg-emerald-500' : pct >= 45 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Filter Review */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', 'Semua Soal'],
                ['wrong', 'Perlu Review / Belum Penuh'],
                ['flagged', 'Ditandai Ragu-ragu']
              ] as [ReviewFilter, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setReviewFilter(k)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  reviewFilter === k
                    ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                    : 'border-border-light bg-surface text-ink-muted dark:border-border-dark dark:bg-surface-dark'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Detailed Review Cards */}
          <div className="space-y-4">
            {activeQuestions
              .filter((q) => {
                if (reviewFilter === 'wrong') return !computeQuestionScore(q).isFull;
                if (reviewFilter === 'flagged') return Boolean(flagged[q.id]);
                return true;
              })
              .map((q) => {
                const res = computeQuestionScore(q);
                return (
                  <div
                    key={q.id}
                    className="space-y-3 rounded-2xl border border-border-light bg-surface p-5 dark:border-border-dark dark:bg-surface-dark"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
                            res.isFull
                              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}
                        >
                          {res.isFull ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                          <span>
                            {res.earned}/{res.max} poin
                          </span>
                        </span>
                        <span className="text-xs font-semibold text-brand-800 dark:text-brand-300">{q.chapterLabel}</span>
                        {q.isPastUas && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10.5px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                            {q.pastUasLabel}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToSection(q.chapterId, q.sectionId)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-50 dark:border-border-dark dark:bg-surface-dark-subtle dark:text-brand-300 dark:hover:bg-brand-950/50"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Pelajari Ulang Topik Ini</span>
                      </button>
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-ink dark:text-ink-dark">{q.prompt}</p>

                    {q.type === 'multiple-choice' && q.options && (
                      <div className="rounded-lg border border-border-light bg-paper-subtle/60 p-3 text-xs dark:border-border-dark dark:bg-surface-dark-subtle">
                        <div>
                          Jawabanmu:{' '}
                          <strong>
                            {mcAnswers[q.id] !== undefined ? q.options[mcAnswers[q.id]] : '(Belum dijawab)'}
                          </strong>
                        </div>
                        <div className="mt-1 text-emerald-700 dark:text-emerald-300">
                          Kunci Benar: <strong>{q.options[q.correctOptionIndex ?? 0]}</strong>
                        </div>
                      </div>
                    )}

                    {q.type === 'trace-input' && (
                      <div className="rounded-lg border border-border-light bg-paper-subtle/60 p-3 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle">
                        <div>Jawabanmu: {traceAnswers[q.id] || '(kosong)'}</div>
                        <div className="mt-1 text-emerald-700 dark:text-emerald-300">
                          Kunci: {q.acceptedAnswers?.[0]}
                        </div>
                      </div>
                    )}

                    {q.type === 'essay-rubric' && q.referenceSolution && (
                      <div className="space-y-3">
                        <NotationCodeBlock
                          title={course.referenceSolutionTitle ?? 'Jawaban Referensi Resmi'}
                          code={q.referenceSolution}
                          badge={course.codeBlockDefaultBadge ?? 'Referensi UAS'}
                          variant="uas-pattern"
                          compact
                        />
                        <div className="rounded-xl border border-border-light bg-paper-subtle/70 p-3 dark:border-border-dark dark:bg-surface-dark-subtle">
                          <div className="mb-2 text-xs font-semibold text-ink dark:text-ink-dark">
                            Rubrik Self-Check (centang untuk hitung skor):
                          </div>
                          <div className="space-y-1.5">
                            {(q.rubric ?? []).map((crit) => {
                              const checked = (rubricChecks[q.id] ?? []).includes(crit.id);
                              return (
                                <label key={crit.id} className="flex cursor-pointer items-start gap-2 text-xs text-ink dark:text-ink-dark">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleRubric(q.id, crit.id)}
                                    className="mt-0.5 h-4 w-4 accent-brand-600"
                                  />
                                  <span>
                                    {crit.label}{' '}
                                    <span className="font-mono font-semibold text-brand-700 dark:text-brand-300">
                                      (+{crit.points} poin)
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-xs leading-relaxed text-ink-muted dark:text-ink-dark-muted">
                      <strong>Pembahasan:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
