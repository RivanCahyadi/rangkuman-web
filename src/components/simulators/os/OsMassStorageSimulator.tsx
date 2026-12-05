import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Disc, HardDrive, PlayCircle } from 'lucide-react';
import { SimulatorControls } from '../../common/SimulatorControls';

type DiskAlgo = 'fcfs' | 'sstf' | 'scan' | 'cscan' | 'look' | 'clook';
type Direction = 'up' | 'down';
type SubTab = 'disk' | 'raid';
type RaidLevel = '0' | '1' | '4' | '5' | '6' | '1+0' | '0+1';

interface DiskStep {
  stepIndex: number;
  currentCyl: number;
  delta: number;
  cumulativeMove: number;
  narration: string;
}

const DISK_PRESETS = [
  {
    id: 'uas-2526',
    label: 'UAS 2025/2026',
    maxCyl: 99,
    head: 40,
    queue: '10, 15, 20, 55, 75, 90'
  },
  {
    id: 'uas-1314',
    label: 'UAS 2013/2014 (Silberschatz)',
    maxCyl: 199,
    head: 53,
    queue: '98, 183, 37, 122, 14, 124, 65, 67'
  },
  {
    id: 'uas-2021',
    label: 'UAS 2020/2021',
    maxCyl: 99,
    head: 48,
    queue: '40, 68, 98, 75, 74, 17, 79, 46, 99, 77'
  }
];

function parseQueue(raw: string, maxCyl: number): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= maxCyl);
}

function buildDiskSequence(
  head: number,
  queue: number[],
  maxCyl: number,
  algo: DiskAlgo,
  dir: Direction
): { cyl: number; isBoundary?: boolean; isReturnJump?: boolean }[] {
  const seq: { cyl: number; isBoundary?: boolean; isReturnJump?: boolean }[] = [{ cyl: head }];
  if (queue.length === 0) return seq;

  if (algo === 'fcfs') {
    queue.forEach((c) => seq.push({ cyl: c }));
    return seq;
  }

  if (algo === 'sstf') {
    const remaining = [...queue];
    let cur = head;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Math.abs(remaining[0] - cur);
      for (let i = 1; i < remaining.length; i++) {
        const d = Math.abs(remaining[i] - cur);
        if (d < bestDist || (d === bestDist && (dir === 'up' ? remaining[i] > remaining[bestIdx] : remaining[i] < remaining[bestIdx]))) {
          bestDist = d;
          bestIdx = i;
        }
      }
      cur = remaining.splice(bestIdx, 1)[0];
      seq.push({ cyl: cur });
    }
    return seq;
  }

  const left = queue.filter((c) => c < head).sort((a, b) => a - b);
  const equal = queue.filter((c) => c === head);
  const right = queue.filter((c) => c > head).sort((a, b) => a - b);
  equal.forEach((c) => seq.push({ cyl: c }));

  if (algo === 'scan') {
    if (dir === 'up') {
      right.forEach((c) => seq.push({ cyl: c }));
      if (left.length > 0 && right[right.length - 1] !== maxCyl) {
        seq.push({ cyl: maxCyl, isBoundary: true });
      }
      [...left].reverse().forEach((c) => seq.push({ cyl: c }));
    } else {
      [...left].reverse().forEach((c) => seq.push({ cyl: c }));
      if (right.length > 0 && left[0] !== 0) {
        seq.push({ cyl: 0, isBoundary: true });
      }
      right.forEach((c) => seq.push({ cyl: c }));
    }
    return seq;
  }

  if (algo === 'cscan') {
    if (dir === 'up') {
      right.forEach((c) => seq.push({ cyl: c }));
      if (left.length > 0) {
        if (right[right.length - 1] !== maxCyl) {
          seq.push({ cyl: maxCyl, isBoundary: true });
        }
        seq.push({ cyl: 0, isBoundary: true, isReturnJump: true });
        left.forEach((c) => seq.push({ cyl: c }));
      }
    } else {
      [...left].reverse().forEach((c) => seq.push({ cyl: c }));
      if (right.length > 0) {
        if (left[0] !== 0) {
          seq.push({ cyl: 0, isBoundary: true });
        }
        seq.push({ cyl: maxCyl, isBoundary: true, isReturnJump: true });
        [...right].reverse().forEach((c) => seq.push({ cyl: c }));
      }
    }
    return seq;
  }

  if (algo === 'look') {
    if (dir === 'up') {
      right.forEach((c) => seq.push({ cyl: c }));
      [...left].reverse().forEach((c) => seq.push({ cyl: c }));
    } else {
      [...left].reverse().forEach((c) => seq.push({ cyl: c }));
      right.forEach((c) => seq.push({ cyl: c }));
    }
    return seq;
  }

  // clook
  if (dir === 'up') {
    right.forEach((c) => seq.push({ cyl: c }));
    left.forEach((c, idx) => seq.push({ cyl: c, isReturnJump: idx === 0 && right.length > 0 }));
  } else {
    [...left].reverse().forEach((c) => seq.push({ cyl: c }));
    [...right]
      .reverse()
      .forEach((c, idx) => seq.push({ cyl: c, isReturnJump: idx === 0 && left.length > 0 }));
  }
  return seq;
}

