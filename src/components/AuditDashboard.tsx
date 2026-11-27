import {
  AlertTriangle,
  Gauge,
  KeyRound,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import {
  ALL_PII_TYPES,
  PII_TYPE_META,
  type PIIType,
  type RedactionMode,
} from '../engine/patterns';
import {
  getComplianceAdvice,
  type ComplianceAdvice,
  type RiskRating,
} from '../services/geminiAdvisor';
import { CyberTiltCard } from './CyberTiltCard';

interface AuditDashboardProps {
  counts: Record<PIIType, number>;
  mode: RedactionMode;
  processingTimeMs: number;
  pseudonymMap: Record<string, string>;
  onChangeMode?: (mode: RedactionMode) => void;
}

const RISK_META: Record<
  RiskRating,
  { badge: string; barWidth: string; barColor: string }
> = {
  Low: {
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
    barWidth: 'w-1/4',
    barColor: 'bg-emerald-400',
  },
  Medium: {
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    barWidth: 'w-2/4',
    barColor: 'bg-amber-400',
  },
  High: {
    badge: 'bg-orange-500/20 text-orange-200 border-orange-400/50',
    barWidth: 'w-3/4',
    barColor: 'bg-orange-400',
  },
  Critical: {
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/55',
    barWidth: 'w-full',
    barColor: 'bg-rose-500',
  },
};

function getEntityAccent(type: PIIType): {
  text: string;
  bar: string;
} {
  if (type === 'CREDIT_CARD' || type === 'AADHAAR' || type === 'PAN') {
    return { text: 'text-rose-300', bar: 'bg-rose-400' };
  }
  if (type === 'IP_ADDRESS') {
    return { text: 'text-cyan-300', bar: 'bg-cyan-400' };
  }
  return { text: 'text-amber-300', bar: 'bg-amber-400' };
}

export function AuditDashboard({
  counts,
  mode,
  processingTimeMs,
  pseudonymMap,
  onChangeMode,
}: AuditDashboardProps) {
  const [advice, setAdvice] = useState<ComplianceAdvice | null>(null);
  const [adviceSignature, setAdviceSignature] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const totalDetected = ALL_PII_TYPES.reduce(
    (sum, type) => sum + counts[type],
    0,
  );
  const maxEntityCount = Math.max(
    1,
    ...ALL_PII_TYPES.map((type) => counts[type]),
  );
  const pseudonymEntries = Object.entries(pseudonymMap);
  const currentSignature = `${mode}:${ALL_PII_TYPES.map((t) => counts[t]).join(',')}`;
  const isStale = advice !== null && adviceSignature !== currentSignature;

  const formattedSpeed =
    processingTimeMs < 0.1 ? '< 0.1 ms' : `${processingTimeMs.toFixed(1)} ms`;

  const modeLabel =
    mode === 'full'
      ? 'Full Mask'
      : mode === 'partial'
        ? 'Partial Mask'
        : 'Pseudonymize';

  const handleAnalyzeRisk = async () => {
    setIsAnalyzing(true);
    try {
      const nextAdvice = await getComplianceAdvice(counts, mode);
      setAdvice(nextAdvice);
      setAdviceSignature(currentSignature);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <section
      aria-label="KarnKavach audit analytics and compliance advisor"
      className="view-enter space-y-6"
    >
      {/* Top Large Typographic KPI Cards */}
      <div
        aria-live="polite"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <CyberTiltCard maxTilt={5} className="p-5 hover:border-emerald-400/50">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
            <span>Total PII Found</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-ink tabular-nums">
            {totalDetected}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Validated spans across active filters
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-cyan-400/50">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
            <span>Scan Speed</span>
            <Gauge className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-cyan-300 tabular-nums">
            {formattedSpeed}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            In-memory client-side execution
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-emerald-400/50">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
            <span>Active Mode</span>
            <Layers className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-emerald-300">
            {modeLabel}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Deterministic single-pass masking
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-emerald-400/50">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-slate-400">
            <span>Luhn Validated</span>
            <ShieldCheck
              className="h-4 w-4 text-emerald-400"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-ink tabular-nums">
            {counts.CREDIT_CARD}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Mod-10 checksum verified cards
          </p>
        </CyberTiltCard>
      </div>

      {/* Per-Entity Breakdown Bars */}
      <div className="cyber-glass rounded-2xl shadow-cyber p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Per-Entity Detection Breakdown
            </h2>
            <p className="text-xs text-slate-400">
              Proportional distribution across all 6 validated PII categories.
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-300">
            {totalDetected} total matches
          </span>
        </div>

        <div aria-live="polite" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_PII_TYPES.map((type) => {
            const meta = PII_TYPE_META[type];
            const count = counts[type];
            const pct = count === 0 ? 0 : Math.round((count / maxEntityCount) * 100);
            const accent = getEntityAccent(type);

            return (
              <div
                key={type}
                className="rounded-xl bg-[#060B16]/90 border border-white/10 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink">{meta.label}</span>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase ${accent.text}`}
                    >
                      {meta.shortLabel}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-ink tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pseudonymization Mapping Table + Metadata-Only Gemini Compliance Advisor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="cyber-glass rounded-2xl shadow-cyber p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound
                className="h-4 w-4 text-cyan-400 shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-ink">
                Consistent Pseudonymization Map
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-300 tabular-nums">
              {pseudonymEntries.length}{' '}
              {pseudonymEntries.length === 1 ? 'token' : 'tokens'}
            </span>
          </div>

          {mode !== 'pseudonymize' ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#060B16]/80 p-6 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-300">
                Mapping table is generated in{' '}
                <strong className="text-emerald-300">Pseudonymize</strong> mode.
              </p>
              {onChangeMode && (
                <button
                  type="button"
                  onClick={() => onChangeMode('pseudonymize')}
                  aria-label="Switch to Consistent Pseudonymization mode"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-4 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Switch to Pseudonymize Mode
                </button>
              )}
            </div>
          ) : pseudonymEntries.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center border border-dashed border-white/15 rounded-xl bg-[#060B16]/80">
              No PII entities currently mapped. Load a sample or paste text in Sanitizer Studio.
            </p>
          ) : (
            <div className="overflow-x-auto border border-white/10 rounded-xl bg-[#060B16]/90">
              <table className="min-w-full divide-y divide-white/10 text-left text-xs">
                <thead className="bg-[#070D19] text-slate-300 font-semibold">
                  <tr>
                    <th scope="col" className="px-3.5 py-2.5">
                      Original Token
                    </th>
                    <th scope="col" className="px-3.5 py-2.5">
                      Consistent Placeholder
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {pseudonymEntries.map(([original, token]) => (
                    <tr key={`${original}-${token}`}>
                      <td className="px-3.5 py-2.5 text-slate-200 break-all">
                        {original}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="inline-flex rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/45 px-2 py-0.5 font-semibold">
                          {token}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Metadata-Only Gemini Compliance Advisor */}
        <div className="cyber-glass rounded-2xl shadow-cyber p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 text-cyan-400 shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-ink">
                KarnKavach &bull; DPDP Act / GDPR Compliance Advisor
              </h3>
            </div>

            <button
              type="button"
              aria-label="Analyze risk with Gemini AI using metadata only"
              onClick={handleAnalyzeRisk}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-emerald-400 hover:-translate-y-0.5 hover:shadow-[0_0_26px_rgba(16,185,129,0.45)] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#070D19]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isAnalyzing
                  ? 'Analyzing Counts...'
                  : 'Analyze Risk with Gemini AI (Metadata Only)'}
              </span>
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3.5 py-2.5 text-xs text-emerald-200">
            <ShieldCheck
              className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p>
              Only numeric entity counts are sent&mdash;ZERO raw text or PII ever leaves your browser.
            </p>
          </div>

          {advice ? (
            <div className="space-y-3.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                      RISK_META[advice.riskRating].badge
                    }`}
                  >
                    {advice.riskRating === 'Critical' ||
                    advice.riskRating === 'High' ? (
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    )}
                    <span>Risk Rating: {advice.riskRating}</span>
                  </span>

                  {isStale && (
                    <span className="text-[11px] font-medium text-amber-300">
                      Counts changed &mdash; re-analyze
                    </span>
                  )}
                </div>

                <span className="font-mono text-[11px] text-cyan-300">
                  {advice.source === 'gemini'
                    ? 'Gemini 2.5 Flash • Metadata'
                    : 'Local Heuristic • Offline'}
                </span>
              </div>

              {/* Risk Gauge Bar */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                  <span>Critical</span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      RISK_META[advice.riskRating].barWidth
                    } ${RISK_META[advice.riskRating].barColor}`}
                  />
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {advice.summary}
              </p>

              <ol className="space-y-2 list-decimal list-inside text-xs sm:text-sm text-slate-200">
                {advice.recommendations.map((rec, index) => (
                  <li
                    key={`${index}-${rec.slice(0, 24)}`}
                    className="leading-relaxed"
                  >
                    {rec}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-slate-300">
              Click{' '}
              <strong className="text-emerald-300">
                Analyze Risk with Gemini AI (Metadata Only)
              </strong>{' '}
              to score aggregate entity counts against India DPDP Act 2023 and GDPR thresholds.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
