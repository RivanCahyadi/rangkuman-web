import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FolderTree, Lock, RotateCcw, XCircle } from 'lucide-react';

type SubTab = 'permissions' | 'links';
type UserId = 'u1' | 'u2' | 'u3' | 'u4';
type FileKey = 'fileA' | 'fileB' | 'fileC';
type GroupId = 'Ga' | 'Gb' | 'Gc';

interface PermTriad {
  r: boolean;
  w: boolean;
  x: boolean;
}

interface SimFile {
  name: string;
  owner: UserId;
  group: GroupId;
  u: PermTriad;
  g: PermTriad;
  o: PermTriad;
}

const GROUPS: Record<GroupId, UserId[]> = {
  Ga: ['u1', 'u3'],
  Gb: ['u2', 'u4'],
  Gc: ['u1', 'u2', 'u3']
};

function makeInitialUasFiles(): Record<FileKey, SimFile> {
  return {
    fileA: {
      name: 'fileA',
      owner: 'u1',
      group: 'Ga',
      u: { r: true, w: true, x: false },
      g: { r: true, w: false, x: false },
      o: { r: false, w: false, x: false }
    },
    fileB: {
      name: 'fileB',
      owner: 'u2',
      group: 'Gc',
      u: { r: false, w: true, x: true },
      g: { r: true, w: false, x: true },
      o: { r: true, w: false, x: false }
    },
    fileC: {
      name: 'fileC',
      owner: 'u3',
      group: 'Gb',
      u: { r: true, w: true, x: true },
      g: { r: true, w: false, x: true },
      o: { r: false, w: false, x: false }
    }
  };
}

function triadStr(t: PermTriad): string {
  return `${t.r ? 'r' : '-'}${t.w ? 'w' : '-'}${t.x ? 'x' : '-'}`;
}

function triadOctal(t: PermTriad): number {
  return (t.r ? 4 : 0) + (t.w ? 2 : 0) + (t.x ? 1 : 0);
}

function evaluateUnixAccess(file: SimFile, user: UserId): {
  matchedClass: 'Owner (u)' | 'Group (g)' | 'Others (o)';
  triad: PermTriad;
  reason: string;
} {
  if (user === file.owner) {
    return {
      matchedClass: 'Owner (u)',
      triad: file.u,
      reason: `Langkah 1 COCOK: ${user} == Owner (${file.owner}). Evaluasi BERHENTI di kelas Owner — tidak lanjut ke Group/Others.`
    };
  }
  if (GROUPS[file.group].includes(user)) {
    return {
      matchedClass: 'Group (g)',
      triad: file.g,
      reason: `Langkah 1 tidak cocok (${user} ≠ ${file.owner}). Langkah 2 COCOK: ${user} ∈ ${file.group}. Evaluasi pakai bit Group.`
    };
  }
  return {
    matchedClass: 'Others (o)',
    triad: file.o,
    reason: `Langkah 1 & 2 tidak cocok (${user} bukan owner dan ∉ ${file.group}). Langkah 3: pakai bit Others.`
  };
}

