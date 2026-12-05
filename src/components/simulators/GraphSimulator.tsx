import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, ArrowRightLeft, Search } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

interface GraphEdge {
  id: string;
  from: number;
  to: number;
}

type RepView = 'uas-2list' | 'matrix' | 'adjlist';

interface GraphTraceStep {
  nodes: number[];
  edges: GraphEdge[];
  activeNode?: number | null;
  activeEdgeId?: string | null;
  freedEdgeIds: string[];
  freedNode?: number | null;
  codeTitle: string;
  code: string;
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning';
}

const CODE_DEL_NODE = `procedure delNode(input/output G: Graph, input x: ElType)
ALGORITMA
  pNode ← searchNode(G, x)
  if (pNode ≠ NIL) then
    e ← G.firstEdge ; precE ← NIL
    while (e ≠ NIL) do
      nextE ← e↑.next
      if (e↑.nodeAsal = pNode) or (e↑.nodeTujuan = pNode) then
        { lepas & deallocEdge(e); precE tetap! }
      else precE ← e
      e ← nextE
    { hapus pNode dari G.firstNode & deallocNode(pNode) }`;

const CODE_SEARCH_EDGE = `function searchEdge(G: Graph, asal, tujuan: AdrNode) → AdrEdge
ALGORITMA
  e ← G.firstEdge ; found ← false
  while (e ≠ NIL) and (not found) do
    if (e↑.nodeAsal = asal) and (e↑.nodeTujuan = tujuan) then
      found ← true
    else
      e ← e↑.next
  → e`;

const INITIAL_NODES = [1, 2, 3, 4];
const INITIAL_EDGES: GraphEdge[] = [
  { id: 'e1', from: 1, to: 2 },
  { id: 'e2', from: 1, to: 3 },
  { id: 'e3', from: 2, to: 3 },
  { id: 'e4', from: 3, to: 4 }
];

function getNodeCoords(nodes: number[]): Record<number, { x: number; y: number }> {
  const coords: Record<number, { x: number; y: number }> = {};
  const cx = 165;
  const cy = 90;
  const rx = nodes.length <= 2 ? 70 : 108;
  const ry = nodes.length <= 2 ? 0 : 60;
  nodes.forEach((n, idx) => {
    const angle = -Math.PI * 0.75 + (2 * Math.PI * idx) / Math.max(1, nodes.length);
    coords[n] = {
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle))
    };
  });
  return coords;
}

