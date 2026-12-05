import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Cpu, HardDrive, ArrowRightLeft } from 'lucide-react';
import { SimulatorControls } from '../../common/SimulatorControls';

type IoMode = 'polling' | 'interrupt' | 'dma';

interface IoStep {
  title: string;
  cpuState: string;
  deviceState: string;
  dmaState: string;
  busOwner: string;
  narration: string;
  tone: 'default' | 'success' | 'warning' | 'danger';
}

function buildIoSteps(mode: IoMode, blocks: number): IoStep[] {
  if (mode === 'polling') {
    return [
      {
        title: '1. Host Memeriksa Status Register',
        cpuState: 'Busy-wait: loop baca status.busy',
        deviceState: 'Busy = 1 (belum siap) atau Idle = 0',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU',
        narration: 'CPU berulang kali membaca busy bit di status register hingga bernilai 0 (~3 siklus per iterasi).',
        tone: 'warning'
      },
      {
        title: '2. Host Mengisi Data-out & Command',
        cpuState: 'Set read/write bit + isi data-out (1 byte/kata)',
        deviceState: 'Menerima parameter operasi dari host',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU',
        narration: 'Host menulis bit read/write, menyalin byte data (jika write), lalu menyalakan bit command-ready.',
        tone: 'default'
      },
      {
        title: '3. Controller Eksekusi & Clear Bit',
        cpuState: 'Masih polling status.busy == 1!',
        deviceState: 'Busy = 1 → transfer byte → clear busy & command-ready',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU + Device Controller',
        narration: `Selama transfer ${blocks} blok (${blocks * 512} B), CPU tersita terus untuk busy-wait. Cocok hanya bila perangkat sangat cepat.`,
        tone: 'danger'
      }
    ];
  }

  if (mode === 'interrupt') {
    return [
      {
        title: '1. Driver Memulai I/O',
        cpuState: 'Device driver mengirim perintah baca/tulis ke controller',
        deviceState: 'Controller memulai operasi I/O ke perangkat',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU → Controller',
        narration: '[Flowchart UAS 2024/2025] CPU menulis perintah ke register controller, lalu langsung melanjutkan proses lain.',
        tone: 'default'
      },
      {
        title: '2. CPU Bebas Jalankan Proses Lain',
        cpuState: 'Menjalankan User Process lain (Context normal)',
        deviceState: 'Menyiapkan data dari disk/keyboard secara paralel',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU (eksekusi normal)',
        narration: 'CPU tidak membuang siklus untuk busy-wait; sementara perangkat bekerja, CPU mengeksekusi tugas lain.',
        tone: 'success'
      },
      {
        title: '3. Sinyal IRQ & Cek CPU',
        cpuState: 'Selesai 1 instruksi → cek Interrupt-Request line = AKTIF',
        deviceState: 'Transfer selesai → aktifkan garis IRQ ke CPU',
        dmaState: 'Tidak dipakai',
        busOwner: 'Interrupt Controller',
        narration: 'Setelah tiap instruksi, CPU mengecek interrupt-request line. Perangkat memberi sinyal bahwa I/O rampung.',
        tone: 'warning'
      },
      {
        title: '4. Simpan Context & Jump via Interrupt Vector',
        cpuState: 'Save registers/PC → cari Interrupt Vector → jalankan ISR',
        deviceState: 'Menunggu acknowledgement dari CPU',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU (Kernel Mode)',
        narration: 'CPU menyimpan state proses, melompat ke Interrupt Service Routine (ISR) via tabel Interrupt Vector, lalu memproses data.',
        tone: 'default'
      },
      {
        title: '5. Return from Interrupt (IRET)',
        cpuState: 'Pulihkan context & lanjutkan proses yang tertunda',
        deviceState: 'Siap menerima request berikutnya',
        dmaState: 'Tidak dipakai',
        busOwner: 'CPU',
        narration: `Handler mengirim ACK dan memulihkan context CPU. Namun untuk ${blocks} transfer kecil, context switch terjadi ${blocks} kali.`,
        tone: 'success'
      }
    ];
  }

  // 6-step DMA process from IOSystems.pdf slide 15!
  return [
    {
      title: 'Step 1: OS Inisialisasi DMA Command Block',
      cpuState: 'Driver tulis buffer DMA ke memory + isi alamat/count di DMA',
      deviceState: 'Menunggu perintah dari DMA/Driver',
      dmaState: 'Siap: Src, Dest, Mode, Byte Count terisi',
      busOwner: 'CPU',
      narration: 'CPU menuliskan DMA command block (alamat sumber/tujuan & jumlah byte = ' + blocks * 512 + ' B) ke DMA controller lalu bebas bekerja.',
      tone: 'default'
    },
    {
      title: 'Step 2: CPU Lanjut Eksekusi & DMA Mulai Transfer',
      cpuState: 'CPU bebas menjalankan proses lain!',
      deviceState: 'Menyiapkan sektor disk untuk dikirim',
      dmaState: 'Kirim request transfer ke disk controller',
      busOwner: 'DMA ↔ Device',
      narration: 'CPU melanjutkan tugas komputasi. DMA mengambil kendali transfer seluruh blok sekaligus tanpa menyela CPU per byte.',
      tone: 'success'
    },
    {
      title: 'Step 3–4: Cycle Stealing Transfer ke RAM',
      cpuState: 'Berhenti sesaat jika butuh bus memori (Cycle Stealing)',
      deviceState: 'Kirim data langsung melalui bus ke Memory Controller',
      dmaState: 'Bus Master aktif: menulis langsung ke Main Memory',
      busOwner: 'DMA Controller (Bus Master)',
      narration: 'Disk controller mengirim byte langsung ke RAM via bus dengan kendali DMA (cycle stealing), tanpa lewat register CPU.',
      tone: 'warning'
    },
    {
      title: 'Step 5: Transfer Seluruh Blok Selesai',
      cpuState: 'Tetap menjalankan proses lain sampai siklus ini',
      deviceState: 'Transfer ' + blocks + ' blok rampung',
      dmaState: 'Count = 0 → kirim 1× sinyal Interrupt ke CPU',
      busOwner: 'DMA → Interrupt Line',
      narration: 'Setelah seluruh byte Count = 0 dipindahkan ke RAM, DMA membangkitkan HANYA 1 kali interrupt selesai ke CPU.',
      tone: 'success'
    },
    {
      title: 'Step 6: CPU Terima 1 Interrupt Tunggal',
      cpuState: 'ISR verifikasi status selesai & bangunkan proses peminta',
      deviceState: 'Kembali Idle',
      dmaState: 'Selesai',
      busOwner: 'CPU (1× ISR singkat)',
      narration: `CPU hanya menangani 1× interrupt untuk seluruh ${blocks} blok, menghemat jutaan siklus dibanding Polling maupun Interrupt per-byte.`,
      tone: 'success'
    }
  ];
}

