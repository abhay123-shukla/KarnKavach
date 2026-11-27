import {
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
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

const REDACTION_MODES: readonly {
  id: RedactionMode;
  label: string;
  example: string;
}[] = [
  { id: 'full', label: 'Full', example: '[REDACTED]' },
  { id: 'partial', label: 'Partial', example: 'XXXX-1234' },
  { id: 'pseudonymize', label: 'Pseudonymize', example: 'EMAIL_01' },
];

const MAGNETIC_BTN_BASE =
  'transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#070D19]';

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
    const totalEntities = Object.values(result.counts).reduce(
      (sum, count) => sum + count,
      0,
    );

    const auditReport = {
      tool: 'KarnKavach (100% Client-Side)',
      generatedAt: new Date().toISOString(),
      redactionMode: mode,
      processingTimeMs: Number(result.processingTimeMs.toFixed(3)),
      enabledTypes: Array.from(enabledTypes),
      totalEntitiesDetected: totalEntities,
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
      aria-label="Sanitization controls and export actions"
      className="bg-[#070D19]/80 backdrop-blur-md border border-white/10 rounded-2xl shadow-cyber p-4 sm:p-5 space-y-4"
    >
      {/* Row 1: Sample Presets + Local Upload & Clear */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            Presets:
          </span>
          {SAMPLE_DATASETS.map((sample) => {
            const isActive = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                aria-label={`Load ${sample.label} sample`}
                aria-pressed={isActive}
                onClick={() => onSelectSample(sample.id, sample.content)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${MAGNETIC_BTN_BASE} ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/70 shadow-[0_0_16px_rgba(16,185,129,0.28)]'
                    : 'bg-[#060B16] text-slate-200 border-white/10 hover:border-cyan-400/60 hover:text-cyan-200 hover:shadow-[0_0_14px_rgba(6,182,212,0.2)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{sample.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`inline-flex items-center rounded-xl border border-dashed transition-all duration-200 ${
              isDragging
                ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_16px_rgba(6,182,212,0.28)]'
                : 'border-white/20 bg-[#060B16] hover:border-emerald-400/60'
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-emerald-300 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Upload className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>
                {sourceFileName
                  ? `Loaded: ${sourceFileName}`
                  : 'Upload .txt / .csv'}
              </span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Clear input text"
            onClick={onClear}
            disabled={!hasText}
            className={`inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#060B16] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-rose-400/70 hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${MAGNETIC_BTN_BASE}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs font-medium text-rose-300">
          {uploadError}
        </p>
      )}

      {/* Row 2: Redaction Mode Segmented Toggle + 1-Click Export */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="space-y-1.5">
          <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Redaction Mode
          </span>
          <div
            role="radiogroup"
            aria-label="Select redaction mode"
            className="inline-flex flex-wrap rounded-xl bg-[#060B16] p-1 border border-white/10 gap-1"
          >
            {REDACTION_MODES.map((item) => {
              const selected = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`${item.label} mode (${item.example})`}
                  onClick={() => onModeChange(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    selected
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/60 shadow-[0_0_14px_rgba(16,185,129,0.22)]'
                      : 'text-slate-300 border border-transparent hover:text-cyan-200 hover:border-cyan-500/35'
                  }`}
                >
                  <span>{item.label}</span>
                  <code
                    className={`rounded px-1.5 py-0.5 text-[11px] font-mono ${
                      selected
                        ? 'bg-emerald-500/25 text-emerald-100'
                        : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    {item.example}
                  </code>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Copy sanitized output"
            onClick={handleCopyOutput}
            disabled={!hasText}
            className={`inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.3)] hover:bg-emerald-400 hover:shadow-[0_0_24px_rgba(16,185,129,0.45)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${MAGNETIC_BTN_BASE}`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied!</span>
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
            className={`inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#060B16] px-3.5 py-2 text-xs font-semibold text-ink hover:border-cyan-400/70 hover:text-cyan-200 hover:shadow-[0_0_16px_rgba(6,182,212,0.22)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${MAGNETIC_BTN_BASE}`}
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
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
            className={`inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#060B16] px-3.5 py-2 text-xs font-semibold text-ink hover:border-emerald-400/70 hover:text-emerald-200 hover:shadow-[0_0_16px_rgba(16,185,129,0.22)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${MAGNETIC_BTN_BASE}`}
          >
            <FileJson className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Audit JSON</span>
          </button>
        </div>
      </div>

      {/* Row 3: Entity Filter Toggles */}
      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
          Filters:
        </span>
        {ALL_PII_TYPES.map((type) => {
          const meta = PII_TYPE_META[type];
          const checked = enabledTypes.has(type);
          const count = result.counts[type];
          return (
            <label
              key={type}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer select-none transition-all duration-200 focus-within:ring-2 focus-within:ring-emerald-400 ${
                checked
                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/55 hover:border-emerald-300'
                  : 'bg-[#060B16] text-slate-400 border-white/10 hover:border-cyan-400/45 hover:text-slate-200'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                aria-label={`Toggle ${meta.label} detection`}
                onChange={() => onToggleType(type)}
                className="sr-only"
              />
              <span>{meta.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold tabular-nums ${
                  checked
                    ? 'bg-emerald-400/20 text-emerald-100'
                    : 'bg-white/10 text-slate-400'
                }`}
              >
                {count}
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
