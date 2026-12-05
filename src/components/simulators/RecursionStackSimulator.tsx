import React, { useEffect, useMemo, useState } from 'react';
import { Layers, AlertTriangle } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';
import { SimulatorControls } from '../common/SimulatorControls';

type RecursionVariant = 'function' | 'proc-temp' | 'proc-acc';

interface StackFrame {
  id: number;
  label: string;
  n: number;
  localVar?: string;
  waitingExpr?: string;
  returned?: number;
  status: 'active' | 'waiting' | 'returning';
}

interface RecursionStep {
  frames: StackFrame[];
  sharedAccm?: number;
  finalResult?: number;
  activeLines: number[];
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

const CODE_BY_VARIANT: Record<RecursionVariant, string> = {
  function: `function factorial(n: integer) → integer
ALGORITMA
  if (n = 0) then          { basis }
    → 1
  else                     { rekurens }
    → n * factorial(n - 1)`,
  'proc-temp': `procedure factorialP1(input n: integer, output result: integer)
KAMUS LOKAL
  temp: integer
ALGORITMA
  if (n = 0) then
    result ← 1
  else
    factorialP1(n - 1, temp)
    result ← n * temp`,
  'proc-acc': `procedure factorialIterP2(input n: integer,
    input/output accm: integer, output result: integer)
ALGORITMA
  if (n = 0) then
    result ← accm
  else
    accm ← accm * n
    factorialIterP2(n - 1, accm, result)`
};

function buildSteps(variant: RecursionVariant, nInput: number, initAccm: number): RecursionStep[] {
  const steps: RecursionStep[] = [];

  if (variant === 'function') {
    const stack: StackFrame[] = [];
    for (let k = nInput; k >= 0; k--) {
      stack.forEach((f) => {
        f.status = 'waiting';
      });
      stack.push({
        id: nInput - k,
        label: `factorial(${k})`,
        n: k,
        waitingExpr: k === 0 ? undefined : `${k} × □`,
        status: 'active'
      });
      if (k > 0) {
        steps.push({
          frames: stack.map((f) => ({ ...f })),
          activeLines: [3, 5, 6],
          narration: `Frame factorial(${k}) masuk tumpukan (total ${stack.length} frame). Karena n = ${k} ≠ 0, belum ada perkalian — menunggu hasil factorial(${k - 1}).`,
          tone: 'default'
        });
      } else {
        steps.push({
          frames: stack.map((f) => ({ ...f, returned: 1, status: 'returning' })),
          activeLines: [3, 4],
          narration: `Menyentuh Basis (n = 0)! factorial(0) langsung mengembalikan 1. Fase menumpuk selesai (puncak = ${stack.length} frame).`,
          tone: 'success'
        });
      }
    }
    let acc = 1;
    for (let k = 1; k <= nInput; k++) {
      stack.pop();
      const prev = acc;
      acc = k * prev;
      const top = stack[stack.length - 1];
      top.status = 'returning';
      top.waitingExpr = `${k} × ${prev} = ${acc}`;
      top.returned = acc;
      steps.push({
        frames: stack.map((f) => ({ ...f })),
        finalResult: k === nInput ? acc : undefined,
        activeLines: [6],
        narration: `Fase menyusut: frame factorial(${k}) menerima ${prev}, menghitung ${k} × ${prev} = ${acc}, lalu mengembalikan ${acc}.`,
        tone: k === nInput ? 'success' : 'default'
      });
    }
    if (nInput === 0) {
      steps[steps.length - 1].finalResult = 1;
    }
  } else if (variant === 'proc-temp') {
    const stack: StackFrame[] = [];
    for (let k = nInput; k >= 0; k--) {
      stack.forEach((f) => {
        f.status = 'waiting';
      });
      stack.push({
        id: nInput - k,
        label: `factorialP1(${k}, res)`,
        n: k,
        localVar: 'temp = ?',
        status: 'active'
      });
      if (k > 0) {
        steps.push({
          frames: stack.map((f) => ({ ...f })),
          activeLines: [5, 7, 8],
          narration: `Frame baru dialokasi dengan variabel lokal temp sendiri. Memanggil factorialP1(${k - 1}, temp) agar temp diisi oleh frame berikutnya.`,
          tone: 'default'
        });
      } else {
        stack[stack.length - 1].localVar = 'result ← 1';
        stack[stack.length - 1].status = 'returning';
        steps.push({
          frames: stack.map((f) => ({ ...f })),
          activeLines: [5, 6],
          narration: `Basis n = 0 tercapai! Mengisi parameter output result ← 1. Total ada ${stack.length} variabel temp terpisah di memori.`,
          tone: 'success'
        });
      }
    }
    let acc = 1;
    for (let k = 1; k <= nInput; k++) {
      stack.pop();
      const prev = acc;
      acc = k * prev;
      const top = stack[stack.length - 1];
      top.status = 'returning';
      top.localVar = `temp = ${prev} → result ← ${k} * ${prev} = ${acc}`;
      steps.push({
        frames: stack.map((f) => ({ ...f })),
        finalResult: k === nInput ? acc : undefined,
        activeLines: [9],
        narration: `Frame factorialP1(${k}) bangun dengan temp = ${prev}, lalu menugaskan result ← ${k} * ${prev} = ${acc}.`,
        tone: k === nInput ? 'success' : 'default'
      });
    }
    if (nInput === 0) {
      steps[steps.length - 1].finalResult = 1;
    }
  } else {
    const stack: StackFrame[] = [];
    let accm = initAccm;
    const isWrongInit = initAccm === 0;
    for (let k = nInput; k >= 0; k--) {
      stack.forEach((f) => {
        f.status = 'waiting';
      });
      if (k > 0) {
        const before = accm;
        accm = accm * k;
        stack.push({
          id: nInput - k,
          label: `factorialIterP2(${k}, accm, res)`,
          n: k,
          localVar: `accm: ${before} × ${k} = ${accm}`,
          status: 'active'
        });
        steps.push({
          frames: stack.map((f) => ({ ...f })),
          sharedAccm: accm,
          activeLines: [7, 8],
          narration: isWrongInit
            ? `JEBAKAN INISIALISASI! Karena accm diawali 0, perkalian 0 × ${k} tetap 0 di variabel bersama accm!`
            : `Perkalian dilakukan SEBELUM call rekursif: variabel bersama accm diperbarui menjadi ${before} × ${k} = ${accm}.`,
          tone: isWrongInit ? 'danger' : 'default'
        });
      } else {
        stack.push({
          id: nInput - k,
          label: `factorialIterP2(0, accm, res)`,
          n: 0,
          localVar: `result ← accm (${accm})`,
          status: 'returning'
        });
        steps.push({
          frames: stack.map((f) => ({ ...f })),
          sharedAccm: accm,
          finalResult: accm,
          activeLines: [4, 5],
          narration: isWrongInit
            ? `Basis n = 0 menyalin result ← accm = 0 (SALAH! Seharusnya ${nInput === 0 ? 1 : 'n!'} — fatal akibat lupa inisialisasi accm ← 1).`
            : `Basis n = 0 langsung menyalin result ← accm = ${accm}! Tidak ada perkalian lagi saat stack menyusut.`,
          tone: isWrongInit ? 'danger' : 'success'
        });
      }
    }
  }

  return steps;
}

export const RecursionStackSimulator: React.FC = () => {
  const [variant, setVariant] = useState<RecursionVariant>('function');
  const [nVal, setNVal] = useState<number>(4);
  const [initAccm, setInitAccm] = useState<number>(1);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const steps = useMemo(() => buildSteps(variant, nVal, initAccm), [variant, nVal, initAccm]);
  const safeIdx = Math.min(stepIdx, steps.length - 1);
  const current = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [variant, nVal, initAccm]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((s) => Math.min(s + 1, steps.length - 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const applyPreset = (preset: 'normal' | 'basis0' | 'wrong-accm') => {
    if (preset === 'normal') {
      setVariant('proc-temp');
      setNVal(4);
      setInitAccm(1);
    } else if (preset === 'basis0') {
      setVariant('function');
      setNVal(0);
      setInitAccm(1);
    } else {
      setVariant('proc-acc');
      setNVal(4);
      setInitAccm(0);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Variant Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['function', '1. Fungsi'],
            ['proc-temp', '2. Prosedur (temp)'],
            ['proc-acc', '3. Akumulator (I/O)']
          ] as [RecursionVariant, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setVariant(key);
              if (key !== 'proc-acc') setInitAccm(1);
            }}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
              variant === key
                ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Controls & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-light bg-paper-subtle/60 px-3 py-2 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-ink dark:text-ink-dark">
            <span>Nilai n:</span>
            <input
              type="range"
              min={0}
              max={6}
              value={nVal}
              onChange={(e) => setNVal(Number(e.target.value))}
              className="w-20 accent-teal-600"
            />
            <span className="w-5 font-mono font-bold text-teal-700 tabular-nums dark:text-teal-300">{nVal}</span>
          </label>
          {variant === 'proc-acc' && (
            <label className="flex items-center gap-1.5 text-xs font-medium text-ink dark:text-ink-dark">
              <span>accm awal:</span>
              <select
                value={initAccm}
                onChange={(e) => setInitAccm(Number(e.target.value))}
                className="rounded border border-border-light bg-surface px-1.5 py-0.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                <option value={1}>1 (Benar)</option>
                <option value={0}>0 (Jebakan!)</option>
              </select>
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => applyPreset('normal')}
            className="cursor-pointer rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted"
          >
            Normal (n=4)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('basis0')}
            className="cursor-pointer rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted"
          >
            Basis-0 (n=0)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('wrong-accm')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
          >
            <AlertTriangle className="h-3 w-3" />
            <span>Jebakan accm=0</span>
          </button>
        </div>
      </div>

      {/* Live Call Stack Canvas */}
      <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink dark:text-ink-dark">
            <Layers className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>Tumpukan Frame Memori (Call Stack)</span>
          </span>
          <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
            <span className="rounded bg-paper-subtle px-2 py-0.5 text-ink-muted dark:bg-surface-dark-subtle dark:text-ink-dark-muted">
              Frame: {current.frames.length}
            </span>
            {current.sharedAccm !== undefined && (
              <span className="rounded bg-teal-50 px-2 py-0.5 font-semibold text-teal-800 dark:bg-teal-950/50 dark:text-teal-300">
                accm = {current.sharedAccm}
              </span>
            )}
            {current.finalResult !== undefined && (
              <span
                className={`rounded px-2 py-0.5 font-bold ${
                  current.tone === 'danger'
                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                }`}
              >
                Hasil = {current.finalResult}
              </span>
            )}
          </div>
        </div>

        <div className="flex min-h-[168px] flex-col-reverse justify-start gap-1.5">
          {current.frames.map((frame, i) => {
            const isTop = i === current.frames.length - 1;
            return (
              <div
                key={frame.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors duration-150 ${
                  frame.status === 'returning'
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : isTop
                      ? 'border-teal-500 bg-teal-50/90 text-teal-950 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-100'
                      : 'border-border-light bg-paper-subtle/60 text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle dark:text-ink-dark-muted'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="rounded bg-black/5 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-white/10">
                    #{i + 1}
                  </span>
                  <span className="font-semibold">{frame.label}</span>
                </div>
                <div className="text-right text-[11px] tabular-nums">
                  {frame.localVar ?? frame.waitingExpr ?? (frame.returned !== undefined ? `→ ${frame.returned}` : '')}
                </div>
              </div>
            );
          })}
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

      <NotationCodeBlock
        title="Notasi Algoritma Aktif"
        code={CODE_BY_VARIANT[variant]}
        activeLines={current.activeLines}
        compact
      />
    </div>
  );
};
