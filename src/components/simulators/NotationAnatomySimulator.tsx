import React, { useState } from 'react';
import { BookOpen, ArrowLeftRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { NotationCodeBlock } from '../common/NotationCodeBlock';

interface AnatomyPart {
  id: string;
  label: string;
  lines: number[];
  role: string;
  rule: string;
  trap: string;
}

const SAMPLE_SLIDE_BARU = `procedure insertBook(input/output p: BinTree, input x: ElType)
{ I.S. p terdefinisi, mungkin kosong; x terdefinisi }
{ F.S. x masuk ke BST p; jika x.key sudah ada, count bertambah }
KAMUS LOKAL
  { tidak ada variabel lokal }
ALGORITMA
  if isTreeEmpty(p) then
    p ← newTreeNode(x)
  else
    depend on (x.key, p↑.info.key)
      x.key = p↑.info.key : p↑.info.count ← p↑.info.count + 1
      x.key < p↑.info.key : insertBook(p↑.left, x)
      x.key > p↑.info.key : insertBook(p↑.right, x)`;

const SAMPLE_UAS_LAMA = `procedure insertBook(input/output P: BSTree, input newBook: Infotype)
{ I.S. P terdefinisi, mungkin kosong; newBook terdefinisi }
{ F.S. newBook masuk ke BST P; jika id sudah ada, count bertambah }
KAMUS LOKAL
  { tidak ada variabel lokal }
ALGORITMA
  if IsTreeEmpty(P) then
    P ← newTreeNode(newBook)
  else
    depend on (newBook.id, Id(P))
      newBook.id = Id(P) : P↑.info.count ← Count(P) + newBook.count
      newBook.id < Id(P) : insertBook(P↑.Left, newBook)
      newBook.id > Id(P) : insertBook(P↑.Right, newBook)`;

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id: 'header',
    label: '1. Header & Mode Parameter',
    lines: [1],
    role: 'Mendeklarasikan nama subprogram, daftar parameter, tipe data, dan arah data (input / output / input/output).',
    rule: 'Prosedur wajib menuliskan mode tiap parameter. Karena insertBook mengubah pohon p, p wajib bertipe input/output.',
    trap: 'Menulis "input p: BinTree" saja membuat perubahan p ← newTreeNode(x) tidak berdampak ke pemanggil!'
  },
  {
    id: 'spec',
    label: '2. Spesifikasi (I.S. & F.S.)',
    lines: [2, 3],
    role: 'Kontrak antara pemanggil (I.S.) dan pemasok/algoritma (F.S.), selalu dibungkus kurung kurawal { ... }.',
    rule: 'Untuk function cukup tulis prekondisi dan hasil yang dikirimkan; untuk procedure wajib ada I.S. dan F.S.',
    trap: 'Jangan menulis komentar dengan // atau /* */ (gaya C) di lembar jawaban UAS; gunakan kurung kurawal { ... }.'
  },
  {
    id: 'kamus',
    label: '3. KAMUS LOKAL',
    lines: [4, 5],
    role: 'Tempat mendeklarasikan seluruh variabel lokal, konstanta, atau subprogram pembantu yang dipakai di dalam ALGORITMA.',
    rule: 'Semua variabel bantu (mis. p, prec, temp, found) WAJIB dideklarasikan di sini dengan format nama: Tipe.',
    trap: 'Memakai variabel lokal (seperti i atau prec) di ALGORITMA tanpa menuliskannya di KAMUS LOKAL mengurangi poin penilaian.'
  },
  {
    id: 'algo-basis',
    label: '4. Penugasan (←) & Basis',
    lines: [6, 7, 8],
    role: 'Menangani kondisi berhenti (Basis-0) dan memperbarui state menggunakan simbol panah kiri (←).',
    rule: 'Penugasan selalu memakai ← (bukan =). Perbandingan kesamaan memakai = tunggal (bukan ==).',
    trap: 'Menulis p = newTreeNode(x) atau return di dalam procedure adalah sintaks C/C++, bukan Notasi Algoritma ITB.'
  },
  {
    id: 'algo-depend',
    label: '5. depend on & Dereference (↑)',
    lines: [9, 10, 11, 12, 13],
    role: 'Percabangan multi-kasus yang rapi sekaligus mengakses field simpul lewat panah atas (↑).',
    rule: 'p↑.left berarti akses field left dari simpul yang ditunjuk alamat p. Pastikan p ≠ NIL sebelum melakukan p↑.',
    trap: 'Di beberapa soal UAS, selektor ditulis sebagai fungsi (Id(P), Left(P), Info(P)) — ikuti persis definisi kotak soal!'
  }
];

