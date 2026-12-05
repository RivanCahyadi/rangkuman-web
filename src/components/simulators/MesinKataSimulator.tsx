import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Cpu } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

interface MesinKataStep {
  pos: number;
  cc: string;
  eop: boolean;
  endWord: boolean;
  buffer: string[];
  length: number;
  wordsAcquired: string[];
  truncated: boolean;
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const MESIN_KATA_CODE = `startWord
while not endWord do
  proses(currentWord)     { catat kata }
  advWord
{ --- Di dalam advWord / copyWord --- }
ignoreBlanks              { lewati BLANK }
if (cc = MARK) then endWord ← true
else copyWord             { salin maks NMAX, lewati sisa }`;

function simulateMesinKata(rawTape: string, nmax: number): MesinKataStep[] {
  const tape = rawTape.endsWith('.') ? rawTape : `${rawTape}.`;
  const steps: MesinKataStep[] = [];
  let pos = 0;
  let cc = tape[0];
  let eop = cc === '.';
  let endWord = false;
  let buffer: string[] = [];
  let truncated = false;
  const wordsAcquired: string[] = [];

  const snap = (
    activeLines: number[],
    narration: string,
    tone: MesinKataStep['tone'] = 'default'
  ) => {
    steps.push({
      pos,
      cc,
      eop,
      endWord,
      buffer: [...buffer],
      length: buffer.length,
      wordsAcquired: [...wordsAcquired],
      truncated,
      activeLines,
      narration,
      tone
    });
  };

  // startWord -> start
  snap([1], `startWord memanggil start: jendela cc membaca karakter indeks 0 ('${cc === ' ' ? 'BLANK' : cc}'), eop = ${eop}.`);

  const runIgnoreBlanks = (caller: string) => {
    let skipped = 0;
    while (cc === ' ') {
      pos++;
      cc = tape[pos];
      eop = cc === '.';
      skipped++;
    }
    if (skipped > 0) {
      snap(
        [6],
        `${caller} memanggil ignoreBlanks: melewati ${skipped} BLANK sehingga cc berhenti di '${cc}' (eop = ${eop}).`
      );
    }
  };

  const runCopyWord = () => {
    buffer = [];
    truncated = false;
    let extraSkipped = 0;
    while (cc !== '.' && cc !== ' ') {
      if (buffer.length < nmax) {
        buffer.push(cc);
      } else {
        truncated = true;
        extraSkipped++;
      }
      pos++;
      cc = tape[pos];
      eop = cc === '.';
    }
    const wordStr = buffer.join('');
    if (truncated) {
      snap(
        [8],
        `copyWord menyimpan NMAX = ${nmax} huruf ("${wordStr}") lalu melewati ${extraSkipped} huruf berlebih! cc berhenti di '${cc === ' ' ? 'BLANK' : 'MARK'}', endWord masih false.`,
        'warning'
      );
    } else {
      snap(
        [8],
        `copyWord mengakuisisi kata "${wordStr}" (length = ${buffer.length}). cc berhenti di '${cc === ' ' ? 'BLANK' : 'MARK (.)'}', tetapi endWord tetap false!`,
        cc === '.' ? 'warning' : 'default'
      );
    }
  };

  runIgnoreBlanks('startWord');
  if (cc === '.') {
    endWord = true;
    snap(
      [7],
      `Setelah ignoreBlanks, cc = MARK ('.'). Pita kosong atau hanya blank → endWord ← true. Loop tidak berjalan!`,
      'success'
    );
    return steps;
  } else {
    endWord = false;
    runCopyWord();
  }

  let guard = 0;
  while (!endWord && guard < 40) {
    guard++;
    wordsAcquired.push(buffer.join(''));
    snap(
      [2, 3],
      `Program pemakai memroses currentWord = "${buffer.join('')}" (length = ${buffer.length}). Total kata tercatat: ${wordsAcquired.length}.`,
      'success'
    );

    // advWord
    runIgnoreBlanks('advWord');
    if (cc === '.') {
      endWord = true;
      snap(
        [4, 7],
        `advWord mendeteksi cc = MARK ('.') → menyetel endWord ← true. Pengulangan selesai dengan ${wordsAcquired.length} kata.`,
        'success'
      );
    } else {
      runCopyWord();
    }
  }

  return steps;
}

export const MesinKataSimulator: React.FC = () => {
  const [tapeInput, setTapeInput] = useState<string>('  IF  A.');
  const [nmax, setNmax] = useState<number>(6);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const normalizedTape = tapeInput.endsWith('.') ? tapeInput : `${tapeInput}.`;
  const steps = useMemo(() => simulateMesinKata(normalizedTape, nmax), [normalizedTape, nmax]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [normalizedTape, nmax]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, steps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  return (
    <div className="space-y-3.5">
      {/* Custom Tape Input + Presets */}
      <div className="space-y-2 rounded-xl border border-border-light bg-paper-subtle/60 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex flex-1 items-center gap-2 text-xs font-medium text-ink dark:text-ink-dark">
            <span className="shrink-0">Pita:</span>
            <input
              type="text"
              value={tapeInput}
              onChange={(e) => setTapeInput(e.target.value.slice(0, 28))}
              placeholder="Contoh:  ITB ADA DI."
              className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs text-ink focus:border-teal-600 focus:outline-none dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
            <span>NMAX:</span>
            <select
              value={nmax}
              onChange={(e) => setNmax(Number(e.target.value))}
              className="rounded-lg border border-border-light bg-surface px-2 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
            >
              <option value={4}>4</option>
              <option value={6}>6</option>
              <option value={10}>10</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Latihan Slide (__IF__A.)', val: '  IF  A.', n: 6, trap: false },
            { label: 'Normal (__ITB___ADA_DI__.)', val: '  ITB   ADA DI  .', n: 6, trap: false },
            { label: 'Jebakan: Pita Kosong (.)', val: '.', n: 6, trap: true },
            { label: 'Jebakan: Hanya Blank (____.)', val: '    .', n: 6, trap: true },
            { label: 'Jebakan: Kata > NMAX', val: 'ALGORITMA PROSEDURAL.', n: 6, trap: true }
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setTapeInput(p.val);
                setNmax(p.n);
              }}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                p.trap
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70'
                  : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
              }`}
            >
              {p.trap && <AlertTriangle className="h-3 w-3" />}
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tape Visualization */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink dark:text-ink-dark">
            <Cpu className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>Pita Mesin Karakter (garis bawah = BLANK)</span>
          </span>
          <span className="font-mono text-[11px] text-ink-muted tabular-nums dark:text-ink-dark-muted">
            indeks cc = {current.pos}
          </span>
        </div>

        <div className="flex flex-wrap gap-1 pb-1">
          {normalizedTape.split('').map((ch, idx) => {
            const isCurrent = idx === current.pos;
            const isPast = idx < current.pos;
            const isMark = ch === '.';
            return (
              <div
                key={idx}
                className={`relative flex h-9 w-7 flex-col items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors duration-150 ${
                  isCurrent
                    ? 'border-teal-600 bg-teal-600 text-white shadow-xs dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                    : isMark
                      ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      : isPast
                        ? 'border-border-light bg-paper-subtle text-zinc-400 dark:border-border-dark dark:bg-surface-dark-subtle dark:text-zinc-500'
                        : 'border-border-light bg-surface text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark'
                }`}
              >
                <span>{ch === ' ' ? '_' : ch}</span>
                <span className="text-[8px] font-normal opacity-65 tabular-nums">{idx}</span>
              </div>
            );
          })}
        </div>

        {/* Live Registers Grid */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg border border-border-light bg-paper-subtle/60 px-2.5 py-2 dark:border-border-dark dark:bg-surface-dark-subtle">
            <div className="font-mono text-[10px] uppercase text-ink-muted dark:text-ink-dark-muted">cc</div>
            <div className="font-mono text-sm font-bold text-teal-700 dark:text-teal-300">
              {current.cc === ' ' ? "' ' (BLANK)" : `'${current.cc}'`}
            </div>
          </div>
          <div className="rounded-lg border border-border-light bg-paper-subtle/60 px-2.5 py-2 dark:border-border-dark dark:bg-surface-dark-subtle">
            <div className="font-mono text-[10px] uppercase text-ink-muted dark:text-ink-dark-muted">Lampu EOP</div>
            <div
              className={`font-mono text-sm font-bold ${
                current.eop ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {current.eop ? 'true (NYALA)' : 'false'}
            </div>
          </div>
          <div className="rounded-lg border border-border-light bg-paper-subtle/60 px-2.5 py-2 dark:border-border-dark dark:bg-surface-dark-subtle">
            <div className="font-mono text-[10px] uppercase text-ink-muted dark:text-ink-dark-muted">endWord</div>
            <div
              className={`font-mono text-sm font-bold ${
                current.endWord ? 'text-rose-600 dark:text-rose-400' : 'text-teal-700 dark:text-teal-300'
              }`}
            >
              {String(current.endWord)}
            </div>
          </div>
          <div className="rounded-lg border border-border-light bg-paper-subtle/60 px-2.5 py-2 dark:border-border-dark dark:bg-surface-dark-subtle">
            <div className="font-mono text-[10px] uppercase text-ink-muted dark:text-ink-dark-muted">
              currentWord ({current.length}/{nmax})
            </div>
            <div className="truncate font-mono text-sm font-bold text-ink tabular-nums dark:text-ink-dark">
              {current.length > 0 ? `"${current.buffer.join('')}"` : '∅'}
            </div>
          </div>
        </div>

        {/* Output Words */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-border-light pt-2.5 text-xs dark:border-border-dark">
          <span className="font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
            Kata diakuisisi:
          </span>
          {current.wordsAcquired.length === 0 ? (
            <span className="font-mono text-[11px] italic text-ink-muted dark:text-ink-dark-muted">(belum ada)</span>
          ) : (
            current.wordsAcquired.map((w, idx) => (
              <span
                key={idx}
                className="rounded-md bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
              >
                {w} ({w.length})
              </span>
            ))
          )}
        </div>
      </div>

      <SimulatorControls
        currentStep={safeIdx}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onPrev={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.max(0, s - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.min(steps.length - 1, s + 1));
        }}
        onTogglePlay={() => {
          if (safeIdx >= steps.length - 1) setStepIdx(0);
          setIsPlaying((p) => !p);
        }}
        onReset={() => {
          setIsPlaying(false);
          setStepIdx(0);
        }}
        onJumpStep={(idx) => {
          setIsPlaying(false);
          setStepIdx(idx);
        }}
        speedMs={speedMs}
        onChangeSpeed={setSpeedMs}
        narration={current.narration}
        narrationTone={current.tone}
      />

      <NotationCodeBlock title="Alur Program Pemakai & Primitif" code={MESIN_KATA_CODE} activeLines={current.activeLines} compact />
    </div>
  );
};
