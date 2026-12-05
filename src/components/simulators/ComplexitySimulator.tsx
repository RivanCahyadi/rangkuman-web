import React, { useMemo, useState } from 'react';
import { Gauge, CheckCircle2 } from 'lucide-react';

type ScenarioId = 'index-read' | 'undo-stack' | 'fast-lookup' | 'range-sorted' | 'front-insert';

interface ScenarioInfo {
  id: ScenarioId;
  label: string;
  bestStructure: string;
  reason: string;
  highlightKey: string;
}

const SCENARIOS: ScenarioInfo[] = [
  {
    id: 'index-read',
    label: 'Akses acak by indeks (500 mhs tetap)',
    bestStructure: 'Array (Tabel Kontigu)',
    reason: 'get(i) hanya O(1) lewat perhitungan alamat langsung; ukuran sudah tetap sehingga tidak perlu relokasi.',
    highlightKey: 'Array'
  },
  {
    id: 'front-insert',
    label: 'Sering sisip/hapus di awal, ukuran dinamis',
    bestStructure: 'Linked List (Berkait)',
    reason: 'insertFirst dan deleteFirst hanya O(1) (2 penugasan pointer), sementara array harus menggeser n elemen O(n).',
    highlightKey: 'Linked List'
  },
  {
    id: 'undo-stack',
    label: 'Riwayat Undo editor teks (LIFO)',
    bestStructure: 'Stack',
    reason: 'Push dan Pop di puncak selalu O(1); sesuai pola Last-In First-Out.',
    highlightKey: 'Stack'
  },
  {
    id: 'fast-lookup',
    label: 'Cari key-value super cepat (tak perlu urut)',
    bestStructure: 'Hash Table',
    reason: 'Add, Find, dan Delete rata-rata O(1) — tercepat untuk lookup unik bila urutan tidak dibutuhkan.',
    highlightKey: 'Hash Table'
  },
  {
    id: 'range-sorted',
    label: 'Lookup cepat + query rentang harga [x..y]',
    bestStructure: 'Balanced Search Tree',
    reason: 'Add/Find/Delete O(log n) sekaligus menjaga data terurut untuk enumerasi inorder dan query rentang.',
    highlightKey: 'Balanced BST'
  }
];

const DS_ROWS = [
  { name: 'Array', add: 'O(n)', find: 'O(n)', del: 'O(n)', getIdx: 'O(1)' },
  { name: 'Linked List', add: 'O(1)*', find: 'O(n)', del: 'O(n)', getIdx: 'O(n)' },
  { name: 'Stack', add: 'O(1)', find: '—', del: 'O(1)', getIdx: '—' },
  { name: 'Hash Table', add: 'O(1)', find: 'O(1)', del: 'O(1)', getIdx: '—' },
  { name: 'Balanced BST', add: 'O(log n)', find: 'O(log n)', del: 'O(log n)', getIdx: 'O(log n)' }
];

function formatOps(val: number): string {
  if (!Number.isFinite(val) || val > 1e15) return '> 10¹⁵ (hangs)';
  if (val >= 1e9) return `${(val / 1e9).toFixed(1)}B`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
  return String(Math.round(val));
}

