import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, GitBranch } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

type TreeOp = 'preOrder' | 'inOrder' | 'postOrder' | 'nbLeaf' | 'deleteTree';
type TreePreset = 'balanced' | 'skewed-left' | 'single' | 'empty';

interface BNode {
  id: string;
  label: string;
  x: number;
  y: number;
  left?: BNode;
  right?: BNode;
}

interface TreeStep {
  activeNodeId: string | null;
  visitedIds: string[];
  deletedIds: string[];
  outputSeq: string[];
  predicateTag: string;
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const TREE_CODES: Record<TreeOp, string> = {
  preOrder: `procedure preOrder(input p: BinTree)
ALGORITMA
  if not isTreeEmpty(p) then
    output(p↑.info)        { 1. Akar }
    preOrder(p↑.left)      { 2. Kiri }
    preOrder(p↑.right)     { 3. Kanan }`,
  inOrder: `procedure inOrder(input p: BinTree)
ALGORITMA
  if not isTreeEmpty(p) then
    inOrder(p↑.left)       { 1. Kiri }
    output(p↑.info)        { 2. Akar }
    inOrder(p↑.right)      { 3. Kanan }`,
  postOrder: `procedure postOrder(input p: BinTree)
ALGORITMA
  if not isTreeEmpty(p) then
    postOrder(p↑.left)     { 1. Kiri }
    postOrder(p↑.right)    { 2. Kanan }
    output(p↑.info)        { 3. Akar }`,
  nbLeaf: `function nbLeaf1(p: BinTree) → integer { Basis-1 }
ALGORITMA
  if isOneElmt(p) then → 1
  else depend on (p)
    isUnerLeft(p)  : → nbLeaf1(p↑.left)
    isUnerRight(p) : → nbLeaf1(p↑.right)
    isBiner(p)     : → nbLeaf1(p↑.left) + nbLeaf1(p↑.right)`,
  deleteTree: `procedure deleteTree(input/output p: BinTree)
ALGORITMA
  if not isTreeEmpty(p) then
    deleteTree(p↑.left)    { hapus kiri dulu }
    deleteTree(p↑.right)   { hapus kanan dulu }
    deallocTreeNode(p)     { baru dealokasi akar! }
    p ← NIL`
};

function makePresetTree(preset: TreePreset): BNode | undefined {
  if (preset === 'empty') return undefined;
  if (preset === 'single') return { id: 'A', label: 'A', x: 180, y: 34 };
  if (preset === 'skewed-left') {
    return {
      id: 'A',
      label: 'A',
      x: 240,
      y: 30,
      left: {
        id: 'B',
        label: 'B',
        x: 165,
        y: 88,
        left: { id: 'C', label: 'C', x: 95, y: 146 }
      }
    };
  }
  return {
    id: 'A',
    label: 'A',
    x: 180,
    y: 28,
    left: {
      id: 'B',
      label: 'B',
      x: 95,
      y: 86,
      left: { id: 'C', label: 'C', x: 50, y: 148 },
      right: { id: 'D', label: 'D', x: 140, y: 148 }
    },
    right: {
      id: 'E',
      label: 'E',
      x: 265,
      y: 86,
      left: { id: 'F', label: 'F', x: 220, y: 148 },
      right: { id: 'G', label: 'G', x: 310, y: 148 }
    }
  };
}

function getPredicate(n: BNode): string {
  if (!n.left && !n.right) return 'isOneElmt (Daun)';
  if (n.left && !n.right) return 'isUnerLeft';
  if (!n.left && n.right) return 'isUnerRight';
  return 'isBiner';
}

function buildTreeSteps(root: BNode | undefined, op: TreeOp): TreeStep[] {
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const deleted: string[] = [];
  const out: string[] = [];

  if (!root) {
    steps.push({
      activeNodeId: null,
      visitedIds: [],
      deletedIds: [],
      outputSeq: [],
      predicateTag: 'isTreeEmpty = true',
      activeLines: [3],
      narration:
        op === 'nbLeaf'
          ? 'Pohon kosong (p = NIL): pembungkus Basis-0 nbLeaf langsung mengembalikan 0 tanpa memanggil nbLeaf1.'
          : 'Basis-0 tercapai (isTreeEmpty(p) = true): pohon kosong, tidak ada simpul yang diproses.',
      tone: 'warning'
    });
    return steps;
  }

  const push = (
    node: BNode | null,
    lines: number[],
    narration: string,
    tone: TreeStep['tone'] = 'default'
  ) => {
    steps.push({
      activeNodeId: node ? node.id : null,
      visitedIds: [...visited],
      deletedIds: [...deleted],
      outputSeq: [...out],
      predicateTag: node ? `${node.label}: ${getPredicate(node)}` : 'Selesai',
      activeLines: lines,
      narration,
      tone
    });
  };

  if (op === 'preOrder') {
    const go = (n?: BNode) => {
      if (!n) return;
      visited.push(n.id);
      out.push(n.label);
      push(n, [4], `Preorder: cetak akar ${n.label} lebih dulu → urutan [${out.join('-')}], lalu turun ke kiri & kanan.`);
      go(n.left);
      go(n.right);
    };
    go(root);
    push(null, [1], `Traversal Preorder selesai! Urutan akhir: ${out.join('-')}.`, 'success');
  } else if (op === 'inOrder') {
    const go = (n?: BNode) => {
      if (!n) return;
      if (n.left) {
        push(n, [4], `Di simpul ${n.label}: tahan dulu cetak akar, selami subpohon kiri (${n.left.label}).`);
        go(n.left);
      }
      visited.push(n.id);
      out.push(n.label);
      push(n, [5], `Subpohon kiri ${n.label} selesai → cetak akar ${n.label}! Urutan sementara: [${out.join('-')}].`, 'success');
      if (n.right) {
        go(n.right);
      }
    };
    go(root);
    push(null, [1], `Traversal Inorder selesai! Urutan akhir: ${out.join('-')}.`, 'success');
  } else if (op === 'postOrder') {
    const go = (n?: BNode) => {
      if (!n) return;
      if (n.left || n.right) {
        push(n, [4, 5], `Di simpul ${n.label}: proses seluruh anak (kiri lalu kanan) dulu sebelum mencetak ${n.label}.`);
      }
      go(n.left);
      go(n.right);
      visited.push(n.id);
      out.push(n.label);
      push(n, [6], `Semua anak ${n.label} sudah diproses → cetak akar ${n.label}! Urutan: [${out.join('-')}].`, 'success');
    };
    go(root);
    push(null, [1], `Traversal Postorder selesai! Urutan akhir: ${out.join('-')}.`, 'success');
  } else if (op === 'nbLeaf') {
    let total = 0;
    const go = (n: BNode) => {
      const pred = getPredicate(n);
      if (!n.left && !n.right) {
        total++;
        visited.push(n.id);
        out.push(`${n.label}(+1)`);
        push(n, [3], `Simpul ${n.label} memenuhi isOneElmt (daun) → Basis-1 mengembalikan 1! Total daun sejauh ini = ${total}.`, 'success');
      } else if (n.left && !n.right) {
        push(n, [5], `Simpul ${n.label} adalah ${pred} → hanya panggil nbLeaf1(kiri), JANGAN panggil kanan karena kanan = NIL!`, 'warning');
        go(n.left);
      } else if (!n.left && n.right) {
        push(n, [6], `Simpul ${n.label} adalah ${pred} → hanya panggil nbLeaf1(kanan).`, 'warning');
        go(n.right);
      } else {
        push(n, [7], `Simpul ${n.label} adalah ${pred} → jumlahkan nbLeaf1(kiri) + nbLeaf1(kanan).`);
        go(n.left!);
        go(n.right!);
      }
    };
    go(root);
    push(null, [1], `nbLeaf selesai! Total daun = ${total} (${out.join(', ')}).`, 'success');
  } else {
    // deleteTree
    const go = (n?: BNode) => {
      if (!n) return;
      if (n.left || n.right) {
        push(n, [4, 5], `Di simpul ${n.label}: JANGAN dealokasi dulu! Hapus subpohon kiri & kanan terlebih dulu (postorder).`);
      }
      go(n.left);
      go(n.right);
      deleted.push(n.id);
      out.push(`${deleted.length}:${n.label}`);
      push(
        n,
        [6, 7],
        `Dealokasi #${deleted.length}: anak-anak ${n.label} sudah aman terhapus → deallocTreeNode(${n.label}); p ← NIL.`,
        'success'
      );
    };
    go(root);
    push(null, [1], `Seluruh ${deleted.length} simpul didealokasi secara Postorder (${out.join(' → ')}) tanpa dangling pointer!`, 'success');
  }

  return steps;
}

function collectEdges(n?: BNode): { x1: number; y1: number; x2: number; y2: number; toId: string }[] {
  if (!n) return [];
  const res: { x1: number; y1: number; x2: number; y2: number; toId: string }[] = [];
  if (n.left) {
    res.push({ x1: n.x, y1: n.y, x2: n.left.x, y2: n.left.y, toId: n.left.id });
    res.push(...collectEdges(n.left));
  }
  if (n.right) {
    res.push({ x1: n.x, y1: n.y, x2: n.right.x, y2: n.right.y, toId: n.right.id });
    res.push(...collectEdges(n.right));
  }
  return res;
}

function collectNodes(n?: BNode): BNode[] {
  if (!n) return [];
  return [n, ...collectNodes(n.left), ...collectNodes(n.right)];
}

export const BinaryTreeSimulator: React.FC = () => {
  const [preset, setPreset] = useState<TreePreset>('balanced');
  const [op, setOp] = useState<TreeOp>('inOrder');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const root = useMemo(() => makePresetTree(preset), [preset]);
  const steps = useMemo(() => buildTreeSteps(root, op), [root, op]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  const nodes = useMemo(() => collectNodes(root), [root]);
  const edges = useMemo(() => collectEdges(root), [root]);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [preset, op]);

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
      {/* Op Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['preOrder', 'Preorder'],
            ['inOrder', 'Inorder'],
            ['postOrder', 'Postorder'],
            ['nbLeaf', 'nbLeaf (Basis-1)'],
            ['deleteTree', 'deleteTree (Postorder)']
          ] as [TreeOp, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setOp(k)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
              op === k
                ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Tree Shape Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-light bg-paper-subtle/60 px-3 py-2 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
          <GitBranch className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>Bentuk Pohon:</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'balanced' as const, label: 'Pohon Slide (A..G)', trap: false },
            { id: 'skewed-left' as const, label: 'Condong Kiri (Jebakan Basis-1)', trap: true },
            { id: 'single' as const, label: '1 Simpul (isOneElmt)', trap: false },
            { id: 'empty' as const, label: 'Kosong (NIL)', trap: true }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                preset === p.id
                  ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                  : p.trap
                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-border-light bg-surface text-ink-muted dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
              }`}
            >
              {p.trap && preset !== p.id && <AlertTriangle className="h-3 w-3" />}
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SVG Tree Canvas */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="rounded bg-paper-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-800 dark:bg-surface-dark-subtle dark:text-teal-300">
            Predikat: {current.predicateTag}
          </span>
          <span className="font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
            Output: {current.outputSeq.length > 0 ? current.outputSeq.join(' · ') : '—'}
          </span>
        </div>

        <svg viewBox="0 0 360 176" className="mx-auto h-44 w-full max-w-[380px]">
          {edges.map((e, i) => {
            const isDeleted = current.deletedIds.includes(e.toId);
            return (
              <line
                key={i}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                strokeWidth={2}
                className={
                  isDeleted
                    ? 'stroke-rose-300/40 dark:stroke-rose-800/40'
                    : 'stroke-zinc-300 dark:stroke-zinc-600'
                }
                strokeDasharray={isDeleted ? '4 4' : undefined}
              />
            );
          })}
          {nodes.map((n) => {
            const isActive = current.activeNodeId === n.id;
            const isVisited = current.visitedIds.includes(n.id);
            const isDeleted = current.deletedIds.includes(n.id);
            const delOrder = current.deletedIds.indexOf(n.id) + 1;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={18}
                  strokeWidth={isActive ? 3 : 2}
                  className={
                    isDeleted
                      ? 'fill-rose-50 stroke-rose-400 dark:fill-rose-950/40 dark:stroke-rose-600'
                      : isActive
                        ? 'fill-teal-600 stroke-teal-800 dark:fill-teal-400 dark:stroke-teal-200'
                        : isVisited
                          ? 'fill-emerald-100 stroke-emerald-600 dark:fill-emerald-950/60 dark:stroke-emerald-400'
                          : 'fill-paper-subtle stroke-zinc-400 dark:fill-surface-dark-subtle dark:stroke-zinc-500'
                  }
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className={`font-mono text-xs font-bold ${
                    isDeleted
                      ? 'fill-rose-400 line-through dark:fill-rose-500'
                      : isActive
                        ? 'fill-white dark:fill-zinc-950'
                        : 'fill-ink dark:fill-ink-dark'
                  }`}
                >
                  {n.label}
                </text>
                {isDeleted && (
                  <text
                    x={n.x + 22}
                    y={n.y - 10}
                    className="fill-rose-600 font-mono text-[10px] font-bold dark:fill-rose-400"
                  >
                    #{delOrder}
                  </text>
                )}
              </g>
            );
          })}
          {nodes.length === 0 && (
            <text
              x={180}
              y={92}
              textAnchor="middle"
              className="fill-zinc-400 font-mono text-xs dark:fill-zinc-500"
            >
              p = NIL (Pohon Biner Kosong)
            </text>
          )}
        </svg>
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

      <NotationCodeBlock title={`Notasi ${op}`} code={TREE_CODES[op]} activeLines={current.activeLines} compact />
    </div>
  );
};