function buildDiskSteps(
  head: number,
  queue: number[],
  maxCyl: number,
  algo: DiskAlgo,
  dir: Direction,
  countReturnJump: boolean
): DiskStep[] {
  const seq = buildDiskSequence(head, queue, maxCyl, algo, dir);
  const steps: DiskStep[] = [
    {
      stepIndex: 0,
      currentCyl: head,
      delta: 0,
      cumulativeMove: 0,
      narration: `Head mulai pada silinder ${head} (rentang 0–${maxCyl}, arah ${dir === 'up' ? 'naik → ' + maxCyl : 'turun → 0'}). Algoritma: ${algo.toUpperCase()}.`
    }
  ];

  let cum = 0;
  for (let i = 1; i < seq.length; i++) {
    const prev = seq[i - 1].cyl;
    const cur = seq[i];
    const rawDelta = Math.abs(cur.cyl - prev);
    const countedDelta = cur.isReturnJump && !countReturnJump ? 0 : rawDelta;
    cum += countedDelta;
    const tag = cur.isReturnJump
      ? countReturnJump
        ? ' (lompatan balik penuh ikut dihitung)'
        : ' (lompatan balik cepat tidak dihitung)'
      : cur.isBoundary
        ? ' (menyentuh ujung silinder sebelum berbalik)'
        : '';
    steps.push({
      stepIndex: i,
      currentCyl: cur.cyl,
      delta: countedDelta,
      cumulativeMove: cum,
      narration: `Head bergerak ${prev} → ${cur.cyl} (+${countedDelta} silinder)${tag}. Total sementara = ${cum}.`
    });
  }
  return steps;
}

interface RaidSpec {
  label: string;
  minDisks: number;
  parityNote: string;
}

const RAID_SPECS: Record<RaidLevel, RaidSpec> = {
  '0': { label: 'RAID 0 (Non-redundant Striping)', minDisks: 2, parityNote: '0 redundansi — fokus kecepatan maksimum' },
  '1': { label: 'RAID 1 (Mirroring)', minDisks: 2, parityNote: 'Setiap disk dicerminkan utuh (50% kapasitas)' },
  '4': { label: 'RAID 4 (Dedicated Parity Disk)', minDisks: 3, parityNote: '1 disk khusus parity → bottleneck penulisan' },
  '5': { label: 'RAID 5 (Block-Interleaved Distributed Parity)', minDisks: 3, parityNote: 'Blok parity P tersebar merata di semua disk' },
  '6': { label: 'RAID 6 (P+Q Dual Redundancy)', minDisks: 4, parityNote: '2 parity independen (P & Q) tahan 2 disk rusak' },
  '1+0': { label: 'RAID 1+0 (Striped Mirrors)', minDisks: 4, parityNote: 'Mirror dulu baru stripe — paling tahan rusak ganda' },
  '0+1': { label: 'RAID 0+1 (Mirrored Stripes)', minDisks: 4, parityNote: 'Stripe dulu baru mirror — satu disk mati meruntuhkan 1 grup' }
};

