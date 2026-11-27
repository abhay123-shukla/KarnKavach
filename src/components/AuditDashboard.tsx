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
    badge: 'bg-[#173a2b]/70 text-[#dff7ea] border-[#3b9e6e]/60',
    barWidth: 'w-1/4',
    barColor: 'bg-[#49b675]',
  },
  Medium: {
    badge: 'bg-[#4e3812]/70 text-[#fdf3d7] border-[#d4af37]/60',
    barWidth: 'w-2/4',
    barColor: 'bg-[#d4af37]',
  },
  High: {
    badge: 'bg-[#5a2f12]/70 text-[#fde9d7] border-[#d97706]/60',
    barWidth: 'w-3/4',
    barColor: 'bg-[#d97706]',
  },
  Critical: {
    badge: 'bg-[#5a1d24]/70 text-[#fde8ea] border-[#c2545d]/65',
    barWidth: 'w-full',
    barColor: 'bg-[#c2545d]',
  },
};

function getEntityAccent(type: PIIType): {
  text: string;
  bar: string;
} {
  if (type === 'CREDIT_CARD' || type === 'AADHAAR' || type === 'PAN') {
    return { text: 'text-[#e68a91]', bar: 'bg-[#c2545d]' };
  }
  if (type === 'IP_ADDRESS') {
    return { text: 'text-[#62c98d]', bar: 'bg-[#3b9e6e]' };
  }
  return { text: 'text-[#e5c158]', bar: 'bg-[#d4af37]' };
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
        <CyberTiltCard maxTilt={5} className="p-5 hover:border-[#d4af37]/60">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#b9a78c]">
            <span>Total PII Found</span>
            <ShieldAlert className="h-4 w-4 text-[#d96b74]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-[#f5ebd6] tabular-nums">
            {totalDetected}
          </p>
          <p className="mt-1 text-xs text-[#b9a78c]">
            Validated spans across active filters
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-[#d4af37]/60">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#b9a78c]">
            <span>Scan Speed</span>
            <Gauge className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-[#e5c158] tabular-nums">
            {formattedSpeed}
          </p>
          <p className="mt-1 text-xs text-[#b9a78c]">
            In-memory client-side execution
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-[#d4af37]/60">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#b9a78c]">
            <span>Active Mode</span>
            <Layers className="h-4 w-4 text-[#49b675]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold text-[#dff7ea]">
            {modeLabel}
          </p>
          <p className="mt-1 text-xs text-[#b9a78c]">
            Deterministic single-pass masking
          </p>
        </CyberTiltCard>

        <CyberTiltCard maxTilt={5} className="p-5 hover:border-[#d4af37]/60">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#b9a78c]">
            <span>Luhn Validated</span>
            <ShieldCheck
              className="h-4 w-4 text-[#49b675]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-display text-4xl font-extrabold text-[#f5ebd6] tabular-nums">
            {counts.CREDIT_CARD}
          </p>
          <p className="mt-1 text-xs text-[#b9a78c]">
            Mod-10 checksum verified cards
          </p>
        </CyberTiltCard>
      </div>

      {/* Per-Entity Breakdown Bars */}
      <div className="cyber-glass rounded-2xl shadow-cyber p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#f5ebd6]">
              Per-Entity Detection Breakdown
            </h2>
            <p className="text-xs text-[#b9a78c]">
              Proportional distribution across all 6 validated PII categories.
            </p>
          </div>
          <span className="font-mono text-xs text-[#d4af37]">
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
                className="rounded-xl bg-[#140d0b]/90 border border-[#d4af37]/25 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#f5ebd6]">
                      {meta.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase ${accent.text}`}
                    >
                      {meta.shortLabel}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#f5ebd6] tabular-nums">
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
                className="h-4 w-4 text-[#d4af37] shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-[#f5ebd6]">
                Consistent Pseudonymization Map
              </h3>
            </div>
            <span className="font-mono text-xs text-[#d6c5a9] tabular-nums">
              {pseudonymEntries.length}{' '}
              {pseudonymEntries.length === 1 ? 'token' : 'tokens'}
            </span>
          </div>

          {mode !== 'pseudonymize' ? (
            <div className="rounded-xl border border-dashed border-[#d4af37]/30 bg-[#140d0b] p-6 text-center space-y-3">
              <p className="text-xs sm:text-sm text-[#d6c5a9]">
                Mapping table is generated in{' '}
                <strong className="text-[#d4af37]">Pseudonymize</strong> mode.
              </p>
              {onChangeMode && (
                <button
                  type="button"
                  onClick={() => onChangeMode('pseudonymize')}
                  aria-label="Switch to Consistent Pseudonymization mode"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#241410] border border-[#d4af37]/55 px-4 py-1.5 text-xs font-semibold text-[#f5ebd6] hover:border-[#d4af37] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37]"
                >
                  Switch to Pseudonymize Mode
                </button>
              )}
            </div>
          ) : pseudonymEntries.length === 0 ? (
            <p className="text-xs text-[#b9a78c] py-6 text-center border border-dashed border-[#d4af37]/30 rounded-xl bg-[#140d0b]">
              No PII entities currently mapped. Load a sample or paste text in Sanitizer Studio.
            </p>
          ) : (
            <div className="overflow-x-auto border border-[#d4af37]/30 rounded-xl bg-[#140d0b]">
              <table className="min-w-full divide-y divide-[#d4af37]/20 text-left text-xs">
                <thead className="bg-[#241410] text-[#e8cf7d] font-semibold">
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
                      <td className="px-3.5 py-2.5 text-[#f5ebd6] break-all">
                        {original}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className="inline-flex rounded bg-[#173a2b]/65 text-[#dff7ea] border border-[#3b9e6e]/55 px-2 py-0.5 font-semibold">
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
                className="h-4 w-4 text-[#d4af37] shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-bold text-[#f5ebd6]">
                KarnKavach &bull; DPDP Act / GDPR Compliance Advisor
              </h3>
            </div>

            <button
              type="button"
              aria-label="Analyze risk with Gemini AI using metadata only"
              onClick={handleAnalyzeRisk}
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#e5c158] to-[#c59b27] px-4 py-2 text-xs font-bold text-[#140d0b] shadow-[0_6px_20px_rgba(212,175,55,0.3)] hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] focus-visible:ring-offset-1 focus-visible:ring-offset-[#1c1411]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {isAnalyzing
                  ? 'Analyzing Counts...'
                  : 'Analyze Risk with Gemini AI (Metadata Only)'}
              </span>
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#173a2b]/45 border border-[#3b9e6e]/45 px-3.5 py-2.5 text-xs text-[#dff7ea]">
            <ShieldCheck
              className="h-4 w-4 text-[#49b675] shrink-0 mt-0.5"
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
                    <span className="text-[11px] font-medium text-[#e5c158]">
                      Counts changed &mdash; re-analyze
                    </span>
                  )}
                </div>

                <span className="font-mono text-[11px] text-[#d4af37]">
                  {advice.source === 'gemini'
                    ? 'Gemini 2.5 Flash • Metadata'
                    : 'Local Heuristic • Offline'}
                </span>
              </div>

              {/* Risk Gauge Bar */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-[#b9a78c]">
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

              <p className="text-xs sm:text-sm text-[#f5ebd6] leading-relaxed">
                {advice.summary}
              </p>

              <ol className="space-y-2 list-decimal list-inside text-xs sm:text-sm text-[#e7dac2]">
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
            <p className="text-xs sm:text-sm text-[#d6c5a9]">
              Click{' '}
              <strong className="text-[#e5c158]">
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
