import React, { useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, Layers, RotateCcw, Shield, XCircle } from 'lucide-react';

type SubTab = 'matrix' | 'domains';
type RevocationScheme = 'acl-delete' | 'cap-indirection' | 'cap-keys';

interface MatrixPreset {
  id: string;
  label: string;
  domains: string[];
  objects: string[];
  cells: Record<string, string[]>; // key: `${domain}::${obj}`
}

const MATRIX_PRESETS: MatrixPreset[] = [
  {
    id: 'uas-2526',
    label: 'UAS 2025/2026 (P1 → P2)',
    domains: ['P1 (Induk)', 'P2 (Anak)'],
    objects: ['F1', 'F2', 'F3'],
    cells: {
      'P1 (Induk)::F1': ['read*'],
      'P1 (Induk)::F2': ['write*'],
      'P1 (Induk)::F3': ['owner', 'read'],
      'P2 (Anak)::F1': ['read'],
      'P2 (Anak)::F2': ['write'],
      'P2 (Anak)::F3': []
    }
  },
  {
    id: 'silberschatz',
    label: 'Slide Protection (D1–D3)',
    domains: ['D1', 'D2', 'D3'],
    objects: ['F1', 'F2', 'F3', 'Printer'],
    cells: {
      'D1::F1': ['read', 'owner'],
      'D1::F2': [],
      'D1::F3': ['read*'],
      'D1::Printer': [],
      'D2::F1': [],
      'D2::F2': ['read*', 'write*'],
      'D2::F3': [],
      'D2::Printer': ['print'],
      'D3::F1': [],
      'D3::F2': ['read'],
      'D3::F3': ['execute'],
      'D3::Printer': ['print']
    }
  }
];