export const ComplexitySimulator: React.FC = () => {
  const [nVal, setNVal] = useState<number>(30);
  const [scenarioId, setScenarioId] = useState<ScenarioId>('range-sorted');

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  const metrics = useMemo(() => {
    const logn = Math.max(1, Math.log2(nVal));
    const nlogn = nVal * logn;
    const n2 = nVal * nVal;
    const exp2 = nVal > 50 ? Infinity : Math.pow(2, nVal);
    return [
      { label: 'O(1)', ops: 1, color: '#059669' },
      { label: 'O(log n)', ops: logn, color: '#0D9488' },
      { label: 'O(n)', ops: nVal, color: '#0284C7' },
      { label: 'O(n log n)', ops: nlogn, color: '#6366F1' },
      { label: 'O(n²)', ops: n2, color: '#D97706' },
      { label: 'O(2ⁿ)', ops: exp2, color: '#E11D48' }
    ];
  }, [nVal]);

  // SVG chart curves for x in [1..nVal], normalized to yMax = nVal^2 (or clamped)
  const svgPaths = useMemo(() => {
    const w = 310;
    const h = 115;
    const padL = 24;
    const padB = 18;
    const maxN = Math.max(10, nVal);
    const yMax = Math.max(20, maxN * maxN);

    const buildPath = (fn: (x: number) => number) => {
      const pts: string[] = [];
      const samples = 28;
      for (let i = 0; i <= samples; i++) {
        const xVal = 1 + ((maxN - 1) * i) / samples;
        const rawY = fn(xVal);
        const clamped = Math.min(rawY, yMax);
        const px = padL + (i / samples) * (w - padL - 8);
        const py = h - padB - (clamped / yMax) * (h - padB - 10);
        pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return [
      { label: 'O(log n)', d: buildPath((x) => Math.log2(x + 1)), color: '#0D9488' },
      { label: 'O(n)', d: buildPath((x) => x), color: '#0284C7' },
      { label: 'O(n log n)', d: buildPath((x) => x * Math.log2(x + 1)), color: '#6366F1' },
      { label: 'O(n²)', d: buildPath((x) => x * x), color: '#D97706' },
      { label: 'O(2ⁿ)', d: buildPath((x) => Math.pow(2, Math.min(x, 22))), color: '#E11D48' }
    ];
  }, [nVal]);

  return (
    <div className="space-y-3.5">
      {/* Live N Slider */}
      <div className="rounded-xl border border-border-light bg-paper-subtle/60 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink dark:text-ink-dark">
            <Gauge className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>Ukuran Input Data (n)</span>
          </span>
          <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-xs font-bold text-teal-800 tabular-nums dark:bg-teal-950/50 dark:text-teal-300">
            n = {nVal.toLocaleString('id-ID')}
          </span>
        </div>
        <input
          type="range"
          min={5}
          max={100}
          value={nVal}
          onChange={(e) => setNVal(Number(e.target.value))}
          className="w-full accent-teal-600"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[10, 20, 50, 100].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setNVal(p)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                nVal === p
                  ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                  : 'border-border-light bg-surface text-ink-muted dark:border-border-dark dark:bg-surface-dark'
              }`}
            >
              n={p}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Growth Chart + Live Operation Counts */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <svg viewBox="0 0 320 120" className="h-32 w-full">
          <line x1={24} y1={102} x2={312} y2={102} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
          <line x1={24} y1={10} x2={24} y2={102} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth={1.2} />
          {svgPaths.map((p) => (
            <path key={p.label} d={p.d} fill="none" stroke={p.color} strokeWidth={2.2} strokeLinecap="round" />
          ))}
          <text x={285} y={114} className="fill-zinc-400 font-mono text-[9px]">
            n={nVal}
          </text>
          <text x={4} y={18} className="fill-zinc-400 font-mono text-[9px]">
            ops
          </text>
        </svg>

        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-border-light bg-paper-subtle/60 px-2 py-1.5 dark:border-border-dark dark:bg-surface-dark-subtle"
            >
              <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
                <span className="text-ink dark:text-ink-dark">{m.label}</span>
              </div>
              <div className="mt-0.5 font-mono text-xs font-semibold text-ink-muted tabular-nums dark:text-ink-dark-muted">
                {formatOps(m.ops)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Structure Advisor */}
      <div className="space-y-2 rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <div className="text-xs font-semibold text-ink dark:text-ink-dark">
          Simulasi Pemilihan Struktur Data (Pilih Kebutuhan)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenarioId(s.id)}
              className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                scenarioId === s.id
                  ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                  : 'border-border-light bg-paper-subtle/50 text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark-subtle'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/75 p-2.5 text-xs text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/35 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <div className="font-semibold">Rekomendasi: {scenario.bestStructure}</div>
            <p className="mt-0.5 text-[11.5px] opacity-90">{scenario.reason}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px] tabular-nums">
            <thead>
              <tr className="border-b border-border-light text-ink-muted dark:border-border-dark dark:text-ink-dark-muted">
                <th className="py-1 pr-2 font-sans">Struktur</th>
                <th className="px-1.5 py-1">Add</th>
                <th className="px-1.5 py-1">Find</th>
                <th className="px-1.5 py-1">Del</th>
                <th className="px-1.5 py-1">Idx</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {DS_ROWS.map((r) => {
                const win = r.name === scenario.highlightKey;
                return (
                  <tr
                    key={r.name}
                    className={
                      win
                        ? 'bg-teal-50/90 font-semibold text-teal-950 dark:bg-teal-950/50 dark:text-teal-200'
                        : 'text-ink dark:text-ink-dark'
                    }
                  >
                    <td className="py-1.5 pr-2 font-sans">{r.name}</td>
                    <td className="px-1.5 py-1.5">{r.add}</td>
                    <td className="px-1.5 py-1.5">{r.find}</td>
                    <td className="px-1.5 py-1.5">{r.del}</td>
                    <td className="px-1.5 py-1.5">{r.getIdx}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
