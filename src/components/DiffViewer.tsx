import { ArrowDown, Eye, Lock, Pencil, ShieldAlert } from 'lucide-react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
  PII_TYPE_META,
  type PIIMatch,
  type PIIType,
  type RedactionMode,
} from '../engine/patterns';
import type { TranslationBundle } from '../i18n/translations';

interface DiffViewerProps {
  t: TranslationBundle;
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
      wrapper: 'bg-[#5a1d24]/60 text-[#fde8ea] border-[#c2545d]/70',
      badge: 'bg-[#d96b74] text-[#140d0b]',
      chip: 'bg-[#5a1d24]/50 text-[#fde8ea] border-[#c2545d]/55 hover:border-[#e68a91]',
    };
  }
  if (type === 'IP_ADDRESS') {
    return {
      wrapper: 'bg-[#173a2b]/65 text-[#dff7ea] border-[#3b9e6e]/70',
      badge: 'bg-[#49b675] text-[#140d0b]',
      chip: 'bg-[#173a2b]/55 text-[#dff7ea] border-[#3b9e6e]/55 hover:border-[#62c98d]',
    };
  }
  return {
    wrapper: 'bg-[#4e3812]/60 text-[#fdf3d7] border-[#d4af37]/70',
    badge: 'bg-[#d4af37] text-[#140d0b]',
    chip: 'bg-[#4e3812]/55 text-[#fdf3d7] border-[#d4af37]/55 hover:border-[#e5c158]',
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
        className={`inline-flex items-baseline gap-1 rounded px-1.5 py-0.5 mx-0.5 font-semibold border align-baseline transition-shadow ${styles.wrapper} ${isFocused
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
        ? 'bg-[#4e3812]/55 text-[#f5ebd6] border-[#d4af37]/60'
        : 'bg-[#173a2b]/65 text-[#dff7ea] border-[#3b9e6e]/65';

    nodes.push(
      <mark
        key={`ledger-${item.matchKey}-${item.relStart}`}
        title={`Redacted ${meta.label} (${mode})`}
        aria-label={`Redacted ${meta.label}: ${item.match.replacement}`}
        className={`inline-block rounded px-1.5 py-0.5 font-semibold border transition-shadow ${tokenStyle} ${isFocused ? 'ring-2 ring-amber-300' : ''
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
  t,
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
      <div className="bg-[#1c1411]/92 backdrop-blur-md border border-[#d4af37]/35 rounded-xl overflow-hidden shadow-[inset_0_1px_0_rgba(245,235,214,0.12),0_12px_32px_rgba(0,0,0,0.65)]">
        <div className="px-4 py-2.5 border-b border-[#d4af37]/20 bg-[#241410] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-[#140d0b] border border-[#d4af37]/50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">
              {t.inputBadge}
            </span>
            <ShieldAlert
              className="h-4 w-4 text-[#d96b74] shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-[#f5ebd6]">
              {t.rawStageTitle}
            </h2>
            <span
              aria-live="polite"
              className="rounded-full bg-[#5a1d24]/55 border border-[#c2545d]/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#fde8ea] tabular-nums"
            >
              {matches.length} {t.flaggedLabel}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Raw payload view mode"
            className="inline-flex rounded-lg bg-[#140d0b] p-0.5 border border-[#d4af37]/30"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'stream'}
              aria-label={t.annotatedStream}
              onClick={() => setSourceTab('stream')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${sourceTab === 'stream'
                  ? 'bg-[#241410] text-[#f5ebd6] border border-[#d4af37]/55'
                  : 'text-[#d6c5a9] hover:text-[#f5ebd6]'
                }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.annotatedStream}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceTab === 'editor'}
              aria-label={t.directEditor}
              onClick={switchToEditor}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${sourceTab === 'editor'
                  ? 'bg-[#241410] text-[#f5ebd6] border border-[#d4af37]/55'
                  : 'text-[#d6c5a9] hover:text-[#f5ebd6]'
                }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.directEditor}</span>
            </button>
          </div>
        </div>

        {/* Inline Findings Strip (wraps cleanly without horizontal overflow) */}
        <div
          aria-label="Inline PII findings strip"
          className="px-4 py-2 border-b border-[#d4af37]/15 bg-[#160e0c] flex flex-wrap items-center gap-1.5 max-w-full overflow-hidden"
        >
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b9a78c] mr-1">
            {t.findingsLabel}:
          </span>
          {matches.length === 0 ? (
            <span className="font-mono text-[11px] text-[#b9a78c]">
              {t.noPiiDetected}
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
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold max-w-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${styles.chip} ${isSelected ? 'ring-1 ring-[#d4af37]' : ''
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
            dir="ltr"
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            aria-label="Raw payload direct editor"
            placeholder="Paste text containing emails, phone numbers, Aadhaar, PAN, IP addresses, or credit cards..."
            spellCheck={false}
            className="w-full min-h-[230px] p-4 font-mono text-sm leading-relaxed text-[#f5ebd6] bg-[#140d0b] placeholder:text-[#8f7d63] resize-y text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d4af37]"
          />
        ) : (
          <div
            ref={streamRef}
            dir="ltr"
            onDoubleClick={switchToEditor}
            aria-label="Annotated line-numbered raw payload stream (double-click or switch to Direct Editor to edit)"
            className="min-h-[230px] py-3 px-2 font-mono text-xs sm:text-sm leading-relaxed text-[#f5ebd6] bg-[#140d0b] text-left"
          >
            {lines.length === 0 ? (
              <p className="px-3 py-2 text-[#9f8f76]">
                Paste text, choose a preset, or upload a .txt / .csv file to inspect detected PII...
              </p>
            ) : (
              <div className="space-y-0.5">
                {lines.map((line) => (
                  <div
                    key={`src-line-${line.lineNumber}`}
                    className={`flex items-start gap-3 px-2 py-0.5 rounded ${line.lineMatches.length > 0 ? 'bg-[#5a1d24]/20' : ''
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 select-none text-right text-[11px] text-[#8f7d63] tabular-nums pt-0.5"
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
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/45 to-[#d4af37]/60" />
        <div className="mx-3 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#1c1411] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#e8cf7d]">
          <ArrowDown className="h-3 w-3 text-[#d4af37]" aria-hidden="true" />
          <span>KarnKavach Shield Transform &bull; {mode}</span>
        </div>
        <div className="h-px flex-1 bg-gradient-to-r from-[#d4af37]/60 via-[#d4af37]/45 to-transparent" />
      </div>

      {/* Stage 2 (Bottom): Shielded Output Stage (OUTPUT) */}
      <div className="border border-[#d4af37]/45 bg-[#1c1411]/94 backdrop-blur-md rounded-xl overflow-hidden shadow-[0_0_32px_rgba(212,175,55,0.12)]">
        <div
          aria-hidden="true"
          className="h-0.5 w-full bg-gradient-to-r from-[#c59b27] via-[#f5ebd6]/75 to-[#c59b27]"
        />

        <div className="px-4 py-2.5 border-b border-[#d4af37]/20 bg-[#241410] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-[#d4af37]/15 border border-[#d4af37]/50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#e8cf7d]">
              {t.outputBadge}
            </span>
            <Lock
              className="h-4 w-4 text-[#49b675] shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-[#f5ebd6]">
              {t.shieldedStageTitle}
            </h2>
          </div>

          <span
            aria-live="polite"
            className="rounded-full bg-[#173a2b]/65 border border-[#3b9e6e]/55 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#dff7ea] tabular-nums"
          >
            {sanitizedText.length > 0
              ? `${modifiedLineCount} ${t.linesShielded} • ${t.safeLedger}`
              : t.emptyLedger}
          </span>
        </div>

        <div
          dir="ltr"
          aria-label="Shielded sanitized output ledger"
          aria-live="polite"
          className="min-h-[230px] py-3 px-2 font-mono text-xs sm:text-sm leading-relaxed text-[#f5ebd6] bg-[#110b09] text-left"
        >
          {lines.length === 0 ? (
            <p className="px-3 py-2 text-[#9f8f76]">
              Sanitized output ledger will appear here line-by-line...
            </p>
          ) : (
            <div className="space-y-0.5">
              {lines.map((line) => {
                const isRedacted = line.lineMatches.length > 0;
                return (
                  <div
                    key={`out-line-${line.lineNumber}`}
                    className={`flex items-start gap-2.5 px-2 py-0.5 rounded ${isRedacted
                        ? 'bg-[#173a2b]/25 border-l-2 border-[#d4af37]'
                        : 'border-l-2 border-transparent'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-7 shrink-0 select-none text-right text-[11px] text-[#8f7d63] tabular-nums pt-0.5"
                    >
                      {line.lineNumber}
                    </span>
                    <span
                      title={isRedacted ? 'Redacted line' : undefined}
                      aria-label={isRedacted ? 'Redacted line' : undefined}
                      className={`w-3 shrink-0 select-none text-center font-bold pt-0.5 ${isRedacted ? 'text-[#d4af37]' : 'text-transparent'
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
