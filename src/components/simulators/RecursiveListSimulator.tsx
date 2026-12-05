import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, GitMerge, ShieldAlert, Split } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

type RecListMode = 'zigzag' | 'splitUnique' | 'deleteX-safe' | 'deleteX-bug';

interface RecListStep {
  primaryLabel: string;
  items: { val: number; tag?: 'l1' | 'l2' | 'del' | 'freed' | 'keep' }[];
  secondaryLabel?: string;
  secondaryItems?: { val: number; tag?: 'l1' | 'l2' }[];
  callDepth: string[];
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const MODE_CODES: Record<RecListMode, string> = {
  zigzag: `function mergeZigzag(L1: List, L2: List) → List
ALGORITMA
  if IsEmpty(L1) then → L2
  else if IsEmpty(L2) then → L1
  else
    → konso(head(L1), mergeZigzag(L2, tail(L1)))`,
  splitUnique: `procedure splitUnique(input L: List, output L1, L2: List)
ALGORITMA
  if IsEmpty(L) then
    L1 ← NIL ; L2 ← NIL
  else
    e ← head(L)
    if findX(tail(L), e) then
      splitUnique(removeAllX(tail(L), e), t1, t2)
      L1 ← t1 ; L2 ← konso(e, t2)
    else
      splitUnique(tail(L), t1, t2)
      L1 ← konso(e, t1) ; L2 ← t2`,
  'deleteX-safe': `procedure deleteX(input/output l: List, input x: ElType)
ALGORITMA
  if not isEmpty(l) then
    deleteX(l↑.next, x)
    if (l↑.info = x) then
      p ← l ; l ← l↑.next ; dealokasi(p)`,
  'deleteX-bug': `{ VERSI SALAH — URUTAN DEALOKASI TERBALIK! }
  if (l↑.info = x) then
    dealokasi(l)          { SALAH: l dibebaskan duluan! }
    l ← l↑.next           { DANGLING POINTER! Membaca memori bebas }`
};

function parseNums(str: string): number[] {
  if (!str.trim()) return [];
  return str
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((s) => s !== '' && !Number.isNaN(Number(s)))
    .map(Number)
    .slice(0, 7);
}

function buildRecSteps(mode: RecListMode, l1Raw: string, l2Raw: string, targetX: number): RecListStep[] {
  const steps: RecListStep[] = [];
  const l1 = parseNums(l1Raw);
  const l2 = parseNums(l2Raw);

  if (mode === 'zigzag') {
    const a = l1.map((v) => ({ val: v, tag: 'l1' as const }));
    const b = l2.map((v) => ({ val: v, tag: 'l2' as const }));
    const traceCalls: string[] = [];
    const built: { val: number; tag: 'l1' | 'l2' }[] = [];

    const run = (
      curA: { val: number; tag: 'l1' | 'l2' }[],
      curB: { val: number; tag: 'l1' | 'l2' }[]
    ): { val: number; tag: 'l1' | 'l2' }[] => {
      traceCalls.push(
        `mergeZigzag([${curA.map((x) => x.val).join(',')}], [${curB.map((x) => x.val).join(',')}])`
      );
      if (curA.length === 0) {
        steps.push({
          primaryLabel: 'Hasil konso sementara',
          items: [...built, ...curB],
          callDepth: [...traceCalls],
          activeLines: [3],
          narration: `Basis: L1 kosong → langsung kembalikan sisa L2 = {${curB.map((x) => x.val).join(', ') || 'NIL'}}.`,
          tone: 'success'
        });
        return curB;
      }
      if (curB.length === 0) {
        steps.push({
          primaryLabel: 'Hasil konso sementara',
          items: [...built, ...curA],
          callDepth: [...traceCalls],
          activeLines: [4],
          narration: `Basis: L2 kosong → langsung kembalikan sisa L1 = {${curA.map((x) => x.val).join(', ')}}.`,
          tone: 'success'
        });
        return curA;
      }
      const headA = curA[0];
      built.push(headA);
      steps.push({
        primaryLabel: 'Urutan elemen yang diambil konso',
        items: [...built],
        secondaryLabel: 'Argumen rekursi berikutnya (ditukar!)',
        secondaryItems: [...curB, ...curA.slice(1)],
        callDepth: [...traceCalls],
        activeLines: [6],
        narration: `Ambil head(L1) = ${headA.val}, lalu TUKAR argumen menjadi mergeZigzag(L2, tail(L1)) agar giliran berikutnya mengambil dari list seberangnya.`,
        tone: 'default'
      });
      return [headA, ...run(curB, curA.slice(1))];
    };

    const finalRes = run(a, b);
    steps.push({
      primaryLabel: 'List Hasil Akhir mergeZigzag',
      items: finalRes,
      callDepth: traceCalls,
      activeLines: [1],
      narration: `Selesai! Seluruh konso menyatu menjadi {${finalRes.map((x) => x.val).join(', ') || 'NIL'}}.`,
      tone: 'success'
    });
  } else if (mode === 'splitUnique') {
    const calls: string[] = [];
    const runSplit = (cur: number[]): { u: number[]; d: number[] } => {
      calls.push(`splitUnique({${cur.join(',')}})`);
      if (cur.length === 0) {
        steps.push({
          primaryLabel: 'L1 (Elemen Unik)',
          items: [],
          secondaryLabel: 'L2 (Elemen Tidak Unik — tanpa duplikat)',
          secondaryItems: [],
          callDepth: [...calls],
          activeLines: [3, 4],
          narration: `Basis: IsEmpty(L) = true → inisialisasi L1 ← NIL dan L2 ← NIL, lalu menyusut kembali ke atas.`,
          tone: 'default'
        });
        return { u: [], d: [] };
      }
      const e = cur[0];
      const rest = cur.slice(1);
      const isDup = rest.includes(e);
      if (isDup) {
        const filtered = rest.filter((v) => v !== e);
        steps.push({
          primaryLabel: `Memeriksa head(L) = ${e}`,
          items: cur.map((v) => ({ val: v, tag: v === e ? ('del' as const) : ('keep' as const) })),
          callDepth: [...calls],
          activeLines: [7, 8],
          narration: `findX(tail(L), ${e}) = true (duplikat)! Panggil splitUnique(removeAllX(tail(L), ${e})) agar ${e} tidak masuk dua kali ke L2.`,
          tone: 'default'
        });
        const sub = runSplit(filtered);
        const nextD = [e, ...sub.d];
        steps.push({
          primaryLabel: 'L1 (Elemen Unik)',
          items: sub.u.map((v) => ({ val: v, tag: 'l1' as const })),
          secondaryLabel: 'L2 (Elemen Tidak Unik — tanpa duplikat)',
          secondaryItems: nextD.map((v) => ({ val: v, tag: 'l2' as const })),
          callDepth: [...calls],
          activeLines: [9],
          narration: `Fase menyusut: masukkan ${e} sekali ke L2 via konso(${e}, t2) → L1={${sub.u.join(',')}}, L2={${nextD.join(',')}}.`,
          tone: 'default'
        });
        return { u: sub.u, d: nextD };
      } else {
        steps.push({
          primaryLabel: `Memeriksa head(L) = ${e}`,
          items: cur.map((v, i) => ({ val: v, tag: i === 0 ? ('l1' as const) : ('keep' as const) })),
          callDepth: [...calls],
          activeLines: [10, 11],
          narration: `findX(tail(L), ${e}) = false (${e} unik di sisa list) → lanjut splitUnique(tail(L)).`,
          tone: 'default'
        });
        const sub = runSplit(rest);
        const nextU = [e, ...sub.u];
        steps.push({
          primaryLabel: 'L1 (Elemen Unik)',
          items: nextU.map((v) => ({ val: v, tag: 'l1' as const })),
          secondaryLabel: 'L2 (Elemen Tidak Unik — tanpa duplikat)',
          secondaryItems: sub.d.map((v) => ({ val: v, tag: 'l2' as const })),
          callDepth: [...calls],
          activeLines: [12],
          narration: `Fase menyusut: masukkan ${e} ke L1 via konso(${e}, t1) → L1={${nextU.join(',')}}, L2={${sub.d.join(',')}}.`,
          tone: 'default'
        });
        return { u: nextU, d: sub.d };
      }
    };

    const res = runSplit(l1);
    steps.push({
      primaryLabel: 'L1 (Elemen Unik)',
      items: res.u.map((v) => ({ val: v, tag: 'l1' as const })),
      secondaryLabel: 'L2 (Elemen Tidak Unik — tanpa duplikat)',
      secondaryItems: res.d.map((v) => ({ val: v, tag: 'l2' as const })),
      callDepth: calls,
      activeLines: [1],
      narration: `splitUnique selesai! L1 = {${res.u.join(', ') || 'NIL'}} dan L2 = {${res.d.join(', ') || 'NIL'}}.`,
      tone: 'success'
    });
  } else {
    const list = l1.length > 0 ? l1 : [5, 3, 5, 7];
    const itemsState: { val: number; tag: 'keep' | 'del' | 'freed' }[] = list.map((v) => ({
      val: v,
      tag: 'keep'
    }));
    const calls: string[] = [];

    for (let i = 0; i <= list.length; i++) {
      const sub = list.slice(i);
      calls.push(`deleteX([${sub.join(',')}], ${targetX})`);
      steps.push({
        primaryLabel: `Menyelam ke l↑.next (x = ${targetX})`,
        items: itemsState.map((it) => ({ ...it })),
        callDepth: [...calls],
        activeLines: i === list.length ? [3] : [4],
        narration:
          i === list.length
            ? `Basis-0 (l = NIL): mulai kembali ke atas untuk memeriksa dan menghapus node bernilai ${targetX} dari belakang.`
            : `Rekursi turun dulu ke deleteX(l↑.next, ${targetX}) sebelum memeriksa simpul ${list[i]}.`,
        tone: 'default'
      });
    }

    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] === targetX) {
        if (mode === 'deleteX-bug') {
          itemsState[i].tag = 'freed';
          steps.push({
            primaryLabel: 'CRASH — Dangling Pointer!',
            items: itemsState.map((it) => ({ ...it })),
            callDepth: calls.slice(0, i + 1),
            activeLines: [3, 4],
            narration: `BAHAYA! Node ${list[i]} didealokasi DULUAN sebelum l ← l↑.next! Membaca l↑.next dari memori yang sudah dibebaskan memicu dangling pointer / undefined behavior!`,
            tone: 'danger'
          });
          return steps;
        } else {
          itemsState[i].tag = 'del';
          steps.push({
            primaryLabel: `Menghapus simpul ${list[i]} (Urutan Aman)`,
            items: itemsState.map((it) => ({ ...it })),
            callDepth: calls.slice(0, i + 1),
            activeLines: [5, 6],
            narration: `l↑.info = ${targetX} cocok! Simpan p ← l, sambungkan l ← l↑.next (langsung ubah next node sebelumnya karena parameter I/O), baru dealokasi(p).`,
            tone: 'success'
          });
        }
      } else {
        steps.push({
          primaryLabel: `Mempertahankan simpul ${list[i]}`,
          items: itemsState.map((it) => ({ ...it })),
          callDepth: calls.slice(0, i + 1),
          activeLines: [5],
          narration: `l↑.info = ${list[i]} ≠ ${targetX} → simpul tetap dipertahankan.`,
          tone: 'default'
        });
      }
    }

    const survivors = itemsState.filter((x) => x.tag !== 'del');
    steps.push({
      primaryLabel: 'Hasil Akhir deleteX (Aman, Nol Leak)',
      items: survivors,
      callDepth: [],
      activeLines: [1],
      narration: `Selesai! List kini berisi {${survivors.map((x) => x.val).join(', ') || 'NIL'}} dan semua simpul ${targetX} sudah didealokasi bersih.`,
      tone: 'success'
    });
  }

  return steps;
}

