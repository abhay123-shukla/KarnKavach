import { ArrowDown, Eye, Lock, Pencil, ShieldAlert } from 'lucide-react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  PII_TYPE_META,
  type PIIMatch,
  type PIIType,
  type RedactionMode,
} from '../engine/patterns';

interface DiffViewerProps {
  rawText: string;
  sanitizedText: string;
  matches: PIIMatch[];
  mode: RedactionMode;
  onRawTextChange: (nextText: string) => void;
}

interface LineMatch {
  match: PIIMatch;
  relStart: number;
  relEnd: number;
  matchKey: string;
}

interface LineChunk {
  lineNumber: number;
  text: string;
  lineMatches: LineMatch[];
}

function getRawMarkStyle(type: PIIType): {
  wrapper: string;
  badge: string;
  chip: string;
} {
  if (type === 'CREDIT_CARD' || type === 'AADHAAR' || type === 'PAN') {
    return {
      wrapper: 'bg-rose-500/20 text-rose-100 border-rose-400/65',
      badge: 'bg-rose-400 text-slate-950',
      chip: 'bg-rose-500/15 text-rose-200 border-rose-400/45 hover:border-rose-300',
    };
  }
  if (type === 'IP_ADDRESS') {
    return {
      wrapper: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/60',
      badge: 'bg-emerald-400 text-slate-950',
      chip: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40 hover:border-emerald-300',
    };
  }
  return {
    wrapper: 'bg-amber-400/20 text-amber-100 border-amber-400/65',
    badge: 'bg-amber-400 text-slate-950',
    chip: 'bg-amber-400/15 text-amber-200 border-amber-400/45 hover:border-amber-300',
  };
}

function splitTextIntoLines(text: string, matches: PIIMatch[]): LineChunk[] {
  if (!text) {
    return [];
  }

  const rawLines = text.split('\n');
  const chunks: LineChunk[] = [];
  let lineStart = 0;

  for (let i = 0; i < rawLines.length; i++) {
    const lineText = rawLines[i];
    const lineEnd = lineStart + lineText.length;

    const lineMatches: LineMatch[] = [];
    for (const match of matches) {
      if (match.end <= lineStart || match.start >= lineEnd) {
        continue;
      }
      const relStart = Math.max(0, match.start - lineStart);
      const relEnd = Math.min(lineText.length, match.end - lineStart);
      if (relEnd > relStart) {
        lineMatches.push({
          match,
          relStart,
          relEnd,
          matchKey: `${match.type}-${match.start}-${match.end}`,
        });
      }
    }

    chunks.push({
      lineNumber: i + 1,
      text: lineText,
      lineMatches,
    });

    lineStart = lineEnd + 1;
  }

  return chunks;
}

function renderSourceLine(
  line: LineChunk,
  activeMatchKey: string | null,
): ReactNode[] {
  if (line.lineMatches.length === 0) {
    return [line.text || ' '];
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const item of line.lineMatches) {
    if (item.relStart > cursor) {
      nodes.push(line.text.slice(cursor, item.relStart));
    }

    const meta = PII_TYPE_META[item.match.type];
    const styles = getRawMarkStyle(item.match.type);
    const isFocused = activeMatchKey === item.matchKey;

    nodes.push(
      <mark
        key={`src-${item.matchKey}-${item.relStart}`}
        data-match-key={item.matchKey}
        title={`${meta.label} (${item.match.type}) -> ${item.match.replacement}`}
        aria-label={`${meta.label} detected: ${item.match.value}`}
        className={`inline-flex items-baseline gap-1 rounded px-1.5 py-0.5 mx-0.5 font-semibold border align-baseline transition-shadow ${styles.wrapper} ${
          isFocused
            ? 'ring-2 ring-amber-300 shadow-[0_0_14px_rgba(255,210,63,0.45)]'
            : ''
        }`}
      >
        <span>{line.text.slice(item.relStart, item.relEnd)}</span>
        <span
          className={`rounded px-1 py-0.2 text-[9px] font-bold uppercase tracking-wider ${styles.badge}`}
        >
          {meta.shortLabel}
        </span>
      </mark>,
    );

    cursor = item.relEnd;
  }

  if (cursor < line.text.length) {
    nodes.push(line.text.slice(cursor));
  }

  return nodes;
}

