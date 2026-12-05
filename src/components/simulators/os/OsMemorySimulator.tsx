import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Layers, PlayCircle } from 'lucide-react';
import { SimulatorControls } from '../../common/SimulatorControls';

type FitAlgo = 'first-fit' | 'best-fit' | 'worst-fit';
type SubTab = 'allocation' | 'paging-eat';

interface HoleSlot {
  id: number;
  initialSize: number;
  remaining: number;
  allocations: { procName: string; size: number }[];
}

interface FitStep {
  stepIndex: number;
  procName: string | null;
  procSize: number | null;
  chosenHoleId: number | null;
  failed: boolean;
  slots: HoleSlot[];
  unallocated: { procName: string; size: number }[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

interface PresetSpec {
  id: string;
  label: string;
  holes: string;
  procs: string;
}

const FIT_PRESETS: PresetSpec[] = [
  {
    id: 'uas-2526',
    label: 'UAS 2025/2026',
    holes: '100, 40, 170, 205, 300, 185',
    procs: '200, 15, 185, 75, 175, 80'
  },
  {
    id: 'uas-2021',
    label: 'UAS 2020/2021',
    holes: '10, 4, 20, 18, 7, 9, 12, 15',
    procs: '12, 10, 8'
  },
  {
    id: 'silberschatz',
    label: 'Klasik Silberschatz',
    holes: '100, 500, 200, 300, 600',
    procs: '212, 417, 112, 426'
  }
];

function parsePositiveList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 100000);
}

function cloneSlots(slots: HoleSlot[]): HoleSlot[] {
  return slots.map((s) => ({
    ...s,
    allocations: [...s.allocations]
  }));
}

function simulateFit(holes: number[], procs: number[], algo: FitAlgo): FitStep[] {
  const initSlots: HoleSlot[] = holes.map((sz, i) => ({
    id: i + 1,
    initialSize: sz,
    remaining: sz,
    allocations: []
  }));

  const steps: FitStep[] = [
    {
      stepIndex: 0,
      procName: null,
      procSize: null,
      chosenHoleId: null,
      failed: false,
      slots: cloneSlots(initSlots),
      unallocated: [],
      narration: `Keadaan awal: ${holes.length} hole tersedia dengan total memori bebas ${holes.reduce((a, b) => a + b, 0)} MB. Tekan Next atau Play untuk memetakan ${procs.length} proses dengan ${algo.toUpperCase()}.`,
      tone: 'default'
    }
  ];

  let curSlots = cloneSlots(initSlots);
  const failedList: { procName: string; size: number }[] = [];

  procs.forEach((pSize, pIdx) => {
    const procName = `P${pIdx + 1}`;
    const candidates = curSlots.filter((h) => h.remaining >= pSize);
    let picked: HoleSlot | undefined;

    if (candidates.length > 0) {
      if (algo === 'first-fit') {
        picked = candidates[0];
      } else if (algo === 'best-fit') {
        picked = candidates.reduce((best, h) => (h.remaining < best.remaining ? h : best), candidates[0]);
      } else {
        picked = candidates.reduce((worst, h) => (h.remaining > worst.remaining ? h : worst), candidates[0]);
      }
    }

    if (picked) {
      const before = picked.remaining;
      curSlots = curSlots.map((s) =>
        s.id === picked!.id
          ? {
              ...s,
              remaining: s.remaining - pSize,
              allocations: [...s.allocations, { procName, size: pSize }]
            }
          : { ...s, allocations: [...s.allocations] }
      );
      const after = before - pSize;
      steps.push({
        stepIndex: steps.length,
        procName,
        procSize: pSize,
        chosenHoleId: picked.id,
        failed: false,
        slots: cloneSlots(curSlots),
        unallocated: [...failedList],
        narration: `${procName} (${pSize} MB) masuk ke Hole #${picked.id} (sisa sebelum: ${before} MB → sisa sesudah: ${after} MB) memakai strategi ${algo.toUpperCase()}.`,
        tone: 'success'
      });
    } else {
      failedList.push({ procName, size: pSize });
      const totalFree = curSlots.reduce((acc, h) => acc + h.remaining, 0);
      const maxHole = curSlots.reduce((m, h) => Math.max(m, h.remaining), 0);
      steps.push({
        stepIndex: steps.length,
        procName,
        procSize: pSize,
        chosenHoleId: null,
        failed: true,
        slots: cloneSlots(curSlots),
        unallocated: [...failedList],
        narration: `GAGAL: ${procName} butuh ${pSize} MB, tetapi hole bebas terbesar tinggal ${maxHole} MB (total sisa memori terpencar = ${totalFree} MB → External Fragmentation!).`,
        tone: 'danger'
      });
    }
  });

  return steps;
}