export const RecursiveListSimulator: React.FC = () => {
  const [mode, setMode] = useState<RecListMode>('zigzag');
  const [l1Input, setL1Input] = useState<string>('1, 2, 3, 4, 5');
  const [l2Input, setL2Input] = useState<string>('6, 7, 8');
  const [targetX, setTargetX] = useState<number>(5);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const steps = useMemo(() => buildRecSteps(mode, l1Input, l2Input, targetX), [mode, l1Input, l2Input, targetX]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [mode, l1Input, l2Input, targetX]);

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
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setMode('zigzag');
            setL1Input('1, 2, 3, 4, 5');
            setL2Input('6, 7, 8');
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            mode === 'zigzag'
              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
          }`}
        >
          <GitMerge className="h-3.5 w-3.5" />
          <span>mergeZigzag (UAS #1c)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('splitUnique');
            setL1Input('1, 2, 2, 3, 4, 4');
          }}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            mode === 'splitUnique'
              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
          }`}
        >
          <Split className="h-3.5 w-3.5" />
          <span>splitUnique (UAS #1b)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('deleteX-safe');
            setL1Input('5, 3, 5, 7');
            setTargetX(5);
          }}
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            mode === 'deleteX-safe'
              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
          }`}
        >
          deleteX (Aman)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('deleteX-bug');
            setL1Input('5, 3, 5, 7');
            setTargetX(5);
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            mode === 'deleteX-bug'
              ? 'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Demo Bug Dangling</span>
        </button>
      </div>

      {/* Custom Input Controls */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-light bg-paper-subtle/60 px-3 py-2 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
          <span>{mode === 'zigzag' ? 'L1:' : mode === 'splitUnique' ? 'List L:' : 'List l:'}</span>
          <input
            type="text"
            value={l1Input}
            onChange={(e) => setL1Input(e.target.value)}
            className="w-32 rounded-md border border-border-light bg-surface px-2 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
          />
        </label>
        {mode === 'zigzag' && (
          <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
            <span>L2:</span>
            <input
              type="text"
              value={l2Input}
              onChange={(e) => setL2Input(e.target.value)}
              className="w-24 rounded-md border border-border-light bg-surface px-2 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
            />
          </label>
        )}
        {(mode === 'deleteX-safe' || mode === 'deleteX-bug') && (
          <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
            <span>Hapus x:</span>
            <input
              type="number"
              value={targetX}
              onChange={(e) => setTargetX(Number(e.target.value))}
              className="w-16 rounded-md border border-border-light bg-surface px-2 py-1 font-mono text-xs tabular-nums dark:border-border-dark dark:bg-surface-dark"
            />
          </label>
        )}
        {mode === 'zigzag' && (
          <button
            type="button"
            onClick={() => {
              setL1Input('');
              setL2Input('6, 7, 8');
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
          >
            <AlertTriangle className="h-3 w-3" />
            <span>L1 Kosong</span>
          </button>
        )}
      </div>

      {/* Visual Nodes & Recursion Chain */}
      <div className="space-y-2.5 rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
        <div className="text-xs font-semibold text-ink dark:text-ink-dark">{current.primaryLabel}</div>
        <div className="flex flex-wrap items-center gap-1.5">
          {current.items.length === 0 ? (
            <span className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">NIL</span>
          ) : (
            current.items.map((item, idx) => {
              const cls =
                item.tag === 'l1'
                  ? 'border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200'
                  : item.tag === 'l2'
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                    : item.tag === 'del' || item.tag === 'freed'
                      ? 'border-rose-500 border-dashed bg-rose-50 text-rose-800 line-through dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200'
                      : 'border-border-light bg-paper-subtle text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark';
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums ${cls}`}
                >
                  <span>{item.val}</span>
                  {item.tag === 'l1' && <span className="text-[9px] font-normal opacity-75">L1</span>}
                  {item.tag === 'l2' && <span className="text-[9px] font-normal opacity-75">L2</span>}
                </div>
              );
            })
          )}
        </div>

        {current.secondaryLabel && (
          <div className="border-t border-border-light pt-2 dark:border-border-dark">
            <div className="mb-1.5 text-xs font-semibold text-ink dark:text-ink-dark">{current.secondaryLabel}</div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(current.secondaryItems ?? []).length === 0 ? (
                <span className="font-mono text-xs text-ink-muted dark:text-ink-dark-muted">NIL</span>
              ) : (
                (current.secondaryItems ?? []).map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums ${
                      item.tag === 'l2'
                        ? 'border-indigo-400 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                        : 'border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-500 dark:bg-teal-950/50 dark:text-teal-200'
                    }`}
                  >
                    <span>{item.val}</span>
                    {item.tag === 'l2' && <span className="text-[9px] font-normal opacity-75">L2</span>}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {current.callDepth.length > 0 && (
          <div className="border-t border-border-light pt-2 dark:border-border-dark">
            <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Jejak Pemanggilan Rekursif ({current.callDepth.length} lapis)
            </div>
            <div className="max-h-24 space-y-1 overflow-y-auto font-mono text-[11px]">
              {current.callDepth.map((call, idx) => (
                <div
                  key={idx}
                  className="truncate rounded bg-paper-subtle/70 px-2 py-0.5 text-ink-muted dark:bg-surface-dark-subtle dark:text-ink-dark-muted"
                >
                  {idx + 1}. {call}
                </div>
              ))}
            </div>
          </div>
        )}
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

      <NotationCodeBlock title="Notasi Algoritma" code={MODE_CODES[mode]} activeLines={current.activeLines} compact />
    </div>
  );
};
