import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clapperboard, Clock, Network, Plus, RotateCcw } from 'lucide-react';
import { SimulatorControls } from '../common/SimulatorControls';

type SimTab = 'topo' | 'bioskop';
type DagPreset = 'slide-mini' | 'cycle';

interface TopoStep {
  predCount: Record<string, number>;
  removed: string[];
  output: string[];
  activeNode: string | null;
  decremented: string[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const DAG_DATA: Record<DagPreset, { nodes: string[]; edges: [string, string][] }> = {
  'slide-mini': {
    nodes: ['A', 'B', 'G', 'I', 'D', 'F', 'C', 'E', 'H'],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
      ['G', 'I'],
      ['G', 'E'],
      ['I', 'D'],
      ['D', 'F'],
      ['D', 'H'],
      ['F', 'C'],
      ['C', 'E'],
      ['E', 'H']
    ]
  },
  cycle: {
    nodes: ['A', 'B', 'C', 'D'],
    edges: [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'A'],
      ['C', 'D']
    ]
  }
};

function computeTopoSteps(preset: DagPreset): TopoStep[] {
  const { nodes, edges } = DAG_DATA[preset];
  const pred: Record<string, number> = {};
  const trail: Record<string, string[]> = {};
  for (const n of nodes) {
    pred[n] = 0;
    trail[n] = [];
  }
  for (const [u, v] of edges) {
    trail[u].push(v);
    pred[v] += 1;
  }

  const steps: TopoStep[] = [];
  const removed: string[] = [];
  const output: string[] = [];

  steps.push({
    predCount: { ...pred },
    removed: [],
    output: [],
    activeNode: null,
    decremented: [],
    narration: `Multi-List Leader-Trailer terbentuk dari ${edges.length} relasi parsial. Cari Leader dengan predCount = 0.`,
    tone: 'default'
  });

  while (removed.length < nodes.length) {
    const candidate = nodes.find((n) => !removed.includes(n) && pred[n] === 0);
    if (!candidate) {
      steps.push({
        predCount: { ...pred },
        removed: [...removed],
        output: [...output],
        activeNode: null,
        decremented: [],
        narration: `SIKLUS TERDETEKSI (LOOPING)! Masih tersisa ${nodes.length - removed.length} simpul, tetapi tidak ada satu pun yang predCount = 0. Bukan DAG!`,
        tone: 'danger'
      });
      return steps;
    }
    const succs = trail[candidate];
    removed.push(candidate);
    output.push(candidate);
    for (const s of succs) {
      pred[s] = Math.max(0, pred[s] - 1);
    }
    steps.push({
      predCount: { ...pred },
      removed: [...removed],
      output: [...output],
      activeNode: candidate,
      decremented: [...succs],
      narration: `Pilih Leader ${candidate} (predCount = 0) → masukkan ke hasil [${output.join('→')}], hapus ${candidate}, dan kurangi predCount suksesor: ${succs.length ? succs.join(', ') : '(tidak ada)'}.`,
      tone: removed.length === nodes.length ? 'success' : 'default'
    });
  }

  return steps;
}

interface Screening {
  film: string;
  studio: string;
  jam: string;
}

const INITIAL_STUDIOS = ['Studio 1', 'Studio 2'];
const INITIAL_SCREENINGS: Screening[] = [
  { film: 'Interstellar', studio: 'Studio 1', jam: '10:00' },
  { film: 'Interstellar', studio: 'Studio 2', jam: '14:00' },
  { film: 'Dune', studio: 'Studio 1', jam: '16:30' },
  { film: 'Oppenheimer', studio: 'Studio 2', jam: '19:00' }
];