interface PageEntry {
  page: number;
  frame: number;
  valid: boolean;
}

const DEFAULT_PAGE_TABLE: PageEntry[] = [
  { page: 0, frame: 5, valid: true },
  { page: 1, frame: 2, valid: true },
  { page: 2, frame: 7, valid: true },
  { page: 3, frame: 1, valid: true },
  { page: 4, frame: 6, valid: false },
  { page: 5, frame: 3, valid: true },
  { page: 6, frame: 0, valid: false },
  { page: 7, frame: 4, valid: true }
];

export const OsMemorySimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('allocation');

  // Tab 1 State: Dynamic Storage Allocation
  const [holesInput, setHolesInput] = useState<string>(FIT_PRESETS[0].holes);
  const [procsInput, setProcsInput] = useState<string>(FIT_PRESETS[0].procs);
  const [algo, setAlgo] = useState<FitAlgo>('worst-fit');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const holes = useMemo(() => parsePositiveList(holesInput).slice(0, 10), [holesInput]);
  const procs = useMemo(() => parsePositiveList(procsInput).slice(0, 10), [procsInput]);

  const steps = useMemo(() => simulateFit(holes, procs, algo), [holes, procs, algo]);

  const comparison = useMemo(() => {
    const algos: FitAlgo[] = ['first-fit', 'best-fit', 'worst-fit'];
    return algos.map((a) => {
      const s = simulateFit(holes, procs, a);
      const last = s[s.length - 1];
      const totalFree = last.slots.reduce((sum, sl) => sum + sl.remaining, 0);
      const largestHole = last.slots.reduce((mx, sl) => Math.max(mx, sl.remaining), 0);
      return {
        algo: a,
        allocated: procs.length - last.unallocated.length,
        total: procs.length,
        failed: last.unallocated.map((u) => `${u.procName}(${u.size})`),
        totalFree,
        largestHole
      };
    });
  }, [holes, procs]);

  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const curStep = steps[safeStepIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [holesInput, procsInput, algo]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((i) => Math.min(steps.length - 1, i + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, safeStepIdx, steps.length, speedMs]);

  // Tab 2 State: Paging + TLB + EAT
  const [pageSize, setPageSize] = useState<number>(1024);
  const [logicalAddr, setLogicalAddr] = useState<number>(2500);
  const [tlbPages, setTlbPages] = useState<number[]>([0, 2, 5]);
  const [pageTable, setPageTable] = useState<PageEntry[]>(DEFAULT_PAGE_TABLE);
  const [tlbHitRatio, setTlbHitRatio] = useState<number>(80);
  const [tlbTimeNs, setTlbTimeNs] = useState<number>(10);
  const [memTimeNs, setMemTimeNs] = useState<number>(100);

  const safeLogical = Math.max(0, Math.min(logicalAddr, pageSize * 8 - 1));
  const pageNum = Math.floor(safeLogical / pageSize);
  const offset = safeLogical % pageSize;
  const ptEntry = pageTable[pageNum] ?? { page: pageNum, frame: 0, valid: false };
  const inTlb = tlbPages.includes(pageNum) && ptEntry.valid;
  const physicalAddr = ptEntry.valid ? ptEntry.frame * pageSize + offset : null;
  const offsetBits = Math.round(Math.log2(pageSize));

  const alpha = tlbHitRatio / 100;
  const eatHit = tlbTimeNs + memTimeNs;
  const eatMiss = tlbTimeNs + 2 * memTimeNs;
  const eatTotal = alpha * eatHit + (1 - alpha) * eatMiss;

  const toggleValidBit = (pg: number) => {
    setPageTable((prev) =>
      prev.map((row) => (row.page === pg ? { ...row, valid: !row.valid } : row))
    );
  };

  const toggleTlbEntry = (pg: number) => {
    setTlbPages((prev) =>
      prev.includes(pg) ? prev.filter((x) => x !== pg) : [...prev.slice(-3), pg]
    );
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('allocation')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'allocation'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Dynamic Allocation (Fit)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('paging-eat')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'paging-eat'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          <span>Translasi Paging, TLB &amp; EAT</span>
        </button>
      </div>

      {subTab === 'allocation' && (
        <div className="space-y-4">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Preset:
            </span>
            {FIT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setHolesInput(p.holes);
                  setProcsInput(p.procs);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  holesInput === p.holes && procsInput === p.procs
                    ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                    : 'border-border-light bg-paper-subtle/60 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
                }`}
              >
                <PlayCircle className="h-3 w-3" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {/* Custom inputs & Strategy selector */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Daftar Ukuran Hole (MB, pisah koma)
              </label>
              <input
                type="text"
                value={holesInput}
                onChange={(e) => setHolesInput(e.target.value)}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-3 py-1.5 font-mono text-xs text-ink focus:border-brand-600 focus:outline-none dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Antrian Ukuran Proses (MB, pisah koma)
              </label>
              <input
                type="text"
                value={procsInput}
                onChange={(e) => setProcsInput(e.target.value)}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-3 py-1.5 font-mono text-xs text-ink focus:border-brand-600 focus:outline-none dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark"
              />
            </div>
          </div>

          {/* Strategy Buttons */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['first-fit', 'First-Fit'],
                ['best-fit', 'Best-Fit'],
                ['worst-fit', 'Worst-Fit']
              ] as [FitAlgo, string][]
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
            currentStep={safeStepIdx}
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

          {/* Memory Hole Visual Bars */}
          <div className="space-y-2.5 rounded-xl border border-border-light bg-paper-subtle/50 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">
                Kondisi Partisi Memori ({algo.toUpperCase()})
              </span>
              {curStep.unallocated.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-900 dark:bg-rose-950/70 dark:text-rose-200">
                  <AlertTriangle className="h-3 w-3" />
                  <span>
                    Gagal: {curStep.unallocated.map((u) => `${u.procName} (${u.size} MB)`).join(', ')}
                  </span>
                </span>
              )}
            </div>

            <div className="space-y-2">
              {curStep.slots.map((slot) => {
                const isHighlighted = curStep.chosenHoleId === slot.id;
                return (
                  <div
                    key={slot.id}
                    className={`rounded-lg border p-2 transition-colors ${
                      isHighlighted
                        ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30'
                        : 'border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px] tabular-nums">
                      <span className="font-bold text-ink dark:text-ink-dark">
                        Hole #{slot.id} (Awal: {slot.initialSize} MB)
                      </span>
                      <span className="text-ink-muted dark:text-ink-dark-muted">
                        Sisa bebas: <strong className="text-brand-700 dark:text-brand-300">{slot.remaining} MB</strong>
                      </span>
                    </div>
                    <div className="flex h-7 w-full overflow-hidden rounded-md border border-border-light bg-zinc-100 dark:border-border-dark dark:bg-zinc-900">
                      {slot.allocations.map((al, idx) => {
                        const pct = (al.size / slot.initialSize) * 100;
                        return (
                          <div
                            key={`${slot.id}-${idx}`}
                            style={{ width: `${pct}%` }}
                            title={`${al.procName}: ${al.size} MB`}
                            className="flex items-center justify-center overflow-hidden border-r border-white/30 bg-brand-700 px-1 font-mono text-[10px] font-bold text-white tabular-nums dark:bg-brand-500 dark:text-zinc-950"
                          >
                            <span className="truncate">
                              {al.procName} ({al.size})
                            </span>
                          </div>
                        );
                      })}
                      {slot.remaining > 0 && (
                        <div
                          style={{ width: `${(slot.remaining / slot.initialSize) * 100}%` }}
                          className="flex items-center justify-center font-mono text-[10px] text-ink-muted tabular-nums dark:text-ink-dark-muted"
                        >
                          {slot.remaining} MB
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Algorithm Comparison */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle">
                  <th className="px-3 py-2 font-semibold">Algoritma</th>
                  <th className="px-3 py-2 font-semibold">Dialokasikan</th>
                  <th className="px-3 py-2 font-semibold">Proses Gagal</th>
                  <th className="px-3 py-2 font-semibold">Hole Terbesar Tersisa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light font-mono text-[11px] tabular-nums dark:divide-border-dark">
                {comparison.map((c) => (
                  <tr key={c.algo} className={c.algo === algo ? 'bg-brand-50/60 dark:bg-brand-950/30' : ''}>
                    <td className="px-3 py-2 font-bold uppercase text-brand-800 dark:text-brand-300">
                      {c.algo}
                    </td>
                    <td className="px-3 py-2">
                      {c.allocated}/{c.total} proses
                    </td>
                    <td className="px-3 py-2">
                      {c.failed.length > 0 ? (
                        <span className="font-semibold text-rose-700 dark:text-rose-300">
                          {c.failed.join(', ')}
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-300">Semua masuk</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {c.largestHole} MB (total sisa {c.totalFree} MB)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'paging-eat' && (
        <div className="space-y-4">
          {/* Address Translator Controls */}
          <div className="grid gap-3 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 sm:grid-cols-2 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Logical Address (0 – {pageSize * 8 - 1} B)
              </label>
              <input
                type="number"
                min={0}
                max={pageSize * 8 - 1}
                value={safeLogical}
                onChange={(e) => setLogicalAddr(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Ukuran Page / Frame
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark"
              >
                <option value={256}>256 bytes (8-bit offset)</option>
                <option value={1024}>1.024 bytes / 1 KB (10-bit offset)</option>
                <option value={4096}>4.096 bytes / 4 KB (12-bit offset)</option>
              </select>
            </div>
          </div>

          {/* Translation Pipeline Result */}
          <div className="grid gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="font-mono text-[10px] uppercase text-ink-muted dark:text-ink-dark-muted">
                1. Pecah Alamat
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-ink tabular-nums dark:text-ink-dark">
                p = {pageNum}, d = {offset}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {offsetBits}-bit offset
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                inTlb
                  ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/35'
                  : 'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/35'
              }`}
            >
              <div className="font-mono text-[10px] uppercase opacity-80">2. Cek TLB</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                {inTlb ? `TLB HIT → Frame ${ptEntry.frame}` : 'TLB MISS'}
              </div>
              <div className="mt-0.5 text-[11px] opacity-85">
                {inTlb ? '1× akses memori' : 'Harus baca Page Table di RAM'}
              </div>
            </div>

            <div
              className={`rounded-xl border p-3 ${
                ptEntry.valid
                  ? 'border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark'
                  : 'border-rose-400 bg-rose-50/80 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              <div className="font-mono text-[10px] uppercase opacity-80">3. Page Table</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                {ptEntry.valid ? `Valid (v) → Frame ${ptEntry.frame}` : 'Invalid (i) · TRAP!'}
              </div>
              <div className="mt-0.5 text-[11px] opacity-80">
                {ptEntry.valid ? 'Alamat diizinkan' : 'Page tidak ada di frame'}
              </div>
            </div>

            <div className="rounded-xl border border-brand-300 bg-brand-50/70 p-3 dark:border-brand-800 dark:bg-brand-950/35">
              <div className="font-mono text-[10px] uppercase text-brand-800 dark:text-brand-300">
                4. Physical Address
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-ink tabular-nums dark:text-ink-dark">
                {physicalAddr !== null ? `${physicalAddr} B` : 'FAULT / ABORT'}
              </div>
              <div className="mt-0.5 font-mono text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                {physicalAddr !== null ? `${ptEntry.frame}×${pageSize} + ${offset}` : 'Tidak terpetakan'}
              </div>
            </div>
          </div>

          {/* Interactive Page Table & TLB Toggle */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle">
                  <th className="px-3 py-2">Page (p)</th>
                  <th className="px-3 py-2">Frame (f)</th>
                  <th className="px-3 py-2">Valid Bit (klik toggle)</th>
                  <th className="px-3 py-2">Ada di TLB?</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light font-mono text-[11px] tabular-nums dark:divide-border-dark">
                {pageTable.map((row) => (
                  <tr
                    key={row.page}
                    onClick={() => setLogicalAddr(row.page * pageSize + Math.min(offset, pageSize - 1))}
                    className={`cursor-pointer transition-colors ${
                      row.page === pageNum
                        ? 'bg-brand-50/80 dark:bg-brand-950/40'
                        : 'hover:bg-paper-subtle/40 dark:hover:bg-surface-dark-subtle/40'
                    }`}
                  >
                    <td className="px-3 py-1.5 font-bold">Page {row.page}</td>
                    <td className="px-3 py-1.5">{row.valid ? `Frame ${row.frame}` : '—'}</td>
                    <td className="px-3 py-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleValidBit(row.page);
                        }}
                        className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-bold ${
                          row.valid
                            ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {row.valid ? 'v (Valid)' : 'i (Invalid)'}
                      </button>
                    </td>
                    <td className="px-3 py-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTlbEntry(row.page);
                        }}
                        className={`cursor-pointer rounded border px-2 py-0.5 text-[10.5px] font-semibold ${
                          tlbPages.includes(row.page)
                            ? 'border-brand-500 bg-brand-100 text-brand-900 dark:border-brand-500 dark:bg-brand-950/60 dark:text-brand-200'
                            : 'border-border-light bg-paper-subtle text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle'
                        }`}
                      >
                        {tlbPages.includes(row.page) ? 'Cached TLB' : 'Not in TLB'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EAT Calculator */}
          <div className="space-y-3 rounded-xl border border-brand-300/70 bg-brand-50/50 p-4 dark:border-brand-900/70 dark:bg-brand-950/25">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
                Kalkulator Effective Access Time (EAT)
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-ink tabular-nums dark:text-ink-dark">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                EAT = {eatTotal.toFixed(1)} ns ({((eatTotal / memTimeNs - 1) * 100).toFixed(1)}% overhead)
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  Hit Ratio TLB α: {tlbHitRatio}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={tlbHitRatio}
                  onChange={(e) => setTlbHitRatio(Number(e.target.value))}
                  className="w-full cursor-pointer accent-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  Waktu TLB (ns)
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={tlbTimeNs}
                  onChange={(e) => setTlbTimeNs(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  Akses Memori (ns)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={memTimeNs}
                  onChange={(e) => setMemTimeNs(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
                />
              </div>
            </div>

            <div className="rounded-lg bg-surface/80 px-3 py-2 font-mono text-[11px] text-ink-muted tabular-nums dark:bg-surface-dark/80 dark:text-ink-dark-muted">
              EAT = {alpha.toFixed(2)} × ({tlbTimeNs} + {memTimeNs}) + {(1 - alpha).toFixed(2)} × ({tlbTimeNs} + 2×{memTimeNs}) ={' '}
              <strong className="text-ink dark:text-ink-dark">{eatTotal.toFixed(2)} ns</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
