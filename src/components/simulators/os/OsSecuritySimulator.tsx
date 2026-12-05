import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Flame, Key, Lock, ShieldCheck } from 'lucide-react';

type SubTab = 'overflow' | 'rsa' | 'hash-fw';

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e /= 2n;
  }
  return result;
}

function pseudoDigest(input: string): string {
  // Deterministic 64-bit hex digest in JS (browser-safe, synchronous) for comparing salt collision avoidance
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

const RSA_PAIRS = [
  { id: '7-13', label: 'p=7, q=13 (Slide PDF & K2)', p: 7, q: 13, e: 5, d: 29 },
  { id: '11-17', label: 'p=11, q=17', p: 11, q: 17, e: 7, d: 23 }
];

const FW_PACKETS = [
  { id: 'https-dmz', label: 'Internet → HTTPS :443 → Web Server (DMZ)', verdict: 'ALLOW', rule: 'Rule #1: Traffic publik HTTPS ke server DMZ diizinkan.' },
  { id: 'ssh-int', label: 'Internet → SSH :22 → DB Internal LAN', verdict: 'DROP', rule: 'Rule #2: Akses langsung Internet ke Internal LAN diblokir keras.' },
  { id: 'sql-dmz-int', label: 'Web Server (DMZ) → PostgreSQL :5432 → DB Internal', verdict: 'ALLOW', rule: 'Rule #3: Koneksi port DB spesifik hanya dari host DMZ terverifikasi.' },
  { id: 'telnet-dmz', label: 'Internet → Telnet :23 → Web Server (DMZ)', verdict: 'DROP', rule: 'Rule Default: Protokol plaintext tidak aman (:23) ditolak.' }
];

export const OsSecuritySimulator: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('overflow');

  // Tab 1: Buffer Overflow (char buf[8] + saved EBP [4B] + return addr [4B])
  const [payload, setPayload] = useState<string>('HELLO!');
  const stackBytes = useMemo(() => {
    const cells = Array.from({ length: 16 }, (_, idx) => {
      if (idx < 8) return { label: `buf[${idx}]`, zone: 'buf', ch: '.', hex: '00' };
      if (idx < 12) return { label: `EBP+${idx - 8}`, zone: 'ebp', ch: '0', hex: 'B0' };
      const retDef = ['08', '04', '84', 'A0'][idx - 12];
      return { label: `RET+${idx - 12}`, zone: 'ret', ch: '·', hex: retDef };
    });
    const chars = payload.slice(0, 16).split('');
    chars.forEach((c, i) => {
      cells[i].ch = c;
      cells[i].hex = c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0');
    });
    return cells;
  }, [payload]);
  const ebpSmashed = payload.length > 8;
  const retSmashed = payload.length > 12;

  // Tab 2: RSA & Signature
  const [rsaIdx, setRsaIdx] = useState<number>(0);
  const [rsaMode, setRsaMode] = useState<'encrypt' | 'sign'>('encrypt');
  const [msgM, setMsgM] = useState<number>(69);
  const rsa = RSA_PAIRS[rsaIdx];
  const nVal = rsa.p * rsa.q;
  const phiVal = (rsa.p - 1) * (rsa.q - 1);
  const clampedM = Math.max(1, Math.min(msgM, nVal - 1));
  const step1Exp = rsaMode === 'encrypt' ? BigInt(rsa.e) : BigInt(rsa.d);
  const step2Exp = rsaMode === 'encrypt' ? BigInt(rsa.d) : BigInt(rsa.e);
  const intermediate = modPow(BigInt(clampedM), step1Exp, BigInt(nVal));
  const recovered = modPow(intermediate, step2Exp, BigInt(nVal));

  // Tab 3: Salted Hash & Firewall DMZ
  const [pwAlice, setPwAlice] = useState<string>('if2130jaya');
  const [pwBob, setPwBob] = useState<string>('if2130jaya');
  const [useSalt, setUseSalt] = useState<boolean>(true);
  const [pktId, setPktId] = useState<string>('https-dmz');

  const saltA = '9f3a';
  const saltB = 'c71e';
  const hashAlice = pseudoDigest(useSalt ? `${saltA}:${pwAlice}` : pwAlice);
  const hashBob = pseudoDigest(useSalt ? `${saltB}:${pwBob}` : pwBob);
  const activePkt = FW_PACKETS.find((p) => p.id === pktId) ?? FW_PACKETS[0];

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-light bg-paper-subtle p-1 dark:border-border-dark dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => setSubTab('overflow')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'overflow'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Buffer Overflow</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('rsa')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'rsa'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <Key className="h-3.5 w-3.5" />
          <span>RSA &amp; Signature</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('hash-fw')}
          className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            subTab === 'hash-fw'
              ? 'bg-surface text-brand-800 shadow-xs dark:bg-surface-dark dark:text-brand-300'
              : 'text-ink-muted hover:text-ink dark:text-ink-dark-muted'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Salted Hash &amp; Firewall</span>
        </button>
      </div>

      {subTab === 'overflow' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              ['Aman (6 B)', 'HELLO!'],
              ['Batas Tepat (8 B)', 'AAAAAAAA'],
              ['Tindih EBP (11 B)', 'AAAAAAAABBB'],
              ['Hijack Return Addr (16 B)', 'AAAAAAAABBBBXXXX']
            ].map(([lbl, val]) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setPayload(val)}
                className="cursor-pointer rounded-lg border border-border-light bg-paper-subtle px-2.5 py-1 text-xs font-semibold hover:border-brand-500/60 dark:border-border-dark dark:bg-surface-dark-subtle"
              >
                {lbl}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
              Input strcpy(buf, payload) ke char buf[8] — Panjang: {payload.length} byte
            </label>
            <input
              type="text"
              maxLength={16}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="w-full rounded-lg border border-border-light bg-surface px-3 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
            />
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
            {stackBytes.map((cell, i) => {
              const overwritten = i < payload.length;
              const danger = overwritten && cell.zone !== 'buf';
              return (
                <div
                  key={i}
                  className={`rounded-lg border p-1.5 text-center font-mono text-[10px] ${
                    danger
                      ? 'border-rose-500 bg-rose-100 text-rose-950 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200'
                      : overwritten
                        ? 'border-brand-500 bg-brand-50 text-brand-950 dark:border-brand-600 dark:bg-brand-950/50 dark:text-brand-200'
                        : 'border-border-light bg-paper-subtle/50 text-ink-muted dark:border-border-dark dark:bg-surface-dark-subtle'
                  }`}
                >
                  <div className="text-[9px] opacity-75">{cell.label}</div>
                  <div className="mt-0.5 text-xs font-bold">{cell.ch}</div>
                  <div className="text-[9px]">0x{cell.hex}</div>
                </div>
              );
            })}
          </div>

          <div
            className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
              retSmashed
                ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/45 dark:text-rose-100'
                : ebpSmashed
                  ? 'border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100'
                  : 'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100'
            }`}
          >
            {retSmashed || ebpSmashed ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              {retSmashed
                ? 'STACK SMASHING BERHASIL! Return Address (EIP) tertimpa payload penyerang → eksekusi melompat ke shellcode / SEGFAULT!'
                : ebpSmashed
                  ? 'OVERFLOW PERINGATAN: Saved EBP tertimpa! Data di luar batas buf[8] sudah korup.'
                  : 'AMAN: Seluruh payload muat di dalam buf[8]; Return Address utuh.'}
            </div>
          </div>
        </div>
      )}

      {subTab === 'rsa' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Pasangan Prima RSA
              </label>
              <select
                value={rsaIdx}
                onChange={(e) => setRsaIdx(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                {RSA_PAIRS.map((p, i) => (
                  <option key={p.id} value={i}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Mode Operasi Asimetris
              </label>
              <select
                value={rsaMode}
                onChange={(e) => setRsaMode(e.target.value as 'encrypt' | 'sign')}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              >
                <option value="encrypt">Enkripsi Kerahasiaan (Public → Private)</option>
                <option value="sign">Digital Signature (Private → Public)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-ink-muted dark:text-ink-dark-muted">
                Nilai Pesan m / Hash h (1..{nVal - 1})
              </label>
              <input
                type="number"
                min={1}
                max={nVal - 1}
                value={clampedM}
                onChange={(e) => setMsgM(Number(e.target.value))}
                className="w-full rounded-lg border border-border-light bg-surface px-2.5 py-1.5 font-mono text-xs dark:border-border-dark dark:bg-surface-dark"
              />
            </div>
          </div>

          <div className="rounded-xl border border-brand-300/80 bg-brand-50/50 p-4 font-mono text-xs tabular-nums dark:border-brand-800 dark:bg-brand-950/30">
            <div>
              N = {rsa.p} × {rsa.q} = <strong>{nVal}</strong> · φ(N) = <strong>{phiVal}</strong> · Public (e, N) = ({rsa.e}, {nVal}) · Private (d, N) = ({rsa.d}, {nVal})
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-surface p-2.5 dark:bg-surface-dark">
                <div className="text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                  {rsaMode === 'encrypt' ? 'Pengirim Enkripsi (pakai ke = ' + rsa.e + ')' : 'Penandatangan (pakai kd = ' + rsa.d + ')'}
                </div>
                <div className="mt-1 font-bold">
                  {clampedM}^{step1Exp.toString()} mod {nVal} ={' '}
                  <span className="text-brand-700 dark:text-brand-300">{intermediate.toString()}</span>
                </div>
              </div>
              <div className="rounded-lg bg-surface p-2.5 dark:bg-surface-dark">
                <div className="text-[10.5px] text-ink-muted dark:text-ink-dark-muted">
                  {rsaMode === 'encrypt' ? 'Penerima Dekripsi (pakai kd = ' + rsa.d + ')' : 'Verifikator (pakai ke = ' + rsa.e + ')'}
                </div>
                <div className="mt-1 font-bold">
                  {intermediate.toString()}^{step2Exp.toString()} mod {nVal} ={' '}
                  <span className="text-emerald-700 dark:text-emerald-300">{recovered.toString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'hash-fw' && (
        <div className="space-y-4">
          {/* Salted Hash */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
                <Lock className="h-3.5 w-3.5" />
                <span>1. Salted Password Hash (/etc/shadow)</span>
              </span>
              <button
                type="button"
                onClick={() => setUseSalt((s) => !s)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${
                  useSalt
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200'
                }`}
              >
                {useSalt ? 'Salt: AKTIF (Acak per user)' : 'Salt: NONAKTIF (Bahaya Rainbow Table!)'}
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px]">Password Alice {useSalt ? `(salt=${saltA})` : ''}</label>
                <input
                  type="text"
                  value={pwAlice}
                  onChange={(e) => setPwAlice(e.target.value)}
                  className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle"
                />
                <div className="mt-1 font-mono text-[11px] text-brand-700 dark:text-brand-300">
                  Digest: {hashAlice}
                </div>
              </div>
              <div>
                <label className="mb-1 block font-mono text-[11px]">Password Bob {useSalt ? `(salt=${saltB})` : ''}</label>
                <input
                  type="text"
                  value={pwBob}
                  onChange={(e) => setPwBob(e.target.value)}
                  className="w-full rounded-lg border border-border-light bg-paper-subtle/50 px-2.5 py-1 font-mono text-xs dark:border-border-dark dark:bg-surface-dark-subtle"
                />
                <div className="mt-1 font-mono text-[11px] text-brand-700 dark:text-brand-300">
                  Digest: {hashBob}
                </div>
              </div>
            </div>
            {!useSalt && pwAlice === pwBob && (
              <div className="mt-2 font-mono text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                PERINGATAN: Password sama menghasilkan hash IDENTIK ({hashAlice}) → rentan dictionary &amp; rainbow table attack!
              </div>
            )}
          </div>

          {/* Firewall DMZ */}
          <div className="rounded-xl border border-border-light bg-surface p-3.5 dark:border-border-dark dark:bg-surface-dark">
            <div className="mb-2 font-mono text-xs font-bold text-brand-800 dark:text-brand-300">
              2. Firewall Domain Separation (Internet ↔ DMZ ↔ Internal LAN)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FW_PACKETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPktId(p.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                    pktId === p.id
                      ? 'border-brand-600 bg-brand-50 text-brand-900 dark:border-brand-400 dark:bg-brand-950/50 dark:text-brand-200'
                      : 'border-border-light bg-paper-subtle/50 dark:border-border-dark dark:bg-surface-dark-subtle'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div
              className={`mt-2.5 rounded-lg p-2.5 font-mono text-xs ${
                activePkt.verdict === 'ALLOW'
                  ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100'
                  : 'bg-rose-50 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100'
              }`}
            >
              <strong>Keputusan Firewall: {activePkt.verdict}</strong> — {activePkt.rule}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