export const OsMassStorageSimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('disk');

  // Disk scheduling state
  const [maxCyl, setMaxCyl] = useState<number>(99);
  const [head, setHead] = useState<number>(40);
  const [queueInput, setQueueInput] = useState<string>(DISK_PRESETS[0].queue);
  const [algo, setAlgo] = useState<DiskAlgo>('sstf');
  const [dir, setDir] = useState<Direction>('up');
  const [countReturnJump, setCountReturnJump] = useState<boolean>(true);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(850);

  const safeHead = Math.max(0, Math.min(head, maxCyl));
  const queue = useMemo(() => parseQueue(queueInput, maxCyl).slice(0, 16), [queueInput, maxCyl]);

  const steps = useMemo(
    () => buildDiskSteps(safeHead, queue, maxCyl, algo, dir, countReturnJump),
    [safeHead, queue, maxCyl, algo, dir, countReturnJump]
  );

  const comparison = useMemo(() => {
    const all: DiskAlgo[] = ['fcfs', 'sstf', 'scan', 'cscan', 'look', 'clook'];
    return all.map((a) => {
      const s = buildDiskSteps(safeHead, queue, maxCyl, a, dir, countReturnJump);
      return {
        algo: a,
        total: s[s.length - 1].cumulativeMove,
        order: s.slice(1).map((x) => x.currentCyl).join(' → ')
      };
    });
  }, [safeHead, queue, maxCyl, dir, countReturnJump]);

  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const curStep = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [maxCyl, head, queueInput, algo, dir, countReturnJump]);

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

  // RAID explorer state
  const [raidLevel, setRaidLevel] = useState<RaidLevel>('5');
  const [diskCount, setDiskCount] = useState<number>(4);
  const [diskCapGb, setDiskCapGb] = useState<number>(1000);
  const [failedDisks, setFailedDisks] = useState<number[]>([]);

  useEffect(() => {
    const min = RAID_SPECS[raidLevel].minDisks;
    setDiskCount((prev) => {
      let next = Math.max(min, prev);
      if ((raidLevel === '1' || raidLevel === '1+0' || raidLevel === '0+1') && next % 2 !== 0) {
        next += 1;
      }
      return next;
    });
    setFailedDisks([]);
  }, [raidLevel]);

  const toggleDiskFail = (idx: number) => {
    setFailedDisks((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  const raidStatus = useMemo(() => {
    const n = diskCount;
    const rawTotal = n * diskCapGb;
    let usable = rawTotal;
    let dataLost = false;

    if (raidLevel === '0') {
      usable = rawTotal;
      dataLost = failedDisks.length > 0;
    } else if (raidLevel === '1') {
      usable = rawTotal / 2;
      // Pairs (0,1), (2,3)...
      for (let i = 0; i < n; i += 2) {
        if (failedDisks.includes(i) && failedDisks.includes(i + 1)) dataLost = true;
      }
    } else if (raidLevel === '4' || raidLevel === '5') {
      usable = (n - 1) * diskCapGb;
      dataLost = failedDisks.length > 1;
    } else if (raidLevel === '6') {
      usable = (n - 2) * diskCapGb;
      dataLost = failedDisks.length > 2;
    } else if (raidLevel === '1+0') {
      usable = rawTotal / 2;
      for (let i = 0; i < n; i += 2) {
        if (failedDisks.includes(i) && failedDisks.includes(i + 1)) dataLost = true;
      }
    } else {
      // 0+1: two halves [0..n/2-1] and [n/2..n-1]
      usable = rawTotal / 2;
      const half = n / 2;
      const leftBroken = failedDisks.some((d) => d < half);
      const rightBroken = failedDisks.some((d) => d >= half);
      dataLost = leftBroken && rightBroken;
    }

    const efficiency = Math.round((usable / rawTotal) * 100);
    return { rawTotal, usable, efficiency, dataLost };
  }, [raidLevel, diskCount, diskCapGb, failedDisks]);

  // SVG coordinates helper
  const svgW = 560;
  const padX = 28;
  const topY = 28;
  const rowGap = 20;
  const visibleSteps = steps.slice(0, safeIdx + 1);
  const svgH = Math.max(150, topY + visibleSteps.length * rowGap + 20);
  const xOf = (cyl: number) => padX + (cyl / Math.max(1, maxCyl)) * (svgW - padX * 2);

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('disk')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'disk'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Disc className="h-3.5 w-3.5" />
          <span>Disk Scheduling (SVG Trace)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('raid')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'raid'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <HardDrive className="h-3.5 w-3.5" />
          <span>RAID Level Explorer</span>
        </button>
      </div>

      {subTab === 'disk' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Preset:
            </span>
            {DISK_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setMaxCyl(p.maxCyl);
                  setHead(p.head);
                  setQueueInput(p.queue);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  queueInput === p.queue && head === p.head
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
            <div className="sm:col-span-3">
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Silinder Maks
              </label>
              <input
                type="number"
                min={10}
                max={999}
                value={maxCyl}
                onChange={(e) => setMaxCyl(Math.max(10, Number(e.target.value)))}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Posisi Head Awal
              </label>
              <input
                type="number"
                min={0}
                max={maxCyl}
                value={safeHead}
                onChange={(e) => setHead(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle"
              />
            </div>
            <div className="sm:col-span-6">
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Request Queue (pisah koma)
              </label>
              <input
                type="text"
                value={queueInput}
                onChange={(e) => setQueueInput(e.target.value)}
                className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle"
              />
            </div>
          </div>

          {/* Algorithm & Direction Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['fcfs', 'FCFS'],
                  ['sstf', 'SSTF'],
                  ['scan', 'SCAN'],
                  ['cscan', 'C-SCAN'],
                  ['look', 'LOOK'],
                  ['clook', 'C-LOOK']
                ] as [DiskAlgo, string][]
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setAlgo(k)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    algo === k
                      ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                      : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={dir}
                onChange={(e) => setDir(e.target.value as Direction)}
                aria-label="Arah awal disk head"
                className="rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold dark:border-border-dark dark:bg-surface-dark"
              >
                <option value="up">Arah Naik (→ {maxCyl})</option>
                <option value="down">Arah Turun (→ 0)</option>
              </select>

              {(algo === 'cscan' || algo === 'clook') && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  <input
                    type="checkbox"
                    checked={countReturnJump}
                    onChange={(e) => setCountReturnJump(e.target.checked)}
                    className="h-3.5 w-3.5 accent-brand-600"
                  />
                  <span>Hitung lompatan balik</span>
                </label>
              )}
            </div>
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
            narrationTone={safeIdx === steps.length - 1 ? 'success' : 'default'}
          />

          {/* SVG Head Movement Trace */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 flex items-center justify-between font-mono text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">
                Diagram Lintasan Head ({algo.toUpperCase()})
              </span>
              <span className="rounded bg-brand-50 px-2 py-0.5 font-bold text-brand-800 tabular-nums dark:bg-brand-950/60 dark:text-brand-300">
                Total Seek: {curStep.cumulativeMove} silinder
              </span>
            </div>

            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full min-w-[300px]">
              {/* Axis */}
              <line
                x1={padX}
                y1={topY - 8}
                x2={svgW - padX}
                y2={topY - 8}
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeWidth={1.5}
              />
              {[0, Math.round(maxCyl / 4), Math.round(maxCyl / 2), Math.round((maxCyl * 3) / 4), maxCyl].map(
                (tick) => (
                  <g key={tick}>
                    <line
                      x1={xOf(tick)}
                      y1={topY - 12}
                      x2={xOf(tick)}
                      y2={svgH - 10}
                      stroke="currentColor"
                      strokeOpacity={0.08}
                      strokeDasharray="3 3"
                    />
                    <text
                      x={xOf(tick)}
                      y={12}
                      textAnchor="middle"
                      fontSize={10}
                      className="fill-zinc-500 font-mono dark:fill-zinc-400"
                    >
                      {tick}
                    </text>
                  </g>
                )
              )}

              {/* Polyline */}
              {visibleSteps.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--brand-600)"
                  strokeWidth={2.2}
                  points={visibleSteps
                    .map((s, idx) => `${xOf(s.currentCyl)},${topY + idx * rowGap}`)
                    .join(' ')}
                />
              )}

              {/* Points & labels */}
              {visibleSteps.map((s, idx) => {
                const cx = xOf(s.currentCyl);
                const cy = topY + idx * rowGap;
                const isLast = idx === visibleSteps.length - 1;
                return (
                  <g key={idx}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isLast ? 5.5 : 4}
                      fill={isLast ? 'var(--brand-400)' : 'var(--brand-700)'}
                    />
                    <text
                      x={cx + (s.currentCyl > maxCyl * 0.85 ? -8 : 8)}
                      y={cy + 3.5}
                      textAnchor={s.currentCyl > maxCyl * 0.85 ? 'end' : 'start'}
                      fontSize={10}
                      fontWeight={isLast ? 700 : 500}
                      className="fill-zinc-800 font-mono dark:fill-zinc-200"
                    >
                      {s.currentCyl}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* 6-Algo Summary Table */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle">
                  <th className="px-3 py-2">Algoritma</th>
                  <th className="px-3 py-2">Total Seek</th>
                  <th className="px-3 py-2">Urutan Layanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light font-mono text-[11px] tabular-nums dark:divide-border-dark">
                {comparison.map((row) => (
                  <tr key={row.algo} className={row.algo === algo ? 'bg-brand-50/70 dark:bg-brand-950/35' : ''}>
                    <td className="px-3 py-1.5 font-bold uppercase text-brand-800 dark:text-brand-300">
                      {row.algo}
                    </td>
                    <td className="px-3 py-1.5 font-bold">{row.total}</td>
                    <td className="px-3 py-1.5 text-ink-muted dark:text-ink-dark-muted">
                      {safeHead} → {row.order}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'raid' && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 sm:grid-cols-3 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Level RAID
              </label>
              <select
                value={raidLevel}
                onChange={(e) => setRaidLevel(e.target.value as RaidLevel)}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                {(['0', '1', '4', '5', '6', '1+0', '0+1'] as RaidLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {RAID_SPECS[lvl].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Jumlah Disk: {diskCount}
              </label>
              <input
                type="range"
                min={RAID_SPECS[raidLevel].minDisks}
                max={8}
                step={raidLevel === '1' || raidLevel === '1+0' || raidLevel === '0+1' ? 2 : 1}
                value={diskCount}
                onChange={(e) => {
                  setDiskCount(Number(e.target.value));
                  setFailedDisks([]);
                }}
                className="mt-2 w-full cursor-pointer accent-brand-600"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Kapasitas per Disk (GB)
              </label>
              <input
                type="number"
                min={100}
                step={250}
                value={diskCapGb}
                onChange={(e) => setDiskCapGb(Math.max(100, Number(e.target.value)))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
          </div>

          {/* Interactive Disk Array */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">
                Klik disk untuk simulasi kerusakan (Fail / Healthy)
              </span>
              <span className="font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {RAID_SPECS[raidLevel].parityNote}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Array.from({ length: diskCount }, (_, idx) => {
                const isFailed = failedDisks.includes(idx);
                const roleLabel =
                  raidLevel === '0'
                    ? `Data Stripe`
                    : raidLevel === '1' || raidLevel === '1+0'
                      ? idx % 2 === 0
                        ? `Data`
                        : `Mirror`
                      : raidLevel === '0+1'
                        ? idx < diskCount / 2
                          ? `Stripe Set A`
                          : `Mirror Set B`
                        : raidLevel === '4'
                          ? idx === diskCount - 1
                            ? `Parity (P)`
                            : `Data`
                          : raidLevel === '5'
                            ? `Data + P rotasi`
                            : `Data + P,Q`;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDiskFail(idx)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                      isFailed
                        ? 'border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-100'
                        : 'border-border-light bg-paper-subtle/60 hover:border-brand-500/60 dark:border-border-dark dark:bg-surface-dark-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span>Disk {idx}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          isFailed
                            ? 'bg-rose-600 text-white'
                            : 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {isFailed ? 'FAIL' : 'OK'}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[10.5px] opacity-80">{roleLabel}</div>
                    <div className="font-mono text-[10.5px] opacity-70">{diskCapGb} GB</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Integrity & Capacity Summary */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs ${
              raidStatus.dataLost
                ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/45 dark:text-rose-100'
                : failedDisks.length > 0
                  ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100'
                  : 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {raidStatus.dataLost ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              <span>
                Status Array:{' '}
                {raidStatus.dataLost
                  ? 'DATA HILANG (Kerusakan melebihi toleransi RAID!)'
                  : failedDisks.length > 0
                    ? `DEGRADED (${failedDisks.length} disk rusak, data tetap utuh via redundansi)`
                    : 'SEHAT (Semua disk aktif)'}
              </span>
            </div>
            <div className="font-mono font-bold tabular-nums">
              Kapasitas Terpakai: {raidStatus.usable} GB / {raidStatus.rawTotal} GB ({raidStatus.efficiency}%)
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
