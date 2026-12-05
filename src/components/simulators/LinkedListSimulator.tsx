import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

type ListOp = 'insertFirst' | 'insertLast' | 'deleteFirst' | 'deleteLast' | 'search';

interface MemNode {
  addr: string;
  info: number;
  next: string | null;
  status?: 'normal' | 'new' | 'active' | 'freed' | 'found';
}

interface ListStep {
  nodes: MemNode[];
  head: string | null;
  pointers: Record<string, string | null>;
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const OP_CODES: Record<ListOp, string> = {
  insertFirst: `procedure insertFirst(input/output l: List, input val: ElType)
ALGORITMA
  p ← newNode(val)
  if (p ≠ NIL) then
    p↑.next ← l
    l ← p`,
  insertLast: `procedure insertLast(input/output l: List, input val: ElType)
ALGORITMA
  if isEmpty(l) then insertFirst(l, val)
  else
    p ← newNode(val) ; last ← l
    while (last↑.next ≠ NIL) do last ← last↑.next
    last↑.next ← p`,
  deleteFirst: `procedure deleteFirst(input/output l: List, output val: ElType)
ALGORITMA
  p ← l
  l ← p↑.next
  val ← p↑.info
  dealokasi(p)`,
  deleteLast: `procedure deleteLast(input/output l: List, output val: ElType)
ALGORITMA
  p ← l ; prec ← NIL
  while (p↑.next ≠ NIL) do
    prec ← p ; p ← p↑.next
  if (prec = NIL) then l ← NIL
  else prec↑.next ← NIL
  val ← p↑.info ; dealokasi(p)`,
  search: `procedure SKEMAlistSearch1(input l: List, input x: ElType, output p, found)
ALGORITMA
  p ← l ; found ← false
  while (p ≠ NIL) and (not found) do
    if (x = p↑.info) then found ← true
    else p ← p↑.next`
};

function parseListInput(raw: string): number[] {
  if (!raw.trim()) return [];
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((s) => s !== '' && !Number.isNaN(Number(s)))
    .map(Number)
    .slice(0, 7);
}

function makeInitialNodes(values: number[]): { nodes: MemNode[]; head: string | null } {
  const addrs = ['0x10', '0x24', '0x38', '0x4C', '0x60', '0x74', '0x88'];
  const nodes: MemNode[] = values.map((v, i) => ({
    addr: addrs[i % addrs.length],
    info: v,
    next: i < values.length - 1 ? addrs[(i + 1) % addrs.length] : null,
    status: 'normal'
  }));
  return { nodes, head: nodes.length > 0 ? nodes[0].addr : null };
}

function buildListSteps(initVals: number[], op: ListOp, argVal: number | null): ListStep[] {
  const base = makeInitialNodes(initVals);
  const clone = (nodes: MemNode[]) => nodes.map((n) => ({ ...n }));
  const steps: ListStep[] = [];
  const newAddr = '0x9C';

  if ((op === 'insertFirst' || op === 'insertLast' || op === 'search') && argVal === null) {
    steps.push({
      nodes: clone(base.nodes),
      head: base.head,
      pointers: { l: base.head },
      activeLines: [],
      narration: `Masukkan angka terlebih dulu di kolom ${op === 'search' ? 'Cari x' : 'Nilai val'} untuk memulai simulasi.`,
      tone: 'warning'
    });
    return steps;
  }

  const safeArg = argVal ?? 0;

  if (op === 'insertFirst') {
    const nodes = clone(base.nodes);
    steps.push({
      nodes: clone(nodes),
      head: base.head,
      pointers: { l: base.head },
      activeLines: [1],
      narration: `State awal: l menunjuk ${base.head ?? 'NIL'}. Akan menjalankan insertFirst(l, ${safeArg}).`,
      tone: 'default'
    });
    nodes.unshift({ addr: newAddr, info: safeArg, next: null, status: 'new' });
    steps.push({
      nodes: clone(nodes),
      head: base.head,
      pointers: { l: base.head, p: newAddr },
      activeLines: [3],
      narration: `Alokasi p ← newNode(${safeArg}) di alamat ${newAddr} dengan p↑.next = NIL.`,
      tone: 'default'
    });
    nodes[0].next = base.head;
    steps.push({
      nodes: clone(nodes),
      head: base.head,
      pointers: { l: base.head, p: newAddr },
      activeLines: [5],
      narration: `Sambungkan p↑.next ← l (${base.head ?? 'NIL'}) terlebih dulu sebelum menggeser l agar simpul lama tidak hilang.`,
      tone: 'default'
    });
    nodes[0].status = 'found';
    steps.push({
      nodes: clone(nodes),
      head: newAddr,
      pointers: { l: newAddr, p: newAddr },
      activeLines: [6],
      narration: `Geser l ← p (${newAddr}). insertFirst selesai dalam O(1) — hanya 2 penugasan pointer!`,
      tone: 'success'
    });
  } else if (op === 'insertLast') {
    const nodes = clone(base.nodes);
    if (!base.head) {
      steps.push({
        nodes: [],
        head: null,
        pointers: { l: null },
        activeLines: [3],
        narration: `List kosong (l = NIL)! insertLast langsung memanggil insertFirst(l, ${safeArg}).`,
        tone: 'warning'
      });
      steps.push({
        nodes: [{ addr: newAddr, info: safeArg, next: null, status: 'found' }],
        head: newAddr,
        pointers: { l: newAddr, p: newAddr },
        activeLines: [3],
        narration: `Simpul baru ${newAddr} (info=${safeArg}) menjadi elemen pertama sekaligus terakhir.`,
        tone: 'success'
      });
    } else {
      nodes.push({ addr: newAddr, info: safeArg, next: null, status: 'new' });
      let lastIdx = 0;
      steps.push({
        nodes: clone(nodes),
        head: base.head,
        pointers: { l: base.head, last: nodes[0].addr, p: newAddr },
        activeLines: [5],
        narration: `Alokasi p (${newAddr}, info=${safeArg}) dan inisialisasi traversal last ← l (${nodes[0].addr}).`,
        tone: 'default'
      });
      while (nodes[lastIdx].next !== null) {
        const nextAddr = nodes[lastIdx].next;
        lastIdx = nodes.findIndex((n) => n.addr === nextAddr);
        steps.push({
          nodes: clone(nodes).map((n, i) => ({ ...n, status: i === lastIdx ? 'active' : n.status })),
          head: base.head,
          pointers: { l: base.head, last: nodes[lastIdx].addr, p: newAddr },
          activeLines: [6],
          narration: `last↑.next ≠ NIL → geser last ke ${nodes[lastIdx].addr} (info = ${nodes[lastIdx].info}). Traversal butuh O(n).`,
          tone: 'default'
        });
      }
      nodes[lastIdx].next = newAddr;
      nodes[nodes.length - 1].status = 'found';
      steps.push({
        nodes: clone(nodes),
        head: base.head,
        pointers: { l: base.head, last: nodes[lastIdx].addr, p: newAddr },
        activeLines: [7],
        narration: `last↑.next = NIL ditemukan di ${nodes[lastIdx].addr}. Sambungkan last↑.next ← p (${newAddr}). Selesai!`,
        tone: 'success'
      });
    }
  } else if (op === 'deleteFirst') {
    const nodes = clone(base.nodes);
    if (!base.head) {
      steps.push({
        nodes: [],
        head: null,
        pointers: { l: null },
        activeLines: [1],
        narration: `PREKONDISI DILANGGAR: deleteFirst mensyaratkan list tidak kosong (l ≠ NIL).`,
        tone: 'danger'
      });
    } else {
      const pAddr = nodes[0].addr;
      const nextHead = nodes[0].next;
      const val = nodes[0].info;
      steps.push({
        nodes: clone(nodes).map((n, i) => ({ ...n, status: i === 0 ? 'active' : 'normal' })),
        head: base.head,
        pointers: { l: base.head, p: pAddr },
        activeLines: [3],
        narration: `Simpan alamat simpul pertama: p ← l (${pAddr}).`,
        tone: 'default'
      });
      steps.push({
        nodes: clone(nodes).map((n, i) => ({ ...n, status: i === 0 ? 'active' : 'normal' })),
        head: nextHead,
        pointers: { l: nextHead, p: pAddr },
        activeLines: [4, 5],
        narration: `Geser l ← p↑.next (${nextHead ?? 'NIL'}) dan ambil val ← p↑.info (${val}) SEBELUM dealokasi.`,
        tone: 'default'
      });
      steps.push({
        nodes: clone(nodes).map((n, i) => ({ ...n, status: i === 0 ? 'freed' : 'normal' })),
        head: nextHead,
        pointers: { l: nextHead },
        activeLines: [6],
        narration: `dealokasi(p): simpul ${pAddr} dikembalikan ke sistem. val = ${val}, list baru mulai dari ${nextHead ?? 'NIL'}.`,
        tone: 'success'
      });
    }
  } else if (op === 'deleteLast') {
    const nodes = clone(base.nodes);
    if (!base.head) {
      steps.push({
        nodes: [],
        head: null,
        pointers: { l: null },
        activeLines: [1],
        narration: `PREKONDISI DILANGGAR: deleteLast mensyaratkan list tidak kosong (l ≠ NIL).`,
        tone: 'danger'
      });
    } else {
      let pIdx = 0;
      let precIdx = -1;
      steps.push({
        nodes: clone(nodes).map((n, i) => ({ ...n, status: i === 0 ? 'active' : 'normal' })),
        head: base.head,
        pointers: { l: base.head, p: nodes[0].addr, prec: null },
        activeLines: [3],
        narration: `Inisialisasi p ← l (${nodes[0].addr}) dan prec ← NIL.`,
        tone: 'default'
      });
      while (nodes[pIdx].next !== null) {
        precIdx = pIdx;
        pIdx = nodes.findIndex((n) => n.addr === nodes[precIdx].next);
        steps.push({
          nodes: clone(nodes).map((n, i) => ({ ...n, status: i === pIdx ? 'active' : 'normal' })),
          head: base.head,
          pointers: { l: base.head, p: nodes[pIdx].addr, prec: nodes[precIdx].addr },
          activeLines: [4, 5],
          narration: `p↑.next ≠ NIL → geser serentak prec ← ${nodes[precIdx].addr} dan p ← ${nodes[pIdx].addr}.`,
          tone: 'default'
        });
      }
      const val = nodes[pIdx].info;
      if (precIdx === -1) {
        steps.push({
          nodes: clone(nodes).map((n) => ({ ...n, status: 'freed' })),
          head: null,
          pointers: { l: null, prec: null },
          activeLines: [6, 8],
          narration: `KASUS 1 ELEMEN! Karena prec = NIL, set l ← NIL (jangan akses prec↑.next!), simpan val = ${val}, lalu dealokasi(${nodes[pIdx].addr}).`,
          tone: 'warning'
        });
      } else {
        nodes[precIdx].next = null;
        nodes[pIdx].status = 'freed';
        steps.push({
          nodes: clone(nodes),
          head: base.head,
          pointers: { l: base.head, prec: nodes[precIdx].addr },
          activeLines: [7, 8],
          narration: `prec ≠ NIL → putus sambungan prec↑.next ← NIL, simpan val = ${val}, lalu dealokasi(${nodes[pIdx].addr}).`,
          tone: 'success'
        });
      }
    }
  } else {
    const nodes = clone(base.nodes);
    let idx = 0;
    let found = false;
    steps.push({
      nodes: clone(nodes),
      head: base.head,
      pointers: { l: base.head, p: base.head },
      activeLines: [3],
      narration: `Mulai SKEMAlistSearch1 mencari x = ${safeArg}: p ← l (${base.head ?? 'NIL'}), found ← false.`,
      tone: 'default'
    });
    while (idx < nodes.length && !found) {
      if (nodes[idx].info === safeArg) {
        found = true;
        steps.push({
          nodes: clone(nodes).map((n, i) => ({ ...n, status: i === idx ? 'found' : 'normal' })),
          head: base.head,
          pointers: { l: base.head, p: nodes[idx].addr },
          activeLines: [5],
          narration: `Cocok! p↑.info = ${safeArg} di alamat ${nodes[idx].addr} → found ← true, loop berhenti.`,
          tone: 'success'
        });
      } else {
        const nextAddr = nodes[idx].next;
        steps.push({
          nodes: clone(nodes).map((n, i) => ({ ...n, status: i === idx ? 'active' : 'normal' })),
          head: base.head,
          pointers: { l: base.head, p: nextAddr },
          activeLines: [6],
          narration: `p↑.info (${nodes[idx].info}) ≠ ${safeArg} → geser p ← p↑.next (${nextAddr ?? 'NIL'}).`,
          tone: 'default'
        });
        idx++;
      }
    }
    if (!found) {
      steps.push({
        nodes: clone(nodes),
        head: base.head,
        pointers: { l: base.head, p: null },
        activeLines: [4],
        narration: `p = NIL dan found = false. Nilai ${safeArg} tidak ditemukan pada list (worst-case O(n)).`,
        tone: 'warning'
      });
    }
  }

  return steps;
}

export const LinkedListSimulator: React.FC = () => {
  const [listText, setListText] = useState<string>('9, 12, 5');
  const [op, setOp] = useState<ListOp>('insertFirst');
  const [argInput, setArgInput] = useState<string>('7');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(850);

  const initVals = useMemo(() => parseListInput(listText), [listText]);
  const parsedArg = useMemo(() => {
    const t = argInput.trim();
    if (!t) return null;
    const n = Number(t);
    return Number.isNaN(n) ? null : n;
  }, [argInput]);

  const steps = useMemo(() => buildListSteps(initVals, op, parsedArg), [initVals, op, parsedArg]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [listText, op, argInput]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, steps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const isMutatingFinished =
    safeIdx === steps.length - 1 &&
    op !== 'search' &&
    current.tone !== 'danger' &&
    current.tone !== 'warning';

  const resultingValues = useMemo(() => {
    return current.nodes.filter((n) => n.status !== 'freed').map((n) => n.info);
  }, [current.nodes]);

  const applyResultToList = () => {
    setListText(resultingValues.join(', '));
  };

  return (
    <div className="space-y-3">
      {/* Operation Selector */}
      <div className="flex flex-wrap gap-1.5">
        {(['insertFirst', 'insertLast', 'deleteFirst', 'deleteLast', 'search'] as ListOp[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setOp(k)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors duration-150 ${
              op === k
                ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {/* Inputs & Edge-Case Presets */}
      <div className="space-y-2 rounded-xl border border-border-light bg-paper-subtle/60 px-3 py-2.5 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex flex-1 items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
            <span className="shrink-0">List awal:</span>
            <input
              type="text"
              value={listText}
              onChange={(e) => setListText(e.target.value)}
              placeholder="Contoh: 9, 12, 5"
              className="w-full min-w-[110px] rounded-md border border-border-light bg-surface px-2 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
            />
          </label>
          {(op === 'insertFirst' || op === 'insertLast' || op === 'search') && (
            <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
              <span>{op === 'search' ? 'Cari x:' : 'Nilai val:'}</span>
              <input
                type="number"
                value={argInput}
                onChange={(e) => setArgInput(e.target.value)}
                className="w-16 rounded-md border border-border-light bg-surface px-2 py-1 font-mono text-xs tabular-nums dark:border-border-dark dark:bg-surface-dark"
              />
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setListText('9, 12, 5');
              setOp('insertFirst');
              setArgInput('7');
            }}
            className="cursor-pointer rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
          >
            Normal [9,12,5]
          </button>
          <button
            type="button"
            onClick={() => {
              setListText('');
              setOp('insertLast');
              setArgInput('42');
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
          >
            <AlertTriangle className="h-3 w-3" />
            <span>List Kosong</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setListText('15');
              setOp('deleteLast');
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
          >
            <AlertTriangle className="h-3 w-3" />
            <span>1 Elemen (deleteLast)</span>
          </button>
          {isMutatingFinished && (
            <button
              type="button"
              onClick={applyResultToList}
              className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-zinc-950"
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Terapkan Hasil ke List</span>
            </button>
          )}
        </div>
      </div>

      {/* Pointer Arena Visualization */}
      <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-3 flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {Object.entries(current.pointers).map(([pName, target]) => (
            <span
              key={pName}
              className="rounded-md border border-teal-300/70 bg-teal-50/80 px-2 py-0.5 font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200"
            >
              {pName} → {target ?? 'NIL'}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 overflow-x-auto py-2">
          {current.nodes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border-light px-4 py-3 font-mono text-xs text-ink-muted dark:border-border-dark dark:text-ink-dark-muted">
              l → NIL (List Kosong)
            </div>
          ) : (
            current.nodes.map((node, idx) => {
              const attachedPtrs = Object.entries(current.pointers)
                .filter(([, addr]) => addr === node.addr)
                .map(([name]) => name);
              const styleMap = {
                normal: 'border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle',
                new: 'border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40',
                active: 'border-teal-600 bg-teal-50 dark:border-teal-400 dark:bg-teal-950/50',
                found: 'border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/40',
                freed: 'border-rose-400 border-dashed bg-rose-50/70 opacity-60 line-through dark:border-rose-700 dark:bg-rose-950/30'
              }[node.status ?? 'normal'];

              return (
                <React.Fragment key={`${node.addr}-${idx}`}>
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex min-h-[1.15rem] gap-1">
                      {attachedPtrs.map((pt) => (
                        <span
                          key={pt}
                          className="rounded bg-teal-700 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white dark:bg-teal-400 dark:text-zinc-950"
                        >
                          {pt}
                        </span>
                      ))}
                    </div>
                    <div className={`overflow-hidden rounded-lg border font-mono text-xs ${styleMap}`}>
                      <div className="border-b border-black/10 px-2 py-0.5 text-center text-[10px] text-ink-muted dark:border-white/10 dark:text-ink-dark-muted">
                        @{node.addr}
                      </div>
                      <div className="flex divide-x divide-black/10 dark:divide-white/10">
                        <div className="px-3 py-2 text-sm font-bold text-ink tabular-nums dark:text-ink-dark">
                          {node.info}
                        </div>
                        <div className="flex items-center px-2 py-2 text-[11px] text-teal-800 dark:text-teal-300">
                          {node.next ?? 'NIL'}
                        </div>
                      </div>
                    </div>
                  </div>
                  {node.next !== null && (
                    <ArrowRight className="mt-4 h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                  )}
                </React.Fragment>
              );
            })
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

      <NotationCodeBlock title={`Notasi ${op}`} code={OP_CODES[op]} activeLines={current.activeLines} compact />
    </div>
  );
};
