import React, { useEffect } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface SimulatorControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onJumpStep?: (idx: number) => void;
  speedMs?: number;
  onChangeSpeed?: (ms: number) => void;
  enableKeyboard?: boolean;
  narration: string;
  narrationTone?: 'default' | 'success' | 'warning' | 'danger';
}

const SPEED_OPTIONS = [
  { label: '0.75×', ms: 1350 },
  { label: '1×', ms: 950 },
  { label: '1.5×', ms: 600 }
];

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onJumpStep,
  speedMs,
  onChangeSpeed,
  enableKeyboard = true,
  narration,
  narrationTone = 'default'
}) => {
  const safeTotal = Math.max(totalSteps, 1);
  const clampedStep = Math.min(Math.max(0, currentStep), safeTotal - 1);

  useEffect(() => {
    if (!enableKeyboard) return;
    const handleKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enableKeyboard, onPrev, onNext]);

  const toneClasses = {
    default:
      'border-border-light bg-paper-subtle/70 text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark',
    success:
      'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200',
    warning:
      'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200',
    danger:
      'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/40 dark:text-rose-200'
  }[narrationTone];

  return (
    <div className="space-y-2.5">
      {/* Control Bar + Scrubber on Top for Immediate Visibility */}
      <div className="space-y-2 rounded-xl border border-border-light bg-surface p-2.5 dark:border-border-dark dark:bg-surface-dark">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={clampedStep <= 0}
              aria-label="Langkah sebelumnya"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-40 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={safeTotal <= 1}
              aria-label={isPlaying ? 'Jeda simulasi' : 'Jalankan simulasi'}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-bright disabled:cursor-not-allowed disabled:opacity-40 dark:bg-brand-400 dark:text-zinc-950 dark:hover:bg-brand-300"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={clampedStep >= safeTotal - 1}
              aria-label="Langkah berikutnya"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors duration-150 hover:bg-paper-subtle disabled:cursor-not-allowed disabled:opacity-40 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
            >
              <span>Next</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {onChangeSpeed && speedMs !== undefined && (
              <div className="inline-flex rounded-md border border-border-light bg-paper-subtle p-0.5 dark:border-border-dark dark:bg-surface-dark-subtle">
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => onChangeSpeed(opt.ms)}
                    className={`cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold transition-colors duration-150 ${
                      speedMs === opt.ms
                        ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                        : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted dark:hover:text-ink-dark'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={onReset}
              aria-label="Reset simulasi"
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-paper-subtle hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:bg-surface-dark-subtle dark:hover:text-ink-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Step Scrubber & Counter */}
        <div className="flex items-center gap-2.5 pt-0.5">
          {onJumpStep ? (
            <input
              type="range"
              min={0}
              max={safeTotal - 1}
              value={clampedStep}
              onChange={(e) => onJumpStep(Number(e.target.value))}
              disabled={safeTotal <= 1}
              aria-label="Scrubber langkah simulasi"
              className="h-1.5 flex-1 cursor-pointer accent-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            />
          ) : (
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-subtle dark:bg-surface-dark-subtle">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-150 dark:bg-brand-400"
                style={{ width: `${((clampedStep + 1) / safeTotal) * 100}%` }}
              />
            </div>
          )}
          <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-muted tabular-nums dark:text-ink-dark-muted">
            Langkah {clampedStep + 1} / {safeTotal}
          </span>
        </div>
      </div>

      {/* Step Narration Box */}
      <div className={`min-h-[3.75rem] rounded-lg border px-3 py-2 text-xs leading-relaxed ${toneClasses}`}>
        <div className="mb-0.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-75">
            Penjelasan Langkah
          </span>
          {enableKeyboard && (
            <span className="hidden font-mono text-[10px] opacity-60 sm:inline">← / → untuk navigasi</span>
          )}
        </div>
        <p className="text-[12.5px] leading-snug">{narration}</p>
      </div>
    </div>
  );
};
