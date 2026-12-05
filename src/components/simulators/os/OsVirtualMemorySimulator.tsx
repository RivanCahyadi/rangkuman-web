import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calculator, Layers, PlayCircle } from 'lucide-react';
import { SimulatorControls } from '../../common/SimulatorControls';

type PrAlgo = 'fifo' | 'optimal' | 'lru' | 'clock';
type SubTab = 'replacement' | 'eat';

interface FrameCell {
  page: number;
  refBit: number;
}

interface PrStep {
  stepIndex: number;
  refPage: number | null;
  status: 'init' | 'hit' | 'fault-free' | 'fault-replace';
  victimPage: number | null;
  frames: (FrameCell | null)[];
  clockHand: number;
  faultsSoFar: number;
  hitsSoFar: number;
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const PR_PRESETS = [
  {
    id: 'silberschatz',
    label: 'Silberschatz Klasik',
    refs: '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1',
    frames: 3
  },
  {
    id: 'belady',
    label: 'Jebakan Anomali Belady',
    refs: '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5',
    frames: 3
  },
  {
    id: 'uas-2021',
    label: 'UAS 2020/2021',
    refs: '7, 2, 3, 1, 2, 5, 3, 1',
    frames: 3
  }
];

function parseRefString(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99);
}

function simulatePageReplacement(refs: number[], frameCount: number, algo: PrAlgo): PrStep[] {
  const emptyFrames: (FrameCell | null)[] = Array.from({ length: frameCount }, () => null);
  const steps: PrStep[] = [
    {
      stepIndex: 0,
      refPage: null,
      status: 'init',
      victimPage: null,
      frames: emptyFrames,
      clockHand: 0,
      faultsSoFar: 0,
      hitsSoFar: 0,
      narration: `${frameCount} frame awal kosong. Reference string berisi ${refs.length} akses halaman. Jalankan simulasi ${algo.toUpperCase()}.`,
      tone: 'default'
    }
  ];

  const slots: (FrameCell | null)[] = Array.from({ length: frameCount }, () => null);
  const loadedAt: number[] = Array.from({ length: frameCount }, () => -1);
  const lastUsedAt: number[] = Array.from({ length: frameCount }, () => -1);
  let clockHand = 0;
  let faults = 0;
  let hits = 0;

  refs.forEach((page, t) => {
    const existingIdx = slots.findIndex((c) => c !== null && c.page === page);
    if (existingIdx !== -1) {
      hits += 1;
      lastUsedAt[existingIdx] = t;
      if (slots[existingIdx]) {
        slots[existingIdx] = { page, refBit: 1 };
      }
      steps.push({
        stepIndex: steps.length,
        refPage: page,
        status: 'hit',
        victimPage: null,
        frames: slots.map((c) => (c ? { ...c } : null)),
        clockHand,
        faultsSoFar: faults,
        hitsSoFar: hits,
        narration: `HIT: Page ${page} sudah berada di Frame ${existingIdx}. Tidak terjadi page fault${algo === 'clock' ? ' (bit R diset menjadi 1)' : ''}.`,
        tone: 'success'
      });
      return;
    }

    faults += 1;
    const freeIdx = slots.findIndex((c) => c === null);
    if (freeIdx !== -1) {
      slots[freeIdx] = { page, refBit: 1 };
      loadedAt[freeIdx] = t;
      lastUsedAt[freeIdx] = t;
      if (algo === 'clock') {
        clockHand = (freeIdx + 1) % frameCount;
      }
      steps.push({
        stepIndex: steps.length,
        refPage: page,
        status: 'fault-free',
        victimPage: null,
        frames: slots.map((c) => (c ? { ...c } : null)),
        clockHand,
        faultsSoFar: faults,
        hitsSoFar: hits,
        narration: `PAGE FAULT #${faults}: Page ${page} dimuat ke Frame kosong #${freeIdx}.`,
        tone: 'warning'
      });
      return;
    }

    // Need victim selection
    let victimIdx = 0;
    let reason = '';
    if (algo === 'fifo') {
      victimIdx = loadedAt.reduce((best, val, idx) => (val < loadedAt[best] ? idx : best), 0);
      reason = `datang paling awal (t=${loadedAt[victimIdx]})`;
    } else if (algo === 'lru') {
      victimIdx = lastUsedAt.reduce((best, val, idx) => (val < lastUsedAt[best] ? idx : best), 0);
      reason = `paling lama tidak dipakai (terakhir t=${lastUsedAt[victimIdx]})`;
    } else if (algo === 'optimal') {
      let farthest = -1;
      for (let i = 0; i < frameCount; i++) {
        const pInSlot = slots[i]!.page;
        const nextPos = refs.indexOf(pInSlot, t + 1);
        if (nextPos === -1) {
          victimIdx = i;
          farthest = Infinity;
          break;
        }
        if (nextPos > farthest) {
          farthest = nextPos;
          victimIdx = i;
        }
      }
      reason =
        farthest === Infinity
          ? 'tidak pernah dipakai lagi di sisa string'
          : `dipakai paling jauh nanti pada langkah #${farthest + 1}`;
    } else {
      // Second-chance (Clock)
      let scanned = 0;
      while (true) {
        const cell = slots[clockHand]!;
        if (cell.refBit === 0) {
          victimIdx = clockHand;
          clockHand = (clockHand + 1) % frameCount;
          break;
        }
        slots[clockHand] = { ...cell, refBit: 0 };
        clockHand = (clockHand + 1) % frameCount;
        scanned += 1;
        if (scanned > frameCount * 2) {
          victimIdx = clockHand;
          clockHand = (clockHand + 1) % frameCount;
          break;
        }
      }
      reason = `bit referensi (R) = 0 saat ditunjuk jarum Clock`;
    }

    const victimPage = slots[victimIdx]!.page;
    slots[victimIdx] = { page, refBit: 1 };
    loadedAt[victimIdx] = t;
    lastUsedAt[victimIdx] = t;

    steps.push({
      stepIndex: steps.length,
      refPage: page,
      status: 'fault-replace',
      victimPage,
      frames: slots.map((c) => (c ? { ...c } : null)),
      clockHand,
      faultsSoFar: faults,
      hitsSoFar: hits,
      narration: `PAGE FAULT #${faults}: Page ${page} menggantikan Page ${victimPage} di Frame #${victimIdx} (${reason}).`,
      tone: 'danger'
    });
  });

  return steps;
}