export const OsProtectionSimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('matrix');
  const [presetId, setPresetId] = useState<string>('uas-2526');
  const preset = MATRIX_PRESETS.find((p) => p.id === presetId) ?? MATRIX_PRESETS[0];

  const [cells, setCells] = useState<Record<string, string[]>>(preset.cells);
  const [viewProj, setViewProj] = useState<'matrix' | 'acl' | 'cap'>('matrix');
  const [revScheme, setRevScheme] = useState<RevocationScheme>('cap-indirection');
  const [p2KeyVersion, setP2KeyVersion] = useState<number>(1);
  const [f1MasterKeyVersion, setF1MasterKeyVersion] = useState<number>(1);
  const [p1KeyVersion, setP1KeyVersion] = useState<number>(1);
  const [logMsg, setLogMsg] = useState<string>(
    'Pilih mode Matrix / ACL / Capability List atau uji operasi Copy (*) dan Revocation (UAS 2025/2026).'
  );

  // Domain switching state
  const [setuidOn, setSetuidOn] = useState<boolean>(true);
  const [runningPasswd, setRunningPasswd] = useState<boolean>(true);
  const [procRing, setProcRing] = useState<number>(3);
  const [objRing, setObjRing] = useState<number>(1);

  const loadPreset = (id: string) => {
    const found = MATRIX_PRESETS.find((p) => p.id === id) ?? MATRIX_PRESETS[0];
    setPresetId(found.id);
    setCells(found.cells);
    setP2KeyVersion(1);
    setP1KeyVersion(1);
    setF1MasterKeyVersion(1);
    setLogMsg(`Preset '${found.label}' dimuat.`);
  };

  const handleRevokeP2F1 = () => {
    const targetDomain = preset.domains[1];
    const targetObj = preset.objects[0];
    const key = `${targetDomain}::${targetObj}`;

    if (revScheme === 'acl-delete') {
      setCells((prev) => ({ ...prev, [key]: (prev[key] ?? []).filter((r) => !r.startsWith('read')) }));
      setLogMsg(
        `[ACL Direct Delete] Entri 'read' untuk ${targetDomain} dihapus langsung dari ACL ${targetObj}. Pencabutan langsung berlaku (immediate)!`
      );
    } else if (revScheme === 'cap-indirection') {
      setCells((prev) => ({ ...prev, [key]: (prev[key] ?? []).filter((r) => !r.startsWith('read')) }));
      setLogMsg(
        `[Capability Indirection] Global Object Table memutuskan pointer indirect milik ${targetDomain} ke ${targetObj}. Akses ${preset.domains[0]} tetap aman!`
      );
    } else {
      // Keys scheme: bump object key & reissue only for P1
      const nextVer = f1MasterKeyVersion + 1;
      setF1MasterKeyVersion(nextVer);
      setP1KeyVersion(nextVer);
      setLogMsg(
        `[Capability Keys] Master key ${targetObj} diubah ke K${nextVer}. Key baru hanya diberikan ke ${preset.domains[0]}, sehingga capability ${targetDomain} (masih pegang K${p2KeyVersion}) otomatis ditolak!`
      );
    }
  };

  const handleCopyRead = () => {
    const src = preset.domains[0];
    const dst = preset.domains[1];
    const obj = preset.objects[0];
    const srcRights = cells[`${src}::${obj}`] ?? [];
    if (!srcRights.some((r) => r.includes('*'))) {
      setLogMsg(`Gagal Copy: ${src} tidak memiliki tanda copy (*) pada ${obj}.`);
      return;
    }
    setCells((prev) => {
      const cur = prev[`${dst}::${obj}`] ?? [];
      if (cur.includes('read')) return prev;
      return { ...prev, [`${dst}::${obj}`]: [...cur, 'read'] };
    });
    setP2KeyVersion(f1MasterKeyVersion);
    setLogMsg(`Copy berhasil: ${src} menyalin hak 'read' pada ${obj} ke ${dst} (berkat flag copy '*').`);
  };

  const p2HasEffectiveReadF1 = useMemo(() => {
    const targetDomain = preset.domains[1];
    const targetObj = preset.objects[0];
    const rights = cells[`${targetDomain}::${targetObj}`] ?? [];
    const hasRight = rights.some((r) => r.startsWith('read'));
    if (!hasRight) return false;
    if (revScheme === 'cap-keys' && p2KeyVersion !== f1MasterKeyVersion) return false;
    return true;
  }, [cells, preset, revScheme, p2KeyVersion, f1MasterKeyVersion]);

  const effectiveUid = runningPasswd && setuidOn ? '0 (root)' : '1000 (mahasiswa)';
  const canWriteShadow = effectiveUid.startsWith('0');
  const ringAllowed = procRing <= objRing;

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('matrix')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'matrix'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          <span>Access Matrix, ACL vs CL &amp; Revocation</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('domains')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'domains'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>UNIX setuid &amp; Multics Rings</span>
        </button>
      </div>

      {subTab === 'matrix' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {MATRIX_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => loadPreset(p.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    presetId === p.id
                      ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                      : 'border-border-light bg-paper-subtle/60 text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-lg border border-border-light bg-paper-subtle p-0.5 dark:border-border-dark dark:bg-surface-dark-subtle">
              {(
                [
                  ['matrix', 'Matrix Utuh'],
                  ['acl', 'ACL (Kolom)'],
                  ['cap', 'Capability (Baris)']
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setViewProj(k)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold ${
                    viewProj === k
                      ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
                      : 'text-ink-muted dark:text-ink-dark-muted'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {viewProj === 'matrix' && (
            <div className="overflow-x-auto rounded-xl border border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border-light bg-paper-subtle/60 dark:border-border-dark dark:bg-surface-dark-subtle">
                    <th className="px-3 py-2">Domain \ Object</th>
                    {preset.objects.map((o) => (
                      <th key={o} className="px-3 py-2 font-mono">{o}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light font-mono text-[11px] dark:divide-border-dark">
                  {preset.domains.map((d) => (
                    <tr key={d}>
                      <td className="px-3 py-2 font-bold text-brand-800 dark:text-brand-300">{d}</td>
                      {preset.objects.map((o) => {
                        const rights = cells[`${d}::${o}`] ?? [];
                        return (
                          <td key={o} className="px-3 py-2">
                            {rights.length > 0 ? (
                              <span className="rounded bg-paper-subtle px-1.5 py-0.5 dark:bg-surface-dark-subtle">
                                {rights.join(', ')}
                              </span>
                            ) : (
                              <span className="opacity-35">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {viewProj === 'acl' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {preset.objects.map((o) => (
                <div
                  key={o}
                  className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark"
                >
                  <div className="font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
                    ACL Objek {o} (Irisan Kolom)
                  </div>
                  <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
                    {preset.domains.map((d) => {
                      const rights = cells[`${d}::${o}`] ?? [];
                      return (
                        <li key={d} className="flex justify-between">
                          <span>{d}</span>
                          <strong>{rights.length ? rights.join(', ') : '∅'}</strong>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {viewProj === 'cap' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {preset.domains.map((d) => (
                <div
                  key={d}
                  className="rounded-xl border border-border-light bg-surface p-3 dark:border-border-dark dark:bg-surface-dark"
                >
                  <div className="font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
                    Capability List {d} (Irisan Baris)
                  </div>
                  <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
                    {preset.objects.map((o) => {
                      const rights = cells[`${d}::${o}`] ?? [];
                      if (rights.length === 0) return null;
                      return (
                        <li key={o} className="flex justify-between">
                          <span>&lt;{o}&gt;</span>
                          <strong>{rights.join(', ')}</strong>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Revocation Tester (UAS 2025/2026) */}
          <div className="space-y-2.5 rounded-xl border border-border-light bg-paper-subtle/60 p-3.5 dark:border-border-dark dark:bg-surface-dark-subtle/60">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink dark:text-ink-dark">
                Simulasi Revocation ({preset.domains[1]} terhadap {preset.objects[0]})
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  p2HasEffectiveReadF1
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                }`}
              >
                {p2HasEffectiveReadF1 ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                <span>
                  {preset.domains[1]} akses read({preset.objects[0]}):{' '}
                  {p2HasEffectiveReadF1 ? 'DIIZINKAN' : 'DITOLAK / REVOKED'}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={revScheme}
                onChange={(e) => setRevScheme(e.target.value as RevocationScheme)}
                className="rounded-lg border border-border-light bg-surface px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                <option value="acl-delete">ACL: Hapus Entri dari ACL</option>
                <option value="cap-indirection">Capability: Indirection (Global Table)</option>
                <option value="cap-keys">Capability: Keys / Lock-Key (Key P1=K{p1KeyVersion}, P2=K{p2KeyVersion}, F1=K{f1MasterKeyVersion})</option>
              </select>

              <button
                type="button"
                onClick={handleRevokeP2F1}
                className="cursor-pointer rounded-lg bg-rose-700 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-600 dark:bg-rose-500 dark:text-zinc-950"
              >
                Cabut Hak {preset.domains[1]}
              </button>
              <button
                type="button"
                onClick={handleCopyRead}
                className="cursor-pointer rounded-lg border border-brand-500/60 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200"
              >
                Copy (*) dari {preset.domains[0]}
              </button>
              <button
                type="button"
                onClick={() => loadPreset(presetId)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-light bg-surface px-2.5 py-1 text-xs font-medium dark:border-border-dark dark:bg-surface-dark"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <p className="text-[11.5px] leading-relaxed text-ink-muted dark:text-ink-dark-muted">
              {logMsg}
            </p>
          </div>
        </div>
      )}

      {subTab === 'domains' && (
        <div className="space-y-4">
          {/* UNIX setuid */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
              <KeyRound className="h-3.5 w-3.5" />
              <span>1. Domain Switch via UNIX setuid Bit</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => setRunningPasswd((x) => !x)}
                className="cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-3 py-1.5 font-mono font-semibold dark:border-border-dark dark:bg-surface-dark-subtle"
              >
                Program: {runningPasswd ? '/usr/bin/passwd (milik root)' : 'cat /etc/shadow'}
              </button>
              <button
                type="button"
                onClick={() => setSetuidOn((x) => !x)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono font-semibold ${
                  setuidOn
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-border-light bg-paper-subtle text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle'
                }`}
              >
                Bit setuid: {setuidOn ? 'ON (-rwsr-xr-x)' : 'OFF (-rwxr-xr-x)'}
              </button>
            </div>
            <div className="mt-3 grid gap-2 font-mono text-[11px] sm:grid-cols-3">
              <div className="rounded-lg bg-paper-subtle/60 p-2 dark:bg-surface-dark-subtle">
                Real UID: <strong>1000 (mahasiswa)</strong>
              </div>
              <div className="rounded-lg bg-paper-subtle/60 p-2 dark:bg-surface-dark-subtle">
                Effective UID (euid): <strong>{effectiveUid}</strong>
              </div>
              <div
                className={`rounded-lg p-2 font-bold ${
                  canWriteShadow
                    ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'bg-rose-100 text-rose-950 dark:bg-rose-950/60 dark:text-rose-200'
                }`}
              >
                /etc/shadow: {canWriteShadow ? 'DIIZINKAN' : 'EACCES (Ditolak)'}
              </div>
            </div>
          </div>

          {/* Multics Rings */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
              2. Multics Protection Rings (If j &lt; i ⇒ Di ⊆ Dj)
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px]">
                  Ring Proses Saat Ini (i = Ring {procRing} {procRing === 0 ? '· Kernel' : procRing === 3 ? '· User' : ''})
                </label>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={procRing}
                  onChange={(e) => setProcRing(Number(e.target.value))}
                  className="w-full cursor-pointer accent-brand-600"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px]">
                  Ring Segmen Target (j = Ring {objRing})
                </label>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={objRing}
                  onChange={(e) => setObjRing(Number(e.target.value))}
                  className="w-full cursor-pointer accent-brand-600"
                />
              </div>
            </div>
            <div
              className={`mt-3 rounded-lg p-2.5 text-xs font-semibold ${
                ringAllowed
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              {ringAllowed
                ? `Akses Langsung DIIZINKAN (Ring ${procRing} ≤ Ring ${objRing}: ring dalam punya seluruh privilege ring luar).`
                : `Akses Langsung DITOLAK (Ring ${procRing} > Ring ${objRing}): proses harus melewati Call Gate untuk pindah ke ring lebih dalam!`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
