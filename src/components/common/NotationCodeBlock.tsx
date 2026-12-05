import React, { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';

interface NotationCodeBlockProps {
  title?: string;
  subtitle?: string;
  code: string;
  badge?: string;
  variant?: 'default' | 'uas-pattern' | 'comparison';
  activeLines?: number[]; // 1-indexed lines to highlight
  compact?: boolean;
}

const KEYWORDS = new Set([
  'Program',
  'KAMUS',
  'KAMUS LOKAL',
  'KAMUS UMUM',
  'ALGORITMA',
  'function',
  'procedure',
  'type',
  'constant',
  'use',
  'input',
  'output',
  'input/output',
  'if',
  'then',
  'else',
  'depend',
  'on',
  'while',
  'do',
  'repeat',
  'until',
  'iterate',
  'stop',
  'traversal',
  'and',
  'or',
  'not',
  'div',
  'mod',
  'pointer',
  'to',
  'array',
  'of',
  'matrix'
]);

function highlightLine(line: string): React.ReactNode {
  // Split out { ... } comments first
  const commentParts = line.split(/(\{[^}]*\})/g);
  return commentParts.map((part, idx) => {
    if (part.startsWith('{') && part.endsWith('}')) {
      return (
        <span key={idx} className="italic text-zinc-500 dark:text-zinc-400">
          {part}
        </span>
      );
    }
    // Highlight arrows, NIL, strings, and keywords
    const subParts = part.split(
      /("[^"]*"|'[^']*'|←|→|↑|≠|≤|≥|\b(?:Program|KAMUS LOKAL|KAMUS UMUM|KAMUS|ALGORITMA|function|procedure|type|constant|use|input\/output|input|output|if|then|else|depend|on|while|do|repeat|until|iterate|stop|traversal|and then|and|or|not|div|mod|pointer|to|array|of|matrix|NIL|true|false)\b)/g
    );
    return subParts.map((tok, sIdx) => {
      if (!tok) return null;
      if (tok.startsWith('"') || tok.startsWith("'")) {
        return (
          <span key={`${idx}-${sIdx}`} className="text-amber-700 dark:text-amber-300">
            {tok}
          </span>
        );
      }
      if (tok === '←' || tok === '→' || tok === '↑' || tok === '≠' || tok === '≤' || tok === '≥') {
        return (
          <span key={`${idx}-${sIdx}`} className="font-bold text-brand-700 dark:text-brand-300">
            {tok}
          </span>
        );
      }
      if (tok === 'NIL' || tok === 'true' || tok === 'false') {
        return (
          <span key={`${idx}-${sIdx}`} className="font-semibold text-rose-700 dark:text-rose-300">
            {tok}
          </span>
        );
      }
      if (tok === 'and then' || KEYWORDS.has(tok)) {
        return (
          <span key={`${idx}-${sIdx}`} className="font-semibold text-indigo-700 dark:text-sky-300">
            {tok}
          </span>
        );
      }
      return <React.Fragment key={`${idx}-${sIdx}`}>{tok}</React.Fragment>;
    });
  });
}

export const NotationCodeBlock: React.FC<NotationCodeBlockProps> = ({
  title,
  subtitle,
  code,
  badge,
  variant = 'default',
  activeLines = [],
  compact = false
}) => {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        variant === 'uas-pattern'
          ? 'border-brand-300/80 bg-surface dark:border-brand-800/80 dark:bg-surface-dark'
          : 'border-border-light bg-surface dark:border-border-dark dark:bg-surface-dark'
      }`}
    >
      {(title || badge) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5 ${
            variant === 'uas-pattern'
              ? 'border-brand-200/80 bg-brand-50/70 dark:border-brand-900/70 dark:bg-brand-950/35'
              : 'border-border-light bg-paper-subtle/70 dark:border-border-dark dark:bg-surface-dark-subtle/70'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" />
            <div className="min-w-0">
              {title && (
                <div className="truncate text-xs font-semibold tracking-tight text-ink dark:text-ink-dark">
                  {title}
                </div>
              )}
              {subtitle && (
                <div className="truncate text-[11px] text-ink-muted dark:text-ink-dark-muted">
                  {subtitle}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${
                variant === 'uas-pattern'
                  ? 'bg-brand-700 text-white dark:bg-brand-500/25 dark:text-brand-300'
                  : 'bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {badge ?? (variant === 'uas-pattern' ? 'Pola UAS · Notasi ITB' : 'Notasi Algoritma')}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Salin notasi"
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border-light bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted transition-colors duration-150 hover:border-brand-500/50 hover:text-ink dark:border-border-dark dark:bg-surface-dark dark:text-ink-dark-muted dark:hover:text-ink-dark"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <pre
          className={`font-mono leading-relaxed text-ink dark:text-ink-dark ${
            compact ? 'p-2.5 text-[11.5px]' : 'p-3.5 text-[12.5px]'
          }`}
        >
          <code>
            {lines.map((line, i) => {
              const lineNum = i + 1;
              const isActive = activeLines.includes(lineNum);
              return (
                <div
                  key={i}
                  className={`flex gap-3 rounded px-1.5 transition-colors duration-150 ${
                    isActive
                      ? 'bg-brand-100/90 font-medium ring-1 ring-brand-500/40 dark:bg-brand-500/20 dark:ring-brand-400/40'
                      : ''
                  }`}
                >
                  <span className="w-5 shrink-0 select-none text-right text-[11px] text-zinc-400 tabular-nums dark:text-zinc-600">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">{highlightLine(line)}</span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
};