function renderLedgerLine(
  line: LineChunk,
  mode: RedactionMode,
  activeMatchKey: string | null,
): ReactNode[] {
  if (line.lineMatches.length === 0) {
    return [line.text || ' '];
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const item of line.lineMatches) {
    if (item.relStart > cursor) {
      nodes.push(line.text.slice(cursor, item.relStart));
    }

    const meta = PII_TYPE_META[item.match.type];
    const isFocused = activeMatchKey === item.matchKey;
    const tokenStyle =
      mode === 'partial'
        ? 'bg-amber-400/20 text-amber-200 border-amber-400/55'
        : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/55';

    nodes.push(
      <mark
        key={`ledger-${item.matchKey}-${item.relStart}`}
        title={`Redacted ${meta.label} (${mode})`}
        aria-label={`Redacted ${meta.label}: ${item.match.replacement}`}
        className={`inline-block rounded px-1.5 py-0.5 font-semibold border transition-shadow ${tokenStyle} ${
          isFocused ? 'ring-2 ring-amber-300' : ''
        }`}
      >
        {item.match.replacement}
      </mark>,
    );

    cursor = item.relEnd;
  }

  if (cursor < line.text.length) {
    nodes.push(line.text.slice(cursor));
  }

  return nodes;
}

export function DiffViewer({
  rawText,
  sanitizedText,
  matches,
  mode,
  onRawTextChange,
}: DiffViewerProps) {
  const [sourceTab, setSourceTab] = useState<'stream' | 'editor'>('stream');
  const [activeMatchKey, setActiveMatchKey] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const streamRef = useRef<HTMLDivElement | null>(null);

  const lines = useMemo(
    () => splitTextIntoLines(rawText, matches),
    [rawText, matches],
  );

  const modifiedLineCount = useMemo(
    () => lines.filter((line) => line.lineMatches.length > 0).length,
    [lines],
  );

  const switchToEditor = () => {
    setSourceTab('editor');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleInspectMatch = (match: PIIMatch) => {
    const key = `${match.type}-${match.start}-${match.end}`;
    setActiveMatchKey(key);

    if (sourceTab === 'editor') {
      const textarea = textareaRef.current;
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(match.start, match.end);
      }
      return;
    }

    const marks = streamRef.current?.querySelectorAll('mark[data-match-key]');
    if (!marks) return;
    for (const el of marks) {
      if (el.getAttribute('data-match-key') === key) {
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        break;
      }
    }
  };

  return (
    <section
      aria-label="Stacked raw payload stage and shielded output ledger"
      className="space-y-3"
    >
      {/* Stage 1 (Top): Raw Payload Stage (INPUT) */}
      <div className="bg-[#07090f]/90 backdrop-blur-md border border-amber-400/30 rounded-xl overflow-hidden shadow-[inset_0_1px_0_rgba(251,191,36,0.12),0_12px_32px_rgba(0,0,0,0.65)]">
        <div className="px-4 py-2.5 border-b border-amber-400/15 bg-[#090d16] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-amber-400/15 border border-amber-400/45 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
              INPUT
            </span>
            <ShieldAlert
              className="h-4 w-4 text-rose-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">Raw Payload Stage</h2>
            <span
              aria-live="polite"
              className="rounded-full bg-rose-500/15 border border-rose-400/45 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-200 tabular-nums"
            >
              {matches.length} flagged
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Raw payload view mode"
            className="inline-flex rounded-lg bg-[#04060b] p-0.5 border border-amber-400/25"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'stream'}
              aria-label="Annotated Stream view"
              onClick={() => setSourceTab('stream')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                sourceTab === 'stream'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/50'
                  : 'text-slate-300 hover:text-amber-100'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Annotated Stream</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'editor'}
              aria-label="Direct Editor view"
              onClick={switchToEditor}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                sourceTab === 'editor'
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/50'
                  : 'text-slate-300 hover:text-amber-100'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Direct Editor</span>
            </button>
          </div>
        </div>

        {/* Inline Findings Strip (wraps cleanly without horizontal overflow) */}
        <div
          aria-label="Inline PII findings strip"
          className="px-4 py-2 border-b border-white/10 bg-[#050811] flex flex-wrap items-center gap-1.5 max-w-full overflow-hidden"
        >
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            Findings:
          </span>
          {matches.length === 0 ? (
            <span className="font-mono text-[11px] text-slate-400">
              No validated PII detected in payload
            </span>
          ) : (
            matches.map((match) => {
              const key = `${match.type}-${match.start}-${match.end}`;
              const meta = PII_TYPE_META[match.type];
              const styles = getRawMarkStyle(match.type);
              const isSelected = activeMatchKey === key;

              return (
                <button
                  key={`chip-${key}`}
                  type="button"
                  onClick={() => handleInspectMatch(match)}
                  aria-label={`Inspect ${meta.label} finding ${match.value}`}
                  title={`${meta.label}: ${match.value} -> ${match.replacement}`}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold max-w-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${styles.chip} ${
                    isSelected ? 'ring-1 ring-amber-300' : ''
                  }`}
                >
                  <span className="font-bold shrink-0">{meta.shortLabel}</span>
                  <span className="max-w-[130px] truncate opacity-90">
                    {match.value}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Input Stage Body */}
        {sourceTab === 'editor' ? (
          <textarea
            ref={textareaRef}
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            aria-label="Raw payload direct editor"
            placeholder="Paste text containing emails, phone numbers, Aadhaar, PAN, IP addresses, or credit cards..."
            spellCheck={false}
            className="w-full min-h-[230px] p-4 font-mono text-sm leading-relaxed text-ink bg-[#050912] placeholder:text-slate-500 resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
          />
        ) : (
          <div
            ref={streamRef}
            onDoubleClick={switchToEditor}
            aria-label="Annotated line-numbered raw payload stream (double-click or switch to Direct Editor to edit)"
            className="min-h-[230px] py-3 px-2 font-mono text-xs sm:text-sm leading-relaxed text-slate-100 bg-[#050912]"
          >
            {lines.length === 0 ? (
              <p className="px-3 py-2 text-slate-400">
                Paste text, choose a preset, or upload a .txt / .csv file to inspect detected PII...
              </p>
            ) : (
              <div className="space-y-0.5">
                {lines.map((line) => (
                  <div
                    key={`src-line-${line.lineNumber}`}
                    className={`flex items-start gap-3 px-2 py-0.5 rounded ${
                      line.lineMatches.length > 0 ? 'bg-rose-500/[0.04]' : ''
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 select-none text-right text-[11px] text-slate-500 tabular-nums pt-0.5"
                    >
                      {line.lineNumber}
                    </span>
                    <div className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                      {renderSourceLine(line, activeMatchKey)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Asymmetric Pipeline Connector */}
      <div className="flex items-center justify-between px-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/35 to-emerald-400/40" />
        <div className="mx-3 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-[#090d16]/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
          <ArrowDown className="h-3 w-3 text-emerald-400" aria-hidden="true" />
          <span>KarnKavach Shield Transform &bull; {mode}</span>
        </div>
        <div className="h-px flex-1 bg-gradient-to-r from-emerald-400/40 via-amber-400/35 to-transparent" />
      </div>

      {/* Stage 2 (Bottom): Shielded Output Stage (OUTPUT) */}
      <div className="border border-amber-400/35 bg-[#090d16]/90 backdrop-blur-md rounded-xl overflow-hidden shadow-[0_0_32px_rgba(245,158,11,0.1)]">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-amber-400/80 via-emerald-400/80 to-amber-400/60"
        />

        <div className="px-4 py-2.5 border-b border-amber-400/20 bg-[#0B101B] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-amber-400/15 border border-amber-400/45 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
              OUTPUT
            </span>
            <Lock
              className="h-4 w-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Shielded Output Stage
            </h2>
          </div>

          <span
            aria-live="polite"
            className="rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 tabular-nums"
          >
            {sanitizedText.length > 0
              ? `${modifiedLineCount} lines shielded • safe ledger`
              : 'EMPTY LEDGER'}
          </span>
        </div>

        <div
          aria-label="Shielded sanitized output ledger"
          aria-live="polite"
          className="min-h-[230px] py-3 px-2 font-mono text-xs sm:text-sm leading-relaxed text-slate-100"
        >
          {lines.length === 0 ? (
            <p className="px-3 py-2 text-slate-400">
              Sanitized output ledger will appear here line-by-line...
            </p>
          ) : (
            <div className="space-y-0.5">
              {lines.map((line) => {
                const isRedacted = line.lineMatches.length > 0;
                return (
                  <div
                    key={`out-line-${line.lineNumber}`}
                    className={`flex items-start gap-2.5 px-2 py-0.5 rounded ${
                      isRedacted
                        ? 'bg-emerald-500/[0.06] border-l-2 border-amber-400/70'
                        : 'border-l-2 border-transparent'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 select-none text-right text-[11px] text-slate-500 tabular-nums pt-0.5"
                    >
                      {line.lineNumber}
                    </span>
                    <span
                      title={isRedacted ? 'Redacted line' : undefined}
                      aria-label={isRedacted ? 'Redacted line' : undefined}
                      className={`w-3 shrink-0 select-none text-center font-bold pt-0.5 ${
                        isRedacted ? 'text-emerald-400' : 'text-transparent'
                      }`}
                    >
                      &bull;
                    </span>
                    <div className="min-w-0 flex-1 whitespace-pre-wrap break-words">
                      {renderLedgerLine(line, mode, activeMatchKey)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