export const OsFsInterfaceSimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('permissions');
  const [files, setFiles] = useState<Record<FileKey, SimFile>>(() => makeInitialUasFiles());
  const [selectedUser, setSelectedUser] = useState<UserId>('u2');
  const [selectedFile, setSelectedFile] = useState<FileKey>('fileB');

  const activeFile = files[selectedFile];
  const trace = useMemo(() => evaluateUnixAccess(activeFile, selectedUser), [activeFile, selectedUser]);
  const octalCode = `${triadOctal(activeFile.u)}${triadOctal(activeFile.g)}${triadOctal(activeFile.o)}`;

  const toggleBit = (scope: 'u' | 'g' | 'o', bit: 'r' | 'w' | 'x') => {
    setFiles((prev) => ({
      ...prev,
      [selectedFile]: {
        ...prev[selectedFile],
        [scope]: {
          ...prev[selectedFile][scope],
          [bit]: !prev[selectedFile][scope][bit]
        }
      }
    }));
  };

  // Preset actions directly tied to UAS 2025/2026 Question 3
  const applySoal3b = () => {
    setFiles((prev) => ({
      ...prev,
      fileB: { ...prev.fileB, group: 'Gb' }
    }));
    setSelectedFile('fileB');
  };

  const applySoal3c = () => {
    setFiles((prev) => ({
      ...prev,
      fileC: {
        ...prev.fileC,
        u: { ...prev.fileC.u, x: false },
        g: { ...prev.fileC.g, x: false },
        o: { ...prev.fileC.o, x: false }
      }
    }));
    setSelectedFile('fileC');
  };

  // Tab 2: Hard Link vs Symbolic Link Lab
  const [origExists, setOrigExists] = useState<boolean>(true);
  const [hardExists, setHardExists] = useState<boolean>(true);
  const [symExists, setSymExists] = useState<boolean>(true);
  const linkCount = (origExists ? 1 : 0) + (hardExists ? 1 : 0);
  const inodeAlive = linkCount > 0;

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('permissions')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'permissions'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Lock className="h-3.5 w-3.5" />
          <span>UNIX Permission Lab (UAS 25/26)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('links')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'links'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <FolderTree className="h-3.5 w-3.5" />
          <span>Hard Link vs Symbolic Link</span>
        </button>
      </div>

      {subTab === 'permissions' && (
        <div className="space-y-4">
          {/* Groups & Quick UAS 25/26 Triggers */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-light bg-paper-subtle/60 p-3 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div className="flex flex-wrap gap-2 font-mono text-[11px]">
              <span className="rounded bg-surface px-2 py-0.5 dark:bg-surface-dark">
                Ga: <strong>u1, u3</strong>
              </span>
              <span className="rounded bg-surface px-2 py-0.5 dark:bg-surface-dark">
                Gb: <strong>u2, u4</strong>
              </span>
              <span className="rounded bg-surface px-2 py-0.5 dark:bg-surface-dark">
                Gc: <strong>u1, u2, u3</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={applySoal3b}
                className="cursor-pointer rounded-lg border border-brand-500/50 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-900 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200"
              >
                Soal 3b: chgrp Gb fileB
              </button>
              <button
                type="button"
                onClick={applySoal3c}
                className="cursor-pointer rounded-lg border border-brand-500/50 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-900 hover:bg-brand-100 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200"
              >
                Soal 3c: chmod a-x fileC
              </button>
              <button
                type="button"
                onClick={() => setFiles(makeInitialUasFiles())}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-muted hover:text-ink dark:border-border-dark dark:bg-surface-dark"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset UAS</span>
              </button>
            </div>
          </div>

          {/* User & File Pickers */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Pilih Pengguna (Subject)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['u1', 'u2', 'u3', 'u4'] as UserId[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className={`cursor-pointer rounded-lg border px-3 py-1 font-mono text-xs font-bold ${
                      selectedUser === u
                        ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                        : 'border-border-light bg-surface text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                Pilih File Target
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['fileA', 'fileB', 'fileC'] as FileKey[]).map((fk) => (
                  <button
                    key={fk}
                    type="button"
                    onClick={() => setSelectedFile(fk)}
                    className={`cursor-pointer rounded-lg border px-3 py-1 font-mono text-xs font-bold ${
                      selectedFile === fk
                        ? 'border-brand-600 bg-accent text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950'
                        : 'border-border-light bg-surface text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark'
                    }`}
                  >
                    {fk}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive chmod bit editor */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span>
                <strong>{activeFile.name}</strong> · Owner: <strong>{activeFile.owner}</strong> · Group:{' '}
                <select
                  value={activeFile.group}
                  onChange={(e) =>
                    setFiles((prev) => ({
                      ...prev,
                      [selectedFile]: { ...prev[selectedFile], group: e.target.value as GroupId }
                    }))
                  }
                  className="rounded border border-border-light bg-paper-subtle px-1.5 py-0.5 font-bold dark:border-border-dark dark:bg-surface-dark-subtle"
                >
                  <option value="Ga">Ga</option>
                  <option value="Gb">Gb</option>
                  <option value="Gc">Gc</option>
                </select>
              </span>
              <span className="rounded bg-brand-50 px-2 py-0.5 font-bold text-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                -{triadStr(activeFile.u)} {triadStr(activeFile.g)} {triadStr(activeFile.o)} (chmod {octalCode})
              </span>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ['u', 'Owner (u)', activeFile.u],
                  ['g', 'Group (g)', activeFile.g],
                  ['o', 'Others (o)', activeFile.o]
                ] as ['u' | 'g' | 'o', string, PermTriad][]
              ).map(([scope, title, t]) => {
                const isActiveMatch =
                  (scope === 'u' && trace.matchedClass === 'Owner (u)') ||
                  (scope === 'g' && trace.matchedClass === 'Group (g)') ||
                  (scope === 'o' && trace.matchedClass === 'Others (o)');
                return (
                  <div
                    key={scope}
                    className={`rounded-lg border p-2.5 ${
                      isActiveMatch
                        ? 'border-brand-600 bg-brand-50/70 dark:border-brand-400 dark:bg-brand-950/35'
                        : 'border-border-light bg-paper-subtle/40 dark:border-border-dark dark:bg-surface-dark-subtle/40'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-bold">
                      <span>{title}</span>
                      <span>
                        {triadStr(t)} ({triadOctal(t)})
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {(['r', 'w', 'x'] as ('r' | 'w' | 'x')[]).map((bit) => (
                        <button
                          key={bit}
                          type="button"
                          onClick={() => toggleBit(scope, bit)}
                          className={`flex-1 cursor-pointer rounded border py-1 font-mono text-xs font-bold ${
                            t[bit]
                              ? 'border-emerald-500 bg-emerald-100 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200'
                              : 'border-border-light bg-surface text-ink-muted dark:border-border-dark dark:bg-surface-dark'
                          }`}
                        >
                          {t[bit] ? bit : '-'}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3-Step First Match Trace */}
          <div className="space-y-2 rounded-xl border border-amber-300/80 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-100">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Trace Evaluasi UNIX ({selectedUser} → {activeFile.name})</span>
            </div>
            <p className="leading-relaxed">{trace.reason}</p>
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] font-bold">
              {(
                [
                  ['Read (r)', trace.triad.r],
                  ['Write (w)', trace.triad.w],
                  ['Execute (x)', trace.triad.x]
                ] as [string, boolean][]
              ).map(([lbl, ok]) => (
                <span
                  key={lbl}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${
                    ok
                      ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200'
                      : 'bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200'
                  }`}
                >
                  {ok ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  <span>{lbl}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Full Matrix All Users x All Files */}
          <div className="overflow-x-auto rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle">
                  <th className="px-3 py-2">User</th>
                  <th className="px-3 py-2">fileA</th>
                  <th className="px-3 py-2">fileB</th>
                  <th className="px-3 py-2">fileC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light font-mono text-[11px] dark:divide-border-dark">
                {(['u1', 'u2', 'u3', 'u4'] as UserId[]).map((u) => (
                  <tr key={u} className={u === selectedUser ? 'bg-brand-50/50 dark:bg-brand-950/25' : ''}>
                    <td className="px-3 py-1.5 font-bold">{u}</td>
                    {(['fileA', 'fileB', 'fileC'] as FileKey[]).map((fk) => {
                      const res = evaluateUnixAccess(files[fk], u);
                      return (
                        <td key={fk} className="px-3 py-1.5">
                          <span className="font-bold">{triadStr(res.triad)}</span>{' '}
                          <span className="text-[10px] text-ink-muted dark:text-ink-dark-muted">
                            ({res.matchedClass[0]})
                          </span>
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

      {subTab === 'links' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="font-mono text-xs font-bold">/home/data.txt</div>
              <div className="mt-1 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {origExists ? 'Entri direktori menunjuk inode #42' : 'Dihapus (unlink)'}
              </div>
              <button
                type="button"
                onClick={() => setOrigExists((x) => !x)}
                className="mt-2.5 w-full cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold hover:bg-brand-50 dark:border-border-dark dark:bg-surface-dark-subtle"
              >
                {origExists ? 'rm /home/data.txt' : 'Buat Ulang /home/data.txt'}
              </button>
            </div>

            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="font-mono text-xs font-bold">/work/hard.txt (Hard Link)</div>
              <div className="mt-1 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {hardExists
                  ? 'Menunjuk langsung ke inode #42'
                  : 'Dihapus (unlink)'}
              </div>
              <button
                type="button"
                onClick={() => setHardExists((x) => !x)}
                className="mt-2.5 w-full cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold hover:bg-brand-50 dark:border-border-dark dark:bg-surface-dark-subtle"
              >
                {hardExists ? 'rm /work/hard.txt' : 'ln data.txt hard.txt'}
              </button>
            </div>

            <div className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark">
              <div className="font-mono text-xs font-bold">/tmp/sym.txt (Symlink)</div>
              <div className="mt-1 text-[11px] text-ink-muted dark:text-ink-dark-muted">
                {!symExists
                  ? 'Dihapus'
                  : origExists
                    ? 'Menyimpan string path → "/home/data.txt" (Valid)'
                    : 'Dangling / Broken Link (ENOENT!)'}
              </div>
              <button
                type="button"
                onClick={() => setSymExists((x) => !x)}
                className="mt-2.5 w-full cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold hover:bg-brand-50 dark:border-border-dark dark:bg-surface-dark-subtle"
              >
                {symExists ? 'rm /tmp/sym.txt' : 'ln -s /home/data.txt sym.txt'}
              </button>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 text-xs ${
              inodeAlive
                ? 'border-emerald-400 bg-emerald-50/70 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-100'
                : 'border-rose-400 bg-rose-50/80 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100'
            }`}
          >
            <div className="font-mono font-bold">
              Inode #42 · link_count = {linkCount} · Status Data Blok:{' '}
              {inodeAlive ? 'MASIH UTUH DI DISK' : 'TERBEBAS / RECLAIMED (link_count = 0)'}
            </div>
            <p className="mt-1 opacity-90">
              {!origExists && hardExists
                ? 'Meskipun /home/data.txt sudah dihapus, /work/hard.txt tetap menjaga link_count = 1 sehingga blok data tidak dihapus. Sebaliknya, /tmp/sym.txt gagal membuka file karena path target tidak ada.'
                : 'Setiap hard link menambah reference counter pada inode; data baru benar-benar dihapus OS ketika link_count menyentuh 0 dan file tidak sedang dibuka proses.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
