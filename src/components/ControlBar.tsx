import {
  Check,
  Copy,
  Download,
  FileJson,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import {
  ALL_PII_TYPES,
  PII_TYPE_META,
  type PIIType,
  type RedactionMode,
  type RedactionResult,
} from '../engine/patterns';
import { sanitizeCsvDocument } from '../engine/redactor';
import { SAMPLE_DATASETS } from '../engine/samples';

interface ControlBarProps {
  activeSampleId: string | null;
  sourceFileName: string | null;
  mode: RedactionMode;
  enabledTypes: Set<PIIType>;
  result: RedactionResult;
  hasText: boolean;
  onSelectSample: (sampleId: string, content: string) => void;
  onUploadFile: (fileName: string, content: string) => void;
  onClear: () => void;
  onModeChange: (mode: RedactionMode) => void;
  onToggleType: (type: PIIType) => void;
}

const POLICIES: readonly { id: RedactionMode; label: string }[] = [
  { id: 'full', label: 'Full' },
  { id: 'partial', label: 'Partial' },
  { id: 'pseudonymize', label: 'Pseudonymize' },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#07090f]';

function triggerDownload(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ControlBar({
  activeSampleId,
  sourceFileName,
  mode,
  enabledTypes,
  result,
  hasText,
  onSelectSample,
  onUploadFile,
  onClear,
  onModeChange,
  onToggleType,
}: ControlBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const totalFlagged = ALL_PII_TYPES.reduce(
    (sum, type) => sum + result.counts[type],
    0,
  );

  const handleFileRead = (file: File | undefined) => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.txt') && !lowerName.endsWith('.csv')) {
      setUploadError('Please upload a .txt or .csv file.');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadFile(file.name, reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file.');
    };
    reader.readAsText(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileRead(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileRead(e.dataTransfer.files?.[0]);
  };

  const handleCopyOutput = async () => {
    if (!hasText) return;
    try {
      await navigator.clipboard.writeText(result.sanitizedText);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSanitized = () => {
    if (!hasText) return;
    const isCsv = sourceFileName?.toLowerCase().endsWith('.csv') ?? false;
    const baseName = sourceFileName
      ? sourceFileName.replace(/\.(txt|csv)$/i, '')
      : activeSampleId ?? 'karnkavach-output';

    if (isCsv) {
      const safeCsv = sanitizeCsvDocument(result.sanitizedText);
      triggerDownload(
        safeCsv,
        `${baseName}-sanitized.csv`,
        'text/csv;charset=utf-8',
      );
      return;
    }

    triggerDownload(
      result.sanitizedText,
      `${baseName}-sanitized.txt`,
      'text/plain;charset=utf-8',
    );
  };

  const handleDownloadAuditReport = () => {
    const auditReport = {
      tool: 'KarnKavach (100% Client-Side)',
      generatedAt: new Date().toISOString(),
      redactionMode: mode,
      processingTimeMs: Number(result.processingTimeMs.toFixed(3)),
      enabledTypes: Array.from(enabledTypes),
      totalEntitiesDetected: totalFlagged,
      countsByType: result.counts,
      redactions: result.matches.map((m) => ({
        type: m.type,
        start: m.start,
        end: m.end,
        replacement: m.replacement,
      })),
    };

    triggerDownload(
      JSON.stringify(auditReport, null, 2),
      'karnkavach-audit-report.json',
      'application/json;charset=utf-8',
    );
  };

  return (
    <section
      aria-label="Sanitization command ribbon"
      className="bg-[#07090f]/90 backdrop-blur-md border border-amber-400/35 rounded-xl px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(251,191,36,0.14),0_12px_32px_rgba(0,0,0,0.65)] space-y-2.5"
    >
      {/* Slim Horizontal Command Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Segmented Policy Bar */}
        <div
          role="radiogroup"
          aria-label="Select redaction policy"
          className="inline-flex items-center rounded-lg bg-[#04060b] p-0.5 border border-amber-400/25"
        >
          {POLICIES.map((policy) => {
            const selected = mode === policy.id;
            return (
              <button
                key={policy.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${policy.label} redaction mode`}
                onClick={() => onModeChange(policy.id)}
                className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${FOCUS_RING} ${
                  selected
                    ? 'bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.3)]'
                    : 'text-slate-300 hover:text-amber-200'
                }`}
              >
                {policy.label}
              </button>
            );
          })}
        </div>

        {/* Center: Compact Sample Switcher */}
        <div
          aria-label="Sample dataset presets"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#04060b] px-1.5 py-0.5 border border-white/10"
        >
          {SAMPLE_DATASETS.map((sample) => {
            const isActive = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                aria-label={`Load ${sample.label} sample`}
                aria-pressed={isActive}
                onClick={() => onSelectSample(sample.id, sample.content)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${FOCUS_RING} ${
                  isActive
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/60'
                    : 'text-slate-300 border border-transparent hover:text-amber-200'
                }`}
              >
                {sample.label}
              </button>
            );
          })}
        </div>

        {/* Right: Compact Action Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`inline-flex items-center rounded-lg border border-dashed transition-colors ${
              isDragging
                ? 'border-amber-400 bg-amber-400/15'
                : 'border-amber-400/35 bg-[#04060b] hover:border-amber-400/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.csv,text/plain,text/csv"
              aria-label="Upload .txt or .csv file locally"
              onChange={handleFileInputChange}
              className="sr-only"
            />
            <button
              type="button"
              aria-label="Upload .txt or .csv file"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-amber-200 rounded-lg ${FOCUS_RING}`}
            >
              <Upload className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>
                {sourceFileName ? sourceFileName : 'Upload .txt/.csv'}
              </span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Clear input text"
            onClick={onClear}
            disabled={!hasText}
            className={`inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#04060b] px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-rose-400/60 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            aria-label="Copy sanitized output"
            onClick={handleCopyOutput}
            disabled={!hasText}
            className={`inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label="Download sanitized file"
            onClick={handleDownloadSanitized}
            disabled={!hasText}
            className={`inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-[#04060b] px-2.5 py-1 text-xs font-semibold text-amber-100 hover:border-amber-400 hover:text-amber-200 disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
          >
            <Download className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>
              Download{' '}
              {sourceFileName?.toLowerCase().endsWith('.csv') ? '.csv' : '.txt'}
            </span>
          </button>

          <button
            type="button"
            aria-label="Download audit report JSON"
            onClick={handleDownloadAuditReport}
            disabled={!hasText}
            className={`inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-[#04060b] px-2.5 py-1 text-xs font-semibold text-emerald-100 hover:border-emerald-400 hover:text-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
          >
            <FileJson className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Audit JSON</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-rose-300">
          {uploadError}
        </p>
      )}

      {/* Thin Entity Filter Status Strip */}
      <div className="pt-2 border-t border-amber-400/15 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {ALL_PII_TYPES.map((type) => {
            const meta = PII_TYPE_META[type];
            const checked = enabledTypes.has(type);
            const count = result.counts[type];
            return (
              <label
                key={type}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold cursor-pointer select-none transition-colors focus-within:ring-2 focus-within:ring-amber-400 ${
                  checked
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/45'
                    : 'bg-[#04060b] text-slate-400 border-white/10 hover:text-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  aria-label={`Toggle ${meta.label} detection`}
                  onChange={() => onToggleType(type)}
                  className="sr-only"
                />
                <span>{meta.shortLabel}</span>
                <span
                  aria-live="polite"
                  className={`rounded px-1 text-[10px] font-bold tabular-nums ${
                    checked
                      ? 'bg-amber-400/20 text-amber-200'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </label>
            );
          })}
        </div>

        <span
          aria-live="polite"
          className="font-mono text-[11px] text-amber-200/80 tabular-nums"
        >
          {enabledTypes.size}/6 active &bull; {totalFlagged} flagged
        </span>
      </div>
    </section>
  );
}