export const GraphSimulator: React.FC = () => {
  const [directed, setDirected] = useState<boolean>(false);
  const [nodes, setNodes] = useState<number[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<GraphEdge[]>(INITIAL_EDGES);
  const [edgeCounter, setEdgeCounter] = useState<number>(5);
  const [repView, setRepView] = useState<RepView>('uas-2list');
  const [edgeFrom, setEdgeFrom] = useState<number>(1);
  const [edgeTo, setEdgeTo] = useState<number>(4);
  const [delTarget, setDelTarget] = useState<number>(3);

  const [traceSteps, setTraceSteps] = useState<GraphTraceStep[]>(() => [
    {
      nodes: INITIAL_NODES,
      edges: INITIAL_EDGES,
      freedEdgeIds: [],
      codeTitle: 'delNode (UAS #3c)',
      code: CODE_DEL_NODE,
      activeLines: [],
      narration:
        'Pilih v3 lalu klik "delNode" untuk menelusuri penghapusan semua edge incident (nodeAsal=3 atau nodeTujuan=3) sebelum mendealokasi simpul 3!',
      tone: 'default'
    }
  ]);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(750);

  // Keep dropdown selections valid whenever nodes change (prevents stale state!)
  useEffect(() => {
    if (nodes.length === 0) return;
    if (!nodes.includes(edgeFrom)) setEdgeFrom(nodes[0]);
    if (!nodes.includes(edgeTo)) setEdgeTo(nodes[nodes.length - 1]);
    if (!nodes.includes(delTarget)) setDelTarget(nodes[0]);
  }, [nodes, edgeFrom, edgeTo, delTarget]);

  const safeIdx = Math.min(stepIdx, Math.max(0, traceSteps.length - 1));
  const current = traceSteps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= traceSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, traceSteps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, traceSteps.length, speedMs]);

  const viewNodes = current.nodes;
  const viewEdges = current.edges;
  const nodeCoords = useMemo(() => getNodeCoords(viewNodes), [viewNodes]);

  const matrix = useMemo(() => {
    const m: Record<number, Record<number, number>> = {};
    for (const u of viewNodes) {
      m[u] = {};
      for (const v of viewNodes) m[u][v] = 0;
    }
    for (const e of viewEdges) {
      if (m[e.from] && m[e.from][e.to] !== undefined) m[e.from][e.to] += 1;
      if (!directed && e.from !== e.to && m[e.to] && m[e.to][e.from] !== undefined) {
        m[e.to][e.from] += 1;
      }
    }
    return m;
  }, [viewNodes, viewEdges, directed]);

  const adjList = useMemo(() => {
    const a: Record<number, number[]> = {};
    for (const u of viewNodes) a[u] = [];
    for (const e of viewEdges) {
      if (a[e.from]) a[e.from].push(e.to);
      if (!directed && e.from !== e.to && a[e.to]) a[e.to].push(e.from);
    }
    return a;
  }, [viewNodes, viewEdges, directed]);

  const startTrace = (steps: GraphTraceStep[], autoPlay = true) => {
    setTraceSteps(steps);
    setStepIdx(0);
    setIsPlaying(autoPlay && steps.length > 1);
  };

  const handleAddEdge = () => {
    if (!nodes.includes(edgeFrom) || !nodes.includes(edgeTo)) return;
    const nextEdge: GraphEdge = { id: `e${edgeCounter}`, from: edgeFrom, to: edgeTo };
    const nextEdges = [...edges, nextEdge];
    setEdgeCounter((c) => c + 1);
    setEdges(nextEdges);
    startTrace(
      [
        {
          nodes: [...nodes],
          edges: nextEdges,
          activeEdgeId: nextEdge.id,
          freedEdgeIds: [],
          codeTitle: 'searchEdge (UAS #3b)',
          code: CODE_SEARCH_EDGE,
          activeLines: [],
          narration:
            `addEdge(${edgeFrom}, ${edgeTo}): simpul edge ${nextEdge.id} disisipkan ke ListEdge` +
            (directed
              ? ` (berarah ${edgeFrom} → ${edgeTo}).`
              : ` (tak berarah, M[${edgeFrom},${edgeTo}] & M[${edgeTo},${edgeFrom}] bertambah).`),
          tone: 'success'
        }
      ],
      false
    );
  };

  const handleSearchEdge = () => {
    const steps: GraphTraceStep[] = [];
    let foundEdge: GraphEdge | null = null;
    if (edges.length === 0) {
      steps.push({
        nodes: [...nodes],
        edges: [...edges],
        freedEdgeIds: [],
        codeTitle: 'searchEdge (UAS #3b)',
        code: CODE_SEARCH_EDGE,
        activeLines: [3, 9],
        narration: `G.firstEdge = NIL → searchEdge(v${edgeFrom}, v${edgeTo}) langsung mengembalikan NIL.`,
        tone: 'warning'
      });
      return startTrace(steps, false);
    }

    for (const e of edges) {
      const match =
        (e.from === edgeFrom && e.to === edgeTo) || (!directed && e.from === edgeTo && e.to === edgeFrom);
      if (match) {
        foundEdge = e;
        steps.push({
          nodes: [...nodes],
          edges: [...edges],
          activeEdgeId: e.id,
          freedEdgeIds: [],
          codeTitle: 'searchEdge (UAS #3b)',
          code: CODE_SEARCH_EDGE,
          activeLines: [5, 6, 9],
          narration: `Cocok pada ${e.id} (@N${e.from}→@N${e.to})! found ← true, mengembalikan address ${e.id} (bukan boolean!).`,
          tone: 'success'
        });
        break;
      } else {
        steps.push({
          nodes: [...nodes],
          edges: [...edges],
          activeEdgeId: e.id,
          freedEdgeIds: [],
          codeTitle: 'searchEdge (UAS #3b)',
          code: CODE_SEARCH_EDGE,
          activeLines: [4, 8],
          narration: `Periksa ${e.id} (@N${e.from}→@N${e.to}) ≠ (v${edgeFrom}, v${edgeTo}) → geser e ← e↑.next.`,
          tone: 'default'
        });
      }
    }
    if (!foundEdge) {
      steps.push({
        nodes: [...nodes],
        edges: [...edges],
        activeEdgeId: null,
        freedEdgeIds: [],
        codeTitle: 'searchEdge (UAS #3b)',
        code: CODE_SEARCH_EDGE,
        activeLines: [9],
        narration: `Loop selesai (e = NIL). Busur (v${edgeFrom}, v${edgeTo}) tidak ditemukan → kembalikan NIL.`,
        tone: 'warning'
      });
    }
    startTrace(steps);
  };

  const handleDelNode = () => {
    if (!nodes.includes(delTarget)) {
      startTrace(
        [
          {
            nodes: [...nodes],
            edges: [...edges],
            freedEdgeIds: [],
            codeTitle: 'delNode (UAS #3c)',
            code: CODE_DEL_NODE,
            activeLines: [3],
            narration: `searchNode(G, ${delTarget}) = NIL — simpul tidak ditemukan.`,
            tone: 'warning'
          }
        ],
        false
      );
      return;
    }

    const steps: GraphTraceStep[] = [];
    let workingEdges = [...edges];
    const freedIds: string[] = [];

    steps.push({
      nodes: [...nodes],
      edges: [...workingEdges],
      activeNode: delTarget,
      freedEdgeIds: [],
      codeTitle: 'delNode (UAS #3c)',
      code: CODE_DEL_NODE,
      activeLines: [3, 4],
      narration: `pNode ← searchNode(G, ${delTarget}) ditemukan! Langkah 1: telusuri G.firstEdge untuk melepas semua edge incident.`,
      tone: 'default'
    });

    for (const e of edges) {
      const incident = e.from === delTarget || e.to === delTarget;
      if (incident) {
        workingEdges = workingEdges.filter((item) => item.id !== e.id);
        freedIds.push(e.id);
        steps.push({
          nodes: [...nodes],
          edges: [...workingEdges],
          activeNode: delTarget,
          activeEdgeId: e.id,
          freedEdgeIds: [...freedIds],
          codeTitle: 'delNode (UAS #3c)',
          code: CODE_DEL_NODE,
          activeLines: [8, 9],
          narration: `Edge ${e.id} (@N${e.from}→@N${e.to}) incident dengan v${delTarget}! Putus tautan & deallocEdge(${e.id}); precE TETAP di tempat.`,
          tone: 'default'
        });
      } else {
        steps.push({
          nodes: [...nodes],
          edges: [...workingEdges],
          activeNode: delTarget,
          activeEdgeId: e.id,
          freedEdgeIds: [...freedIds],
          codeTitle: 'delNode (UAS #3c)',
          code: CODE_DEL_NODE,
          activeLines: [10],
          narration: `Edge ${e.id} (@N${e.from}→@N${e.to}) tidak terkait v${delTarget} → pertahankan, geser precE ← e.`,
          tone: 'default'
        });
      }
    }

    const nextNodes = nodes.filter((n) => n !== delTarget);
    steps.push({
      nodes: nextNodes,
      edges: workingEdges,
      activeNode: null,
      freedEdgeIds: [...freedIds],
      freedNode: delTarget,
      codeTitle: 'delNode (UAS #3c)',
      code: CODE_DEL_NODE,
      activeLines: [12],
      narration: `Langkah 2: semua edge incident (${freedIds.join(', ') || '0 edge'}) sudah bersih → hapus & deallocNode(v${delTarget}) dari G.firstNode!`,
      tone: 'success'
    });

    setNodes(nextNodes);
    setEdges(workingEdges);
    startTrace(steps);
  };

  const handleAddNode = () => {
    if (nodes.length >= 8) return;
    let nextId = 1;
    while (nodes.includes(nextId)) nextId++;
    const nextNodes = [...nodes, nextId];
    setNodes(nextNodes);
    startTrace(
      [
        {
          nodes: nextNodes,
          edges: [...edges],
          activeNode: nextId,
          freedEdgeIds: [],
          codeTitle: 'delNode (UAS #3c)',
          code: CODE_DEL_NODE,
          activeLines: [],
          narration: `addNode(G, ${nextId}): simpul v${nextId} dialokasikan ke ListNode (belum punya edge, derajat = 0).`,
          tone: 'success'
        }
      ],
      false
    );
  };

  const handleResetGraph = () => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setEdgeCounter(5);
    setEdgeFrom(1);
    setEdgeTo(4);
    setDelTarget(3);
    startTrace(
      [
        {
          nodes: INITIAL_NODES,
          edges: INITIAL_EDGES,
          freedEdgeIds: [],
          codeTitle: 'delNode (UAS #3c)',
          code: CODE_DEL_NODE,
          activeLines: [],
          narration: 'Graf dikembalikan ke 4 simpul dan 4 busur awal.',
          tone: 'default'
        }
      ],
      false
    );
  };

  return (
    <div className="space-y-3">
      {/* Top Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-border-light bg-paper-subtle p-0.5 dark:border-border-dark dark:bg-surface-dark-subtle">
          {(
            [
              ['uas-2list', 'UAS #3: 2-List'],
              ['matrix', 'Adj. Matrix'],
              ['adjlist', 'Adj. List']
            ] as [RepView, string][]
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setRepView(k)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                repView === k
                  ? 'bg-surface text-teal-800 shadow-xs dark:bg-surface-dark dark:text-teal-300'
                  : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setDirected((d) => !d)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-light bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
        >
          <ArrowRightLeft className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>{directed ? 'Berarah (Directed)' : 'Tak Berarah (Undirected)'}</span>
        </button>
      </div>

      {/* Action Controls */}
      <div className="space-y-2 rounded-xl border border-border-light bg-paper-subtle/60 p-2.5 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={nodes.includes(edgeFrom) ? edgeFrom : (nodes[0] ?? '')}
            disabled={nodes.length === 0}
            onChange={(e) => setEdgeFrom(Number(e.target.value))}
            aria-label="Simpul asal"
            className="rounded-md border border-border-light bg-surface px-1.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                v{n}
              </option>
            ))}
          </select>
          <span className="font-mono text-xs text-ink-muted">{directed ? '→' : '—'}</span>
          <select
            value={nodes.includes(edgeTo) ? edgeTo : (nodes[0] ?? '')}
            disabled={nodes.length === 0}
            onChange={(e) => setEdgeTo(Number(e.target.value))}
            aria-label="Simpul tujuan"
            className="rounded-md border border-border-light bg-surface px-1.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                v{n}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={nodes.length === 0}
            onClick={handleAddEdge}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs font-semibold text-white hover:bg-accent-bright disabled:opacity-40 dark:bg-teal-500 dark:text-zinc-950"
          >
            <Plus className="h-3 w-3" />
            <span>addEdge</span>
          </button>
          <button
            type="button"
            disabled={nodes.length === 0}
            onClick={handleSearchEdge}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-light bg-surface px-2 py-1 text-xs font-medium text-ink hover:bg-paper-subtle disabled:opacity-40 dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
          >
            <Search className="h-3 w-3 text-teal-600 dark:text-teal-400" />
            <span>searchEdge</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-border-light pt-2 dark:border-border-dark">
          <select
            value={nodes.includes(delTarget) ? delTarget : (nodes[0] ?? '')}
            disabled={nodes.length === 0}
            onChange={(e) => setDelTarget(Number(e.target.value))}
            aria-label="Simpul yang dihapus"
            className="rounded-md border border-border-light bg-surface px-1.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                v{n}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={nodes.length === 0}
            onClick={handleDelNode}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-40 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
          >
            <Trash2 className="h-3 w-3" />
            <span>delNode</span>
          </button>

          {nodes.length < 8 && (
            <button
              type="button"
              onClick={handleAddNode}
              className="cursor-pointer rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
            >
              + Simpul
            </button>
          )}
          <button
            type="button"
            onClick={handleResetGraph}
            className="ml-auto cursor-pointer rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
          >
            Reset Graf
          </button>
        </div>
      </div>

      {/* SVG Graph */}
      <div className="rounded-xl border border-border-light bg-surface p-2.5 dark:border-border-dark dark:bg-surface-dark">
        <svg viewBox="0 0 330 180" className="mx-auto h-40 w-full max-w-[340px]">
          <defs>
            <marker id="arrow-g" markerWidth="8" markerHeight="8" refX="21" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" className="fill-teal-600 dark:fill-teal-400" />
            </marker>
          </defs>
          {viewEdges.map((e) => {
            const p1 = nodeCoords[e.from];
            const p2 = nodeCoords[e.to];
            if (!p1 || !p2) return null;
            const isActiveEdge = current.activeEdgeId === e.id;
            if (e.from === e.to) {
              return (
                <circle
                  key={e.id}
                  cx={p1.x + 18}
                  cy={p1.y - 16}
                  r={12}
                  fill="none"
                  strokeWidth={isActiveEdge ? 3 : 2}
                  className={isActiveEdge ? 'stroke-amber-500' : 'stroke-teal-600 dark:stroke-teal-400'}
                />
              );
            }
            return (
              <g key={e.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  strokeWidth={isActiveEdge ? 3 : 2}
                  markerEnd={directed ? 'url(#arrow-g)' : undefined}
                  className={isActiveEdge ? 'stroke-amber-500' : 'stroke-teal-600/80 dark:stroke-teal-400/80'}
                />
                <text
                  x={(p1.x + p2.x) / 2}
                  y={(p1.y + p2.y) / 2 - 5}
                  textAnchor="middle"
                  className={`font-mono text-[9.5px] font-semibold ${
                    isActiveEdge ? 'fill-amber-600 dark:fill-amber-300' : 'fill-zinc-500 dark:fill-zinc-400'
                  }`}
                >
                  {e.id}
                </text>
              </g>
            );
          })}
          {viewNodes.map((n) => {
            const c = nodeCoords[n] ?? { x: 165, y: 90 };
            const isActiveNode = current.activeNode === n;
            return (
              <g key={n}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={17}
                  strokeWidth={isActiveNode ? 3 : 2}
                  className={
                    isActiveNode
                      ? 'fill-rose-600 stroke-rose-900 dark:fill-rose-500 dark:stroke-rose-200'
                      : 'fill-paper-subtle stroke-teal-700 dark:fill-surface-dark-subtle dark:stroke-teal-400'
                  }
                />
                <text
                  x={c.x}
                  y={c.y + 4}
                  textAnchor="middle"
                  className={`font-mono text-xs font-bold ${
                    isActiveNode ? 'fill-white' : 'fill-ink dark:fill-ink-dark'
                  }`}
                >
                  {n}
                </text>
              </g>
            );
          })}
          {viewNodes.length === 0 && (
            <text x={165} y={92} textAnchor="middle" className="fill-zinc-400 font-mono text-xs">
              Graf Kosong (firstNode = NIL, firstEdge = NIL)
            </text>
          )}
        </svg>
      </div>

      {/* Synchronized Representation View */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        {repView === 'matrix' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">Adjacency Matrix M[i, j]</span>
              <span className="font-mono text-[11px] text-ink-muted tabular-nums dark:text-ink-dark-muted">
                Ruang: {viewNodes.length}×{viewNodes.length} = {viewNodes.length * viewNodes.length} sel ·{' '}
                {directed ? 'Tak Simetris' : 'Simetris'}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-xs tabular-nums">
                <thead>
                  <tr>
                    <th className="p-1 text-ink-muted">i\j</th>
                    {viewNodes.map((v) => (
                      <th key={v} className="border-b border-border-light p-1 text-teal-700 dark:border-border-dark dark:text-teal-300">
                        {v}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {viewNodes.map((u) => (
                    <tr key={u}>
                      <td className="border-r border-border-light p-1 font-bold text-teal-700 dark:border-border-dark dark:text-teal-300">
                        {u}
                      </td>
                      {viewNodes.map((v) => {
                        const val = matrix[u]?.[v] ?? 0;
                        return (
                          <td
                            key={v}
                            className={`p-1 ${
                              val > 0
                                ? 'bg-teal-50 font-bold text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                                : 'text-zinc-400 dark:text-zinc-600'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {repView === 'adjlist' && (
          <div className="space-y-1.5 font-mono text-xs">
            <div className="font-sans text-xs font-semibold text-ink dark:text-ink-dark">
              Adjacency List (adj[i] → tetangga)
            </div>
            {viewNodes.length === 0 ? (
              <div className="text-ink-muted">Kosong</div>
            ) : (
              viewNodes.map((u) => (
                <div key={u} className="flex items-center gap-2">
                  <span className="w-12 rounded bg-teal-50 px-1.5 py-0.5 text-center font-bold text-teal-800 dark:bg-teal-950/50 dark:text-teal-300">
                    adj[{u}]
                  </span>
                  <span className="text-ink-muted">→</span>
                  <span className="text-ink dark:text-ink-dark">
                    {adjList[u]?.length ? `${adjList[u].join(' → ')} → NIL` : 'NIL'}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {repView === 'uas-2list' && (
          <div className="space-y-2 font-mono text-[11.5px]">
            <div>
              <div className="mb-1 font-sans text-xs font-semibold text-teal-800 dark:text-teal-300">
                ListNode (firstNode): {viewNodes.length} simpul
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {viewNodes.length === 0 ? (
                  <span className="text-ink-muted">NIL</span>
                ) : (
                  viewNodes.map((n, i) => (
                    <React.Fragment key={n}>
                      <span
                        className={`rounded border px-2 py-0.5 font-semibold ${
                          current.activeNode === n
                            ? 'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-200'
                            : 'border-teal-300 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200'
                        }`}
                      >
                        @N{n} (info:{n})
                      </span>
                      {i < viewNodes.length - 1 && <span className="text-ink-muted">→</span>}
                    </React.Fragment>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-border-light pt-2 dark:border-border-dark">
              <div className="mb-1 font-sans text-xs font-semibold text-amber-800 dark:text-amber-300">
                ListEdge (firstEdge): {viewEdges.length} busur &lt;info, nodeAsal, nodeTujuan&gt;
              </div>
              <div className="flex flex-wrap gap-1.5">
                {viewEdges.length === 0 ? (
                  <span className="text-ink-muted">NIL (semua busur terhapus)</span>
                ) : (
                  viewEdges.map((e) => (
                    <span
                      key={e.id}
                      className={`rounded border px-2 py-0.5 ${
                        current.activeEdgeId === e.id
                          ? 'border-amber-500 bg-amber-50 font-bold text-amber-900 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                          : 'border-border-light bg-paper-subtle text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark'
                      }`}
                    >
                      {e.id}: @N{e.from}→@N{e.to}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <SimulatorControls
        currentStep={safeIdx}
        totalSteps={traceSteps.length}
        isPlaying={isPlaying}
        onPrev={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.max(0, s - 1));
        }}
        onNext={() => {
          setIsPlaying(false);
          setStepIdx((s) => Math.min(traceSteps.length - 1, s + 1));
        }}
        onTogglePlay={() => {
          if (safeIdx >= traceSteps.length - 1) setStepIdx(0);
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

      <NotationCodeBlock title={current.codeTitle} code={current.code} activeLines={current.activeLines} compact />
    </div>
  );
};
