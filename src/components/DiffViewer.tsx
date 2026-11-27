import { Eye, Pencil, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import {
  PII_TYPE_META,
  type PIIMatch,
  type PIIType,
  type RedactionMode,
} from '../engine/patterns';
import { CyberTiltCard } from './CyberTiltCard';

interface DiffViewerProps {
  rawText: string;
  sanitizedText: string;
  matches: PIIMatch[];
  mode: RedactionMode;
  onRawTextChange: (nextText: string) => void;
}

function getRawMarkStyle(type: PIIType): {
  wrapper: string;
  badge: string;
} {
  if (type === 'CREDIT_CARD' || type === 'AADHAAR' || type === 'PAN') {
    return {
      wrapper: 'bg-rose-500/20 text-rose-100 border-rose-400/60',
      badge: 'bg-rose-400 text-slate-950',
    };
  }
  if (type === 'IP_ADDRESS') {
    return {
      wrapper: 'bg-cyan-500/20 text-cyan-100 border-cyan-400/60',
      badge: 'bg-cyan-400 text-slate-950',
    };
  }
  return {
    wrapper: 'bg-amber-500/20 text-amber-100 border-amber-400/60',
    badge: 'bg-amber-400 text-slate-950',
  };
}

function renderHighlightedRaw(text: string, matches: PIIMatch[]): ReactNode[] {
  if (!text) {
    return [
      <span key="empty-raw" className="text-slate-400">
        Paste text, load a preset, or upload a .txt / .csv file to inspect detected PII...
      </span>,
    ];
  }

  if (matches.length === 0) {
    return [text];
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      nodes.push(text.slice(cursor, match.start));
    }

    const meta = PII_TYPE_META[match.type];
    const styles = getRawMarkStyle(match.type);

    nodes.push(
      <mark
        key={`raw-${match.type}-${match.start}-${match.end}`}
        title={`${meta.label} (${match.type}) -> ${match.replacement}`}
        aria-label={`${meta.label} detected: ${match.value}`}
        className={`inline-flex items-baseline gap-1 rounded px-1.5 py-0.5 mx-0.5 font-semibold border align-baseline ${styles.wrapper}`}
      >
        <span>{match.value}</span>
        <span
          className={`rounded px-1 py-0.2 text-[10px] font-bold uppercase tracking-wider ${styles.badge}`}
        >
          {meta.shortLabel}
        </span>
      </mark>,
    );

    cursor = match.end;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function renderHighlightedSanitized(
  rawText: string,
  matches: PIIMatch[],
  mode: RedactionMode,
): ReactNode[] {
  if (!rawText) {
    return [
      <span key="empty-sanitized" className="text-slate-400">
        Sanitized output will appear here in real time...
      </span>,
    ];
  }

  if (matches.length === 0) {
    return [rawText];
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of matches) {
    if (match.start > cursor) {
      nodes.push(rawText.slice(cursor, match.start));
    }

    const meta = PII_TYPE_META[match.type];
    const badgeClass =
      mode === 'partial'
        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
        : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/55 shadow-[0_0_10px_rgba(16,185,129,0.2)]';

    nodes.push(
      <mark
        key={`sanitized-${match.type}-${match.start}-${match.end}`}
        title={`Redacted ${meta.label} (${mode})`}
        aria-label={`Redacted ${meta.label}: ${match.replacement}`}
        className={`inline-block rounded px-1.5 py-0.5 font-semibold border ${badgeClass}`}
      >
        {match.replacement}
      </mark>,
    );

    cursor = match.end;
  }

  if (cursor < rawText.length) {
    nodes.push(rawText.slice(cursor));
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
  const [leftView, setLeftView] = useState<'preview' | 'edit'>('preview');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const switchToEdit = () => {
    setLeftView('edit');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  return (
    <section
      aria-label="Side-by-side raw input and sanitized output diff"
      className="grid grid-cols-1 lg:grid-cols-2 gap-5"
    >
      {/* Left Panel: Raw Input & Live Detection */}
      <CyberTiltCard
        maxTilt={2}
        className="bg-[#060B16]/90 border border-white/10 shadow-cyber hover:border-emerald-400/40"
      >
        <div className="px-4 py-3 border-b border-white/10 bg-[#070D19]/85 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert
              className="h-4 w-4 text-rose-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Raw Input &amp; Live Detection
            </h2>
            <span
              className="rounded-full bg-rose-500/15 border border-rose-400/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-200 tabular-nums"
              aria-live="polite"
            >
              {matches.length} flagged
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Raw input view mode"
            className="inline-flex rounded-lg bg-[#03060E]/80 p-0.5 border border-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={leftView === 'preview'}
              aria-label="Show highlighted PII preview"
              onClick={() => setLeftView('preview')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                leftView === 'preview'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                  : 'text-slate-300 hover:text-cyan-200'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Highlighted</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={leftView === 'edit'}
              aria-label="Edit raw input text"
              onClick={switchToEdit}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                leftView === 'edit'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                  : 'text-slate-300 hover:text-cyan-200'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Raw</span>
            </button>
          </div>
        </div>

        {leftView === 'edit' ? (
          <textarea
            ref={textareaRef}
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            aria-label="Raw input text editor"
            placeholder="Paste text containing emails, phone numbers, Aadhaar, PAN, IP addresses, or credit cards..."
            spellCheck={false}
            className="w-full min-h-[380px] flex-1 p-5 font-mono text-sm leading-relaxed text-ink bg-[#060B16]/90 placeholder:text-slate-500 resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
          />
        ) : (
          <div
            onDoubleClick={switchToEdit}
            aria-label="Highlighted PII preview (switch to Edit Raw or double-click to edit)"
            className="min-h-[380px] flex-1 p-5 font-mono text-sm leading-relaxed text-slate-100 whitespace-pre-wrap break-words bg-[#060B16]/90"
          >
            {renderHighlightedRaw(rawText, matches)}
          </div>
        )}
      </CyberTiltCard>

      {/* Right Panel: Sanitized Output */}
      <CyberTiltCard
        maxTilt={2}
        className="bg-[#060B16]/90 border border-white/10 shadow-cyber hover:border-emerald-400/40"
      >
        <div className="px-4 py-3 border-b border-white/10 bg-[#070D19]/85 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">Sanitized Output</h2>
          </div>

          <span className="inline-flex items-center rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold">
            {sanitizedText.length > 0 ? 'READY FOR SAFE EXPORT' : 'EMPTY'}
          </span>
        </div>

        <pre
          aria-label="Sanitized output preview"
          aria-live="polite"
          className="min-h-[380px] flex-1 p-5 font-mono text-sm leading-relaxed text-slate-100 whitespace-pre-wrap break-words bg-[#060B16]/90 m-0"
        >
          {renderHighlightedSanitized(rawText, matches, mode)}
        </pre>
      </CyberTiltCard>
    </section>
  );
}