export const MultiListTopoSimulator: React.FC = () => {
  const [tab, setTab] = useState<SimTab>('topo');
  const [dagPreset, setDagPreset] = useState<DagPreset>('slide-mini');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  // UAS #4 Bioskop state
  const [films] = useState<string[]>(['Interstellar', 'Dune', 'Oppenheimer', 'Spirited Away']);
  const [selectedFilm, setSelectedFilm] = useState<string>('Interstellar');
  const [studios, setStudios] = useState<string[]>(INITIAL_STUDIOS);
  const [screenings, setScreenings] = useState<Screening[]>(INITIAL_SCREENINGS);
  const [bioskopLog, setBioskopLog] = useState<string>(
    'Perhatikan: "Spirited Away" ada di LFilm tetapi 0 kali di LPenayangan! Coba tampilJamTayang, minPenayanganFilm, atau makeNewStudio.'
  );
  const [highlightFilm, setHighlightFilm] = useState<string | null>(null);

  const topoSteps = useMemo(() => computeTopoSteps(dagPreset), [dagPreset]);
  const safeIdx = Math.min(stepIdx, topoSteps.length - 1);
  const currentTopo = topoSteps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [dagPreset]);

  useEffect(() => {
    if (!isPlaying || tab !== 'topo') return;
    if (safeIdx >= topoSteps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, topoSteps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, topoSteps.length, tab, speedMs]);

  const countFilm = (name: string) => screenings.filter((s) => s.film === name).length;

  const handleTampilJam = () => {
    const jams = screenings.filter((s) => s.film === selectedFilm).map((s) => `${s.jam} (${s.studio})`);
    setHighlightFilm(selectedFilm);
    if (jams.length === 0) {
      setBioskopLog(
        `tampilJamTayang("${selectedFilm}"): tidak ada jadwal tayang ditemukan di LPenayangan (0 kali tayang).`
      );
    } else {
      setBioskopLog(
        `tampilJamTayang("${selectedFilm}"): menelusuri seluruh LPenayangan → output: ${jams.join(', ')}.`
      );
    }
  };

  const handleMinFilm = () => {
    let minF = films[0];
    let minC = countFilm(minF);
    for (const f of films.slice(1)) {
      const c = countFilm(f);
      if (c < minC) {
        minC = c;
        minF = f;
      }
    }
    setHighlightFilm(minF);
    setBioskopLog(
      `minPenayanganFilm(LPenayangan, LFilm) menelusuri LFilm → hasilnya "${minF}" (${minC} kali tayang). Kalau cuma menelusuri LPenayangan, film berfrekuensi 0 tidak akan ketemu!`
    );
  };

  const handleMakeNewStudio = () => {
    const newName = `Studio ${studios.length + 1}`;
    let minF = films[0];
    let minC = countFilm(minF);
    for (const f of films.slice(1)) {
      const c = countFilm(f);
      if (c < minC) {
        minC = c;
        minF = f;
      }
    }
    setStudios((prev) => [newName, ...prev]);
    setScreenings((prev) => [{ film: minF, studio: newName, jam: '08:00' }, ...prev]);
    setHighlightFilm(minF);
    setBioskopLog(
      `makeNewStudio: alokasi "${newName}" ke LStudio, panggil minPenayanganFilm → "${minF}", lalu sisipkan Penayangan <"${minF}", "${newName}", "08:00"> ke LPenayangan!`
    );
  };

  const handleResetBioskop = () => {
    setStudios(INITIAL_STUDIOS);
    setScreenings(INITIAL_SCREENINGS);
    setHighlightFilm(null);
    setBioskopLog('Data LStudio dan LPenayangan dikembalikan ke kondisi awal.');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setTab('topo')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            tab === 'topo'
              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
          }`}
        >
          <Network className="h-3.5 w-3.5" />
          <span>Topological Sort (DAG)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('bioskop')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
            tab === 'bioskop'
              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
              : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
          }`}
        >
          <Clapperboard className="h-3.5 w-3.5" />
          <span>Relasi M-N Bioskop (UAS #4)</span>
        </button>
      </div>

      {tab === 'topo' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setDagPreset('slide-mini')}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                dagPreset === 'slide-mini'
                  ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                  : 'border-border-light bg-surface text-ink-muted dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted'
              }`}
            >
              DAG Slide IF2110 (9 Simpul)
            </button>
            <button
              type="button"
              onClick={() => setDagPreset('cycle')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                dagPreset === 'cycle'
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70'
              }`}
            >
              <AlertTriangle className="h-3 w-3" />
              <span>Jebakan Siklus (A→B→C→A)</span>
            </button>
          </div>

          {/* Leader List State */}
          <div className="space-y-2.5 rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-dark-muted">
              Leader List (id | predCount)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DAG_DATA[dagPreset].nodes.map((n) => {
                const isRemoved = currentTopo.removed.includes(n);
                const isActive = currentTopo.activeNode === n;
                const isDec = currentTopo.decremented.includes(n);
                const pVal = currentTopo.predCount[n];
                return (
                  <div
                    key={n}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors duration-150 ${
                      isActive
                        ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                        : isRemoved
                          ? 'border-dashed border-zinc-300 bg-paper-subtle text-zinc-400 line-through dark:border-zinc-700 dark:bg-surface-dark-subtle'
                          : isDec
                            ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-200'
                            : pVal === 0
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
                              : 'border-border-light bg-paper-subtle/60 text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark'
                    }`}
                  >
                    <span className="font-bold">{n}</span>
                    <span className="rounded bg-black/10 px-1 text-[10px] tabular-nums dark:bg-white/10">
                      p={pVal}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-border-light pt-2.5 dark:border-border-dark">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
                Urutan Linier Hasil Topological Sort
              </div>
              <div className="font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
                {currentTopo.output.length > 0 ? currentTopo.output.join(' → ') : '(belum ada)'}
              </div>
            </div>
          </div>

          <SimulatorControls
            currentStep={safeIdx}
            totalSteps={topoSteps.length}
            isPlaying={isPlaying}
            onPrev={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            onNext={() => {
              setIsPlaying(false);
              setStepIdx((s) => Math.min(topoSteps.length - 1, s + 1));
            }}
            onTogglePlay={() => {
              if (safeIdx >= topoSteps.length - 1) setStepIdx(0);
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
            narration={currentTopo.narration}
            narrationTone={currentTopo.tone}
          />

          {/* Active Partial Order Arcs (Trailer list overview) */}
          <div className="rounded-xl border border-border-light bg-paper-subtle/50 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div className="mb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted dark:text-ink-dark-muted">
              Relasi Prasyarat Trailer (dicoret = sumber sudah diambil)
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {DAG_DATA[dagPreset].edges.map(([u, v], i) => {
                const done = currentTopo.removed.includes(u);
                const active = currentTopo.activeNode === u;
                return (
                  <span
                    key={i}
                    className={`rounded border px-1.5 py-0.5 ${
                      active
                        ? 'border-teal-500 bg-teal-50 font-bold text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                        : done
                          ? 'border-dashed border-zinc-300 text-zinc-400 line-through dark:border-zinc-700 dark:text-zinc-500'
                          : 'border-border-light bg-surface text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark'
                    }`}
                  >
                    {u}→{v}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2 rounded-xl border border-border-light bg-paper-subtle/60 p-2.5 dark:border-border-dark dark:bg-surface-dark-subtle/70">
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={selectedFilm}
                onChange={(e) => setSelectedFilm(e.target.value)}
                aria-label="Pilih film"
                className="rounded-lg border border-border-light bg-surface px-2 py-1.5 text-xs font-medium text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark"
              >
                {films.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleTampilJam}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-paper-subtle dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-subtle"
              >
                <Clock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>tampilJamTayang</span>
              </button>
              <button
                type="button"
                onClick={handleResetBioskop}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2 py-1.5 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Bioskop</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-border-light pt-2 dark:border-border-dark">
              <button
                type="button"
                onClick={handleMinFilm}
                className="cursor-pointer rounded-lg border border-teal-600/50 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-200 dark:hover:bg-teal-900/60"
              >
                Jalankan minPenayanganFilm
              </button>
              <button
                type="button"
                onClick={handleMakeNewStudio}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-teal-500 dark:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Jalankan makeNewStudio</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="mb-1.5 font-mono text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                LFilm (frekuensi di LPenayangan)
              </div>
              <div className="space-y-1">
                {films.map((f) => {
                  const c = countFilm(f);
                  const hl = highlightFilm === f;
                  return (
                    <div
                      key={f}
                      className={`flex items-center justify-between gap-2 rounded-md border px-2 py-1 text-xs ${
                        hl
                          ? 'border-teal-500 bg-teal-50 font-semibold text-teal-950 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-100'
                          : 'border-border-light bg-paper-subtle/50 text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark'
                      }`}
                    >
                      <span>{f}</span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          c === 0
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-black/5 text-ink-muted dark:bg-white/10 dark:text-ink-dark-muted'
                        }`}
                      >
                        {c}× tayang
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="mb-1.5 font-mono text-[11px] font-semibold text-indigo-700 dark:text-sky-300">
                LStudio ({studios.length}) &amp; LPenayangan ({screenings.length})
              </div>
              <div className="max-h-44 space-y-1.5 overflow-y-auto font-mono text-[11px]">
                {screenings.map((sc, i) => {
                  const hl = highlightFilm === sc.film;
                  return (
                    <div
                      key={i}
                      className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 rounded border px-2 py-1.5 ${
                        hl
                          ? 'border-teal-500 bg-teal-50 text-teal-950 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-100'
                          : 'border-border-light bg-paper-subtle/50 text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark'
                      }`}
                    >
                      <span className="leading-snug">
                        {sc.studio} · {sc.film}
                      </span>
                      <span className="shrink-0 font-bold text-teal-700 tabular-nums dark:text-teal-300">
                        {sc.jam}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border-light bg-paper-subtle/70 px-3 py-2 text-xs leading-relaxed text-ink dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark">
            {bioskopLog}
          </div>
        </div>
      )}
    </div>
  );
};