const DIALECT_ROWS = [
  { konsep: 'Akses info node', baru: 'p↑.info', lama: 'Info(P)' },
  { konsep: 'Akses next node', baru: 'p↑.next', lama: 'Next(P)' },
  { konsep: 'Tambah depan (List Rek.)', baru: 'makeCons(e, l)', lama: 'konso(e, l)' },
  { konsep: 'Tambah belakang (List Rek.)', baru: 'addLast(l, e) / insertLast(l, e)', lama: 'kons●(l, e)' },
  { konsep: 'Cek kosong / 1 elemen', baru: 'isEmpty(l) / isOneElement(l)', lama: 'IsEmpty(L) / IsOneElmt(L)' },
  { konsep: 'Akses anak pohon', baru: 'p↑.left, p↑.right', lama: 'Left(P), Right(P)' }
];

export const NotationAnatomySimulator: React.FC = () => {
  const [selectedPartId, setSelectedPartId] = useState<string>('header');
  const [dialect, setDialect] = useState<'baru' | 'uas'>('baru');

  const selectedPart = ANATOMY_PARTS.find((p) => p.id === selectedPartId) ?? ANATOMY_PARTS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-border-light bg-paper-subtle p-0.5 dark:border-border-dark dark:bg-surface-dark-subtle">
          <button
            type="button"
            onClick={() => setDialect('baru')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              dialect === 'baru'
                ? 'bg-surface text-teal-800 shadow-xs dark:bg-surface-dark dark:text-teal-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted dark:hover:text-ink-dark'
            }`}
          >
            Gaya Slide 2025/2026
          </button>
          <button
            type="button"
            onClick={() => setDialect('uas')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              dialect === 'uas'
                ? 'bg-surface text-teal-800 shadow-xs dark:bg-surface-dark dark:text-teal-300'
                : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted dark:hover:text-ink-dark'
            }`}
          >
            Gaya Soal UAS (Bahan Lama)
          </button>
        </div>
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
          <ArrowLeftRight className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>Klik bagian di bawah untuk inspeksi</span>
        </span>
      </div>

      {/* Interactive Hotspot Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ANATOMY_PARTS.map((part) => {
          const active = part.id === selectedPartId;
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedPartId(part.id)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                active
                  ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                  : 'border-border-light bg-surface text-ink-muted hover:border-teal-500/40 hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark'
              }`}
            >
              {part.label}
            </button>
          );
        })}
      </div>

      <NotationCodeBlock
        title={dialect === 'baru' ? 'Contoh Notasi Slide Baru (p↑.left, isTreeEmpty)' : 'Contoh Notasi UAS 2025/2026 (Id(P), Count(P))'}
        code={dialect === 'baru' ? SAMPLE_SLIDE_BARU : SAMPLE_UAS_LAMA}
        activeLines={selectedPart.lines}
        compact
      />

      {/* Inspector Details */}
      <div className="space-y-2.5 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle/70">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-800 dark:text-teal-300">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>{selectedPart.label}</span>
        </div>
        <p className="text-xs leading-relaxed text-ink dark:text-ink-dark">{selectedPart.role}</p>
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{selectedPart.rule}</span>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{selectedPart.trap}</span>
        </div>
      </div>

      {/* Quick Dialect Matrix */}
      <div className="overflow-x-auto rounded-xl border border-border-light dark:border-border-dark">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border-light bg-paper-subtle/80 dark:border-border-dark dark:bg-surface-dark-subtle">
              <th className="px-3 py-2 font-semibold text-ink dark:text-ink-dark">Operasi</th>
              <th className="px-3 py-2 font-semibold text-teal-800 dark:text-teal-300">Slide Baru</th>
              <th className="px-3 py-2 font-semibold text-amber-800 dark:text-amber-300">UAS / Bahan Lama</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark">
            {DIALECT_ROWS.map((row) => (
              <tr key={row.konsep} className="bg-surface dark:bg-surface-dark">
                <td className="px-3 py-1.5 text-ink-muted dark:text-ink-dark-muted">{row.konsep}</td>
                <td className="px-3 py-1.5 font-mono text-[11.5px] text-ink dark:text-ink-dark">{row.baru}</td>
                <td className="px-3 py-1.5 font-mono text-[11.5px] text-ink dark:text-ink-dark">{row.lama}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