export const OsVirtualMemorySimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('replacement');
  const [refsInput, setRefsInput] = useState<string>(PR_PRESETS[0].refs);
  const [frameCount, setFrameCount] = useState<number>(3);
  const [algo, setAlgo] = useState<PrAlgo>('lru');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  // Demand paging EAT
  const [maNs, setMaNs] = useState<number>(200);
  const [pfMs, setPfMs] = useState<number>(8);
  const [faultRateP, setFaultRateP] = useState<number>(0.001);

  const refs = useMemo(() => parseRefString(refsInput).slice(0, 24), [refsInput]);
  const steps = useMemo(() => simulatePageReplacement(refs, frameCount, algo), [refs, frameCount, algo]);

  const algoTotals = useMemo(() => {
    const list: PrAlgo[] = ['fifo', 'optimal', 'lru', 'clock'];
    return list.map((a) => {
      const s = simulatePageReplacement(refs, frameCount, a);
      const last = s[s.length - 1];
      return {
        algo: a,
        faults: last.faultsSoFar,
        hits: last.hitsSoFar
      };
    });
  }, [refs, frameCount]);

  // Check Belady on FIFO (3 vs 4 frames)
  const beladyCheck = useMemo(() => {
    const f3 = simulatePageReplacement(refs, 3, 'fifo');
    const f4 = simulatePageReplacement(refs, 4, 'fifo');
    const faults3 = f3[f3.length - 1].faultsSoFar;
    const faults4 = f4[f4.length - 1].faultsSoFar;
    return {
      faults3,
      faults4,
      isBelady: faults4 > faults3
    };
  }, [refs]);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const curStep = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [refsInput, frameCount, algo]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(steps.length - 1, i + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const pfNs = pfMs * 1_000_000;
  const eatNs = (1 - faultRateP) * maNs + faultRateP * pfNs;
  const slowdown = eatNs / maNs;
  const maxPFor10Pct = (0.1 * maNs) / (pfNs - maNs);

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('replacement')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'replacement'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Page Replacement (FIFO / Optimal / LRU / Clock)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('eat')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'eat'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          <span>Kalkulator EAT Demand Paging</span>
        </button>
      </div>

      {subTab === 'replacement' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Preset:
            </span>
            {PR_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setRefsInput(p.refs);
                  setFrameCount(p.frames);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  refsInput === p.refs
                    ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                    : 'border-border-light bg-paper-subtle/60 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
                }`}
              >
                <PlayCircle className="h-3 w-3" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Reference String (maks 24 halaman)
              </label>
              <input
                type="text"
                value={refsInput}
                onChange={(e) => setRefsInput(e.target.value)}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-3 py-1.5 font-mono text-xs text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Jumlah Frame: {frameCount}
              </label>
              <input
                type="range"
                min={2}
                max={6}
                value={frameCount}
                onChange={(e) => setFrameCount(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-brand-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['fifo', 'FIFO'],
                ['optimal', 'Optimal'],
                ['lru', 'LRU'],
                ['clock', 'Second-Chance (Clock)']
              ] as [PrAlgo, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAlgo(k)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  algo === k
                    ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                    : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <SimulatorControls
            currentStep={safeIdx}
            totalSteps={steps.length}
            isPlaying={isPlaying}
            onPrev={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            onNext={() => {
              setIsPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onReset={() => {
              setIsPlaying(false);
              setStepIdx(0);
            }}
            onJumpStep={(i) => {
              setIsPlaying(false);
              setStepIdx(i);
            }}
            speedMs={speedMs}
            onChangeSpeed={setSpeedMs}
            narration={curStep.narration}
            narrationTone={curStep.tone}
          />

          {/* Live Frame Slots */}
          <div className="rounded-xl border border-border-light bg-paper-subtle/50 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">
                Isi Frame Memori Saat Ini
              </span>
              <div className="flex gap-2 font-mono text-[11px] tabular-nums">
                <span className="rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                  Faults: {curStep.faultsSoFar}
                </span>
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  Hits: {curStep.hitsSoFar}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {curStep.frames.map((cell, fIdx) => {
                const isPointer = algo === 'clock' && curStep.clockHand === fIdx;
                return (
                  <div
                    key={fIdx}
                    className={`rounded-xl border p-2.5 text-center transition-colors ${
                      isPointer
                        ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-500/40 dark:border-brand-400 dark:bg-brand-950/40'
                        : 'border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark'
                    }`}
                  >
                    <div className="font-mono text-[10px] text-ink-muted dark:text-ink-dark-muted">
                      Frame {fIdx} {isPointer ? '← Jarum' : ''}
                    </div>
                    <div className="mt-1 font-mono text-xl font-bold text-ink tabular-nums dark:text-ink-dark">
                      {cell ? cell.page : '—'}
                    </div>
                    {algo === 'clock' && cell && (
                      <div className="mt-0.5 font-mono text-[10px] font-semibold text-brand-700 dark:text-brand-300">
                        R = {cell.refBit}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Horizontal Timeline Trace Strip */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
              Riwayat Reference String (klik langkah untuk lompat)
            </div>
            <div className="flex min-w-max gap-1.5">
              {steps.slice(1).map((st, idx) => {
                const active = st.stepIndex === safeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(st.stepIndex);
                    }}
                    className={`flex w-10 cursor-pointer flex-col items-center rounded-lg border py-1.5 font-mono text-xs tabular-nums transition-colors ${
                      active
                        ? 'border-brand-600 ring-2 ring-brand-500/40 dark:border-brand-400'
                        : 'border-border-light dark:border-border-dark'
                    } ${
                      st.status === 'hit'
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                    }`}
                  >
                    <span className="font-bold">{st.refPage}</span>
                    <span className="text-[9.5px] font-semibold">
                      {st.status === 'hit' ? 'HIT' : 'PF'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Belady Banner & 4-Algo Benchmark */}
          {beladyCheck.isBelady && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <strong>Anomali Belady Terdeteksi pada FIFO!</strong> Untuk string ini, menaikkan frame FIFO dari{' '}
                <span className="font-mono font-bold">3 frame → {beladyCheck.faults3} faults</span> ke{' '}
                <span className="font-mono font-bold">4 frame → {beladyCheck.faults4} faults</span> malah memperbanyak page fault. Optimal &amp; LRU adalah <em>stack algorithm</em> sehingga bebas anomali Belady.
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {algoTotals.map((a) => (
              <div
                key={a.algo}
                className={`rounded-xl border p-2.5 font-mono text-xs tabular-nums ${
                  a.algo === algo
                    ? 'border-brand-500 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-950/40'
                    : 'border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark'
                }`}
              >
                <div className="text-[10.5px] font-bold uppercase text-brand-800 dark:text-brand-300">
                  {a.algo}
                </div>
                <div className="mt-1 text-base font-bold text-ink dark:text-ink-dark">
                  {a.faults} faults
                </div>
                <div className="text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                  {a.hits} hits
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'eat' && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border-light bg-paper-subtle/60 p-4 sm:grid-cols-3 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Memory Access Time ma (ns)
              </label>
              <input
                type="number"
                min={1}
                value={maNs}
                onChange={(e) => setMaNs(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Page Fault Service Time (ms!)
              </label>
              <input
                type="number"
                min={1}
                value={pfMs}
                onChange={(e) => setPfMs(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Page Fault Rate p (0 – 1)
              </label>
              <input
                type="number"
                step="0.0001"
                min={0}
                max={1}
                value={faultRateP}
                onChange={(e) => setFaultRateP(Math.max(0, Math.min(1, Number(e.target.value))))}
                className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
          </div>

          <div className="rounded-xl border border-brand-300/80 bg-brand-50/60 p-4 font-mono text-xs tabular-nums dark:border-brand-800 dark:bg-brand-950/35">
            <div className="text-[11px] font-bold uppercase text-brand-800 dark:text-brand-300">
              Hasil Perhitungan EAT Demand Paging
            </div>
            <div className="mt-2 space-y-1.5 text-ink dark:text-ink-dark">
              <div>
                • Konversi satuan (jebakan umum!): <strong>{pfMs} ms = {pfNs.toLocaleString('id-ID')} ns</strong>
              </div>
              <div>
                • EAT = (1 - {faultRateP}) × {maNs} + {faultRateP} × {pfNs.toLocaleString('id-ID')} ={' '}
                <strong className="text-base text-brand-800 dark:text-brand-300">
                  {eatNs.toLocaleString('id-ID', { maximumFractionDigits: 2 })} ns
                </strong>
              </div>
              <div>
                • Perlambatan vs tanpa page fault: <strong>{slowdown.toFixed(1)}× lebih lambat</strong>
              </div>
              <div>
                • Agar degradasi &lt; 10%, p harus ≤{' '}
                <strong>{maxPFor10Pct.toExponential(2)}</strong> (1 fault per{' '}
                {Math.round(1 / maxPFor10Pct).toLocaleString('id-ID')} akses)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
