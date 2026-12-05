import React, { useMemo, useState } from 'react';
import { Calculator, Database, Plus, Trash2 } from 'lucide-react';

type SubTab = 'allocation' | 'inode';
type AllocMethod = 'contiguous' | 'linked' | 'fat' | 'indexed';

interface SimDiskFile {
  name: string;
  blocks: number[];
  indexBlock?: number;
}

const TOTAL_BLOCKS = 32;

const INITIAL_FILES: Record<AllocMethod, SimDiskFile[]> = {
  contiguous: [
    { name: 'kernel', blocks: [0, 1, 2, 3] },
    { name: 'notes', blocks: [6, 7, 8] },
    { name: 'prog', blocks: [14, 15, 16, 17, 18] }
  ],
  linked: [
    { name: 'notes', blocks: [2, 9, 15, 22] },
    { name: 'log', blocks: [5, 12, 27] }
  ],
  fat: [
    { name: 'notes', blocks: [3, 8, 19, 25] },
    { name: 'app', blocks: [1, 6, 14] }
  ],
  indexed: [
    { name: 'notes', indexBlock: 4, blocks: [9, 13, 21, 28] },
    { name: 'db', indexBlock: 10, blocks: [15, 18, 24] }
  ]
};

export const OsFsImplementationSimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('allocation');
  const [method, setMethod] = useState<AllocMethod>('contiguous');
  const [filesByMethod, setFilesByMethod] = useState<Record<AllocMethod, SimDiskFile[]>>(INITIAL_FILES);
  const [newFileName, setNewFileName] = useState<string>('uas');
  const [newFileLen, setNewFileLen] = useState<number>(4);
  const [probeK, setProbeK] = useState<number>(2);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Klik tambah/hapus file untuk menguji fragmentasi & pembacaan bitmap blok disk.'
  );

  // Inode calculator state
  const [blockKb, setBlockKb] = useState<number>(8);
  const [ptrBytes, setPtrBytes] = useState<number>(4);
  const [directCount, setDirectCount] = useState<number>(12);

  const curFiles = filesByMethod[method];

  const bitmap = useMemo(() => {
    const bits = Array.from({ length: TOTAL_BLOCKS }, () => 0);
    const owner = Array.from({ length: TOTAL_BLOCKS }, () => '' as string);
    const isIdx = Array.from({ length: TOTAL_BLOCKS }, () => false);
    for (const f of curFiles) {
      if (f.indexBlock !== undefined) {
        bits[f.indexBlock] = 1;
        owner[f.indexBlock] = `${f.name}[IDX]`;
        isIdx[f.indexBlock] = true;
      }
      f.blocks.forEach((b, pos) => {
        bits[b] = 1;
        owner[b] = `${f.name}#${pos}`;
      });
    }
    return { bits, owner, isIdx };
  }, [curFiles]);

  const handleAllocate = () => {
    const cleanName = newFileName.trim() || `f${curFiles.length + 1}`;
    const freeIndices = bitmap.bits
      .map((b, i) => (b === 0 ? i : -1))
      .filter((i) => i !== -1);

    if (method === 'contiguous') {
      // Must find newFileLen consecutive 0s
      let runStart = -1;
      let runLen = 0;
      for (let i = 0; i < TOTAL_BLOCKS; i++) {
        if (bitmap.bits[i] === 0) {
          if (runStart === -1) runStart = i;
          runLen += 1;
          if (runLen === newFileLen) break;
        } else {
          runStart = -1;
          runLen = 0;
        }
      }
      if (runLen < newFileLen) {
        setStatusMsg(
          `GAGAL (External Fragmentation): Ada ${freeIndices.length} blok bebas, tapi tidak ada ${newFileLen} blok BERURUTAN untuk Contiguous Allocation.`
        );
        return;
      }
      const blocks = Array.from({ length: newFileLen }, (_, i) => runStart + i);
      setFilesByMethod((prev) => ({
        ...prev,
        contiguous: [...prev.contiguous, { name: cleanName, blocks }]
      }));
      setStatusMsg(`Alokasi Contiguous '${cleanName}' berhasil pada blok ${runStart}..${runStart + newFileLen - 1}.`);
      return;
    }

    const needed = method === 'indexed' ? newFileLen + 1 : newFileLen;
    if (freeIndices.length < needed) {
      setStatusMsg(`Blok bebas tidak cukup (butuh ${needed}, tersedia ${freeIndices.length}).`);
      return;
    }

    // Spread picked blocks slightly to illustrate non-contiguous scatter
    const picked = freeIndices.slice(0, needed);
    const created: SimDiskFile =
      method === 'indexed'
        ? { name: cleanName, indexBlock: picked[0], blocks: picked.slice(1) }
        : { name: cleanName, blocks: picked };

    setFilesByMethod((prev) => ({
      ...prev,
      [method]: [...prev[method], created]
    }));
    setStatusMsg(
      method === 'indexed'
        ? `Alokasi Indexed '${cleanName}': Index Block #${created.indexBlock} menunjuk blok [${created.blocks.join(', ')}].`
        : `Alokasi ${method.toUpperCase()} '${cleanName}' berhasil secara tersebar di blok [${created.blocks.join(' → ')}].`
    );
  };

  const handleDelete = (idx: number) => {
    setFilesByMethod((prev) => ({
      ...prev,
      [method]: prev[method].filter((_, i) => i !== idx)
    }));
  };

  const sampleFile = curFiles[0];
  const clampedK = sampleFile ? Math.min(probeK, Math.max(0, sampleFile.blocks.length - 1)) : 0;
  const randomAccessDiskReads =
    method === 'contiguous'
      ? 1
      : method === 'linked'
        ? clampedK + 1
        : method === 'fat'
          ? 1 // assuming FAT cached in RAM + 1 data block read
          : 2; // 1 index block read + 1 data block read

  // Inode calculation
  const inodeCalc = useMemo(() => {
    const blockBytes = blockKb * 1024;
    const n = Math.floor(blockBytes / ptrBytes);
    const direct = BigInt(directCount) * BigInt(blockBytes);
    const single = BigInt(n) * BigInt(blockBytes);
    const dbl = BigInt(n) * BigInt(n) * BigInt(blockBytes);
    const tpl = BigInt(n) * BigInt(n) * BigInt(n) * BigInt(blockBytes);
    const total = direct + single + dbl + tpl;
    const fmtBytes = (b: bigint) => {
      const tb = 1024n ** 4n;
      const gb = 1024n ** 3n;
      const mb = 1024n ** 2n;
      if (b >= tb) return `${(Number(b / (tb / 100n)) / 100).toFixed(2)} TB`;
      if (b >= gb) return `${(Number(b / (gb / 100n)) / 100).toFixed(2)} GB`;
      if (b >= mb) return `${(Number(b / (mb / 100n)) / 100).toFixed(2)} MB`;
      return `${Number(b / 1024n)} KB`;
    };
    return {
      n,
      directStr: fmtBytes(direct),
      singleStr: fmtBytes(single),
      doubleStr: fmtBytes(dbl),
      tripleStr: fmtBytes(tpl),
      totalStr: fmtBytes(total)
    };
  }, [blockKb, ptrBytes, directCount]);

  return (
    <div className="w-full min-w-0 space-y-4">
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
          <Database className="h-3.5 w-3.5" />
          <span>Alokasi Blok &amp; Bitmap (UAS 24/25)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('inode')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'inode'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          <span>Kalkulator UNIX Multi-Level Inode</span>
        </button>
      </div>

      {subTab === 'allocation' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['contiguous', 'Contiguous'],
                ['linked', 'Linked'],
                ['fat', 'FAT (Linked in Table)'],
                ['indexed', 'Indexed']
              ] as [AllocMethod, string][]
            ).map(([m, lbl]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  method === m
                    ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                    : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Allocate form */}
          <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border-light bg-paper-subtle/60 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div>
              <label className="mb-1 block font-mono text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                Nama File
              </label>
              <input
                type="text"
                maxLength={8}
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="w-24 rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                Jumlah Blok
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={newFileLen}
                onChange={(e) => setNewFileLen(Math.max(1, Math.min(8, Number(e.target.value))))}
                className="w-20 rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
            <button
              type="button"
              onClick={handleAllocate}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-bright dark:bg-brand-400 dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Alokasi File</span>
            </button>
          </div>

          <div className="rounded-lg border border-brand-200 bg-brand-50/60 px-3 py-2 text-xs text-brand-950 dark:border-brand-900 dark:bg-brand-950/35 dark:text-brand-200">
            {statusMsg}
          </div>

          {/* 32-Block Grid + Free-Space Bitmap */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="font-bold text-ink dark:text-ink-dark">Peta 32 Blok Disk (0 = Free, 1 = Terpakai)</span>
              <span className="text-ink-muted dark:text-ink-dark-muted">
                Terpakai: {bitmap.bits.filter((b) => b === 1).length}/32 blok
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {bitmap.bits.map((b, i) => (
                <div
                  key={i}
                  className={`rounded-lg border p-1.5 text-center font-mono text-[10px] tabular-nums ${
                    bitmap.isIdx[i]
                      ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200'
                      : b === 1
                        ? 'border-brand-500/60 bg-brand-100 text-brand-950 dark:border-brand-700 dark:bg-brand-950/60 dark:text-brand-200'
                        : 'border-border-light bg-paper-subtle/50 text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle'
                  }`}
                >
                  <div className="font-bold">B{i}</div>
                  <div className="truncate text-[9.5px]">{b === 1 ? bitmap.owner[i] : 'free (0)'}</div>
                </div>
              ))}
            </div>

            <div className="mt-2.5 overflow-x-auto rounded-lg bg-paper-subtle/60 px-2.5 py-1.5 font-mono text-[10.5px] text-ink-muted dark:bg-surface-dark-subtle dark:text-ink-dark-muted">
              Bitmap: <strong className="text-ink dark:text-ink-dark">{bitmap.bits.join('')}</strong>
            </div>
          </div>

          {/* Directory & Random-Access Probe */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="mb-2 text-xs font-semibold text-ink dark:text-ink-dark">Daftar File Aktif</div>
              <div className="space-y-1.5">
                {curFiles.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border-light bg-paper-subtle/40 px-2.5 py-1.5 font-mono text-[11px] dark:border-border-dark dark:bg-surface-dark-subtle"
                  >
                    <div className="min-w-0 truncate">
                      <strong>{f.name}</strong>:{' '}
                      {f.indexBlock !== undefined ? `idx=${f.indexBlock} → ` : ''}
                      [{f.blocks.join(method === 'contiguous' ? '..' : '→')}]
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(idx)}
                      aria-label={`Hapus ${f.name}`}
                      className="cursor-pointer text-rose-600 hover:text-rose-800 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border-light bg-surface p-3 text-xs dark:border-border-dark dark:bg-surface-dark">
              <div className="mb-1.5 font-semibold text-ink dark:text-ink-dark">
                Probe Random Access Blok ke-k
              </div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Indeks logis blok k = {clampedK} (pada file '{sampleFile?.name ?? '-'}')
              </label>
              <input
                type="range"
                min={0}
                max={Math.max(0, (sampleFile?.blocks.length ?? 1) - 1)}
                value={clampedK}
                onChange={(e) => setProbeK(Number(e.target.value))}
                className="w-full cursor-pointer accent-brand-600"
              />
              <div className="mt-2 font-mono text-[11px]">
                Jumlah Disk I/O Read dibutuhkan: <strong className="text-brand-700 dark:text-brand-300">{randomAccessDiskReads}× disk I/O</strong>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {method === 'contiguous' && 'Rumus langsung: start + k (1× baca disk).'}
                {method === 'linked' && `Harus menelusuri pointer dari blok 0..${clampedK} di disk (${clampedK + 1}× baca).`}
                {method === 'fat' && 'Rantai pointer ditelusuri di FAT (RAM), disk hanya dibaca 1× pada blok tujuan.'}
                {method === 'indexed' && '1× baca index block + 1× baca data block = konstan 2× baca.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'inode' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setBlockKb(8);
                setPtrBytes(4);
                setDirectCount(12);
              }}
              className="cursor-pointer rounded-lg border border-brand-500/60 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-900 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200"
            >
              Preset UAS 2013/2014 (8 KB, 4B ptr)
            </button>
            <button
              type="button"
              onClick={() => {
                setBlockKb(4);
                setPtrBytes(4);
                setDirectCount(12);
              }}
              className="cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold dark:border-border-dark dark:bg-surface-dark-subtle"
            >
              Preset Slide UNIX (4 KB, 4B ptr)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Ukuran Blok (KB)
              </label>
              <select
                value={blockKb}
                onChange={(e) => setBlockKb(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                <option value={1}>1 KB</option>
                <option value={2}>2 KB</option>
                <option value={4}>4 KB</option>
                <option value={8}>8 KB</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Ukuran Pointer Blok
              </label>
              <select
                value={ptrBytes}
                onChange={(e) => setPtrBytes(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                <option value={4}>4 Bytes (32-bit)</option>
                <option value={8}>8 Bytes (64-bit)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Direct Pointers
              </label>
              <input
                type="number"
                min={1}
                max={16}
                value={directCount}
                onChange={(e) => setDirectCount(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
          </div>

          <div className="rounded-xl border border-brand-300/80 bg-brand-50/50 p-4 font-mono text-xs tabular-nums dark:border-brand-800 dark:bg-brand-950/30">
            <div className="mb-2 text-[11px] font-bold uppercase text-brand-800 dark:text-brand-300">
              Pointer per Indirect Block N = ({blockKb * 1024} B) / {ptrBytes} B = {inodeCalc.n.toLocaleString('id-ID')} alamat
            </div>
            <div className="space-y-1 text-ink dark:text-ink-dark">
              <div>• {directCount} Direct = <strong>{inodeCalc.directStr}</strong></div>
              <div>• 1 Single Indirect ({inodeCalc.n} blok) = <strong>{inodeCalc.singleStr}</strong></div>
              <div>• 1 Double Indirect ({inodeCalc.n}² blok) = <strong>{inodeCalc.doubleStr}</strong></div>
              <div>• 1 Triple Indirect ({inodeCalc.n}³ blok) = <strong>{inodeCalc.tripleStr}</strong></div>
              <div className="mt-2 border-t border-brand-300/60 pt-2 text-sm font-bold text-brand-800 dark:border-brand-800 dark:text-brand-300">
                Ukuran Maksimum File ≈ {inodeCalc.totalStr}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