export const OsIoSystemsSimulator: React.FC = () => {
  const [mode, setMode] = useState<IoMode>('dma');
  const [blocks, setBlocks] = useState<number>(32);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(950);

  const steps = useMemo(() => buildIoSteps(mode, blocks), [mode, blocks]);
  const safeIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const cur = steps[safeIdx];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [mode, blocks]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const t = setTimeout(() => setStepIdx((i) => Math.min(steps.length - 1, i + 1)), speedMs);
    return () => clearTimeout(t);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  // Illustrative relative CPU cost metric (cycles)
  const totalBytes = blocks * 512;
  const pollingCpuCycles = totalBytes * 15;
  const interruptCpuCycles = blocks * 450;
  const dmaCpuCycles = 650;

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['polling', 'Polling (Busy-Wait)'],
              ['interrupt', 'Interrupt I/O (Flowchart UAS)'],
              ['dma', '6-Step DMA Transfer']
            ] as [IoMode, string][]
          ).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === m
                  ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                  : 'border-border-light bg-surface text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-ink-muted dark:text-ink-dark-muted">Ukuran Transfer:</span>
          {[4, 16, 32, 64].map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBlocks(b)}
              className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-bold ${
                blocks === b
                  ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/60 dark:text-brand-200'
                  : 'border-border-light bg-paper-subtle dark:border-border-dark dark:bg-surface-dark-subtle'
              }`}
            >
              {b} blok
            </button>
          ))}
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
        narration={cur.narration}
        narrationTone={cur.tone}
      />

      {/* Active Stage Diagram Cards */}
      <div className="rounded-xl border border-border-light bg-paper-subtle/50 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle/60">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-ink dark:text-ink-dark">{cur.title}</span>
          <span className="inline-flex items-center gap-1 rounded-md bg-brand-100 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-900 dark:bg-brand-950/70 dark:text-brand-200">
            <ArrowRightLeft className="h-3 w-3" />
            Bus Owner: {cur.busOwner}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase text-brand-700 dark:text-brand-300">
              <Cpu className="h-3.5 w-3.5" />
              <span>CPU</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-ink dark:text-ink-dark">{cur.cpuState}</p>
          </div>

          <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase text-brand-700 dark:text-brand-300">
              <Activity className="h-3.5 w-3.5" />
              <span>DMA Controller</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-ink dark:text-ink-dark">{cur.dmaState}</p>
          </div>

          <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase text-brand-700 dark:text-brand-300">
              <HardDrive className="h-3.5 w-3.5" />
              <span>Device Controller</span>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-ink dark:text-ink-dark">{cur.deviceState}</p>
          </div>
        </div>
      </div>

      {/* Relative CPU Overhead Model */}
      <div className="space-y-2 rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
        <div className="flex items-center justify-between text-xs font-semibold text-ink dark:text-ink-dark">
          <span>Estimasi Siklus CPU Tersita I/O ({blocks} blok = {totalBytes.toLocaleString('id-ID')} B)</span>
        </div>
        {(
          [
            ['Polling per-byte', pollingCpuCycles, 'bg-rose-500'],
            ['Interrupt per-blok', interruptCpuCycles, 'bg-amber-500'],
            ['DMA (1× setup + 1× ISR)', dmaCpuCycles, 'bg-emerald-500']
          ] as [string, number, string][]
        ).map(([lbl, cyc, color]) => {
          const pct = Math.max(3, Math.round((cyc / pollingCpuCycles) * 100));
          return (
            <div key={lbl} className="space-y-1 font-mono text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span>{lbl}</span>
                <strong>{cyc.toLocaleString('id-ID')} siklus</strong>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-paper-subtle dark:bg-surface-dark-subtle">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
