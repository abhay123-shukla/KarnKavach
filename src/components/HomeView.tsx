import { ArrowRight, Layers, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { CyberTiltCard } from './CyberTiltCard';
import { KarnKavachLogo } from './KarnKavachLogo';

interface HomeViewProps {
  onEnterStudio: () => void;
  onTrySample: () => void;
}

const FEATURE_CARDS = [
  {
    icon: ShieldCheck,
    accent: 'text-emerald-400',
    title: 'Luhn + 6 PII Patterns',
    description:
      'Validates credit cards via mod-10 Luhn, strict IPv4 octets, PAN, Aadhaar, Email, and Phone with zero false positives.',
  },
  {
    icon: Layers,
    accent: 'text-cyan-400',
    title: '3 Redaction Modes',
    description:
      'Switch instantaneously between Full Mask, context-preserving Partial Mask, and deterministic Pseudonymization.',
  },
  {
    icon: Lock,
    accent: 'text-emerald-400',
    title: 'Zero Network Leakage',
    description:
      '100% browser-side regex & FileReader processing with optional metadata-only Gemini DPDP/GDPR compliance insights.',
  },
] as const;

export function HomeView({ onEnterStudio, onTrySample }: HomeViewProps) {
  return (
    <section
      aria-label="KarnKavach hero showcase"
      className="view-enter min-h-[85vh] flex flex-col items-center justify-center text-center py-10 sm:py-14 space-y-10 sm:space-y-12"
    >
      <div className="space-y-6 sm:space-y-7 max-w-5xl w-full mx-auto px-2 sm:px-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 border border-amber-400/35 px-4 py-1.5 font-mono text-[11px] sm:text-xs font-semibold tracking-wider text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.16)]">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>ZERO-SERVER &bull; 100% CLIENT-SIDE PRIVACY ENGINE</span>
        </div>

        {/* Compliant accessible H1 paired with centerpiece golden logo */}
        <h1 className="sr-only">
          KarnKavach — Client-Side PII Data Sanitization Engine
        </h1>

        <div className="flex justify-center">
          <KarnKavachLogo variant="hero" />
        </div>

        <div className="space-y-2.5 max-w-2xl mx-auto">
          <p className="text-base sm:text-xl text-slate-200 leading-relaxed">
            Detect, checksum-validate, and redact sensitive PII directly in your browser with zero backend transmission.
          </p>
          <p className="font-mono text-xs sm:text-sm text-amber-300/90">
            Named after Karna&apos;s legendary protective armor (Kavach) &mdash; safeguarding sensitive data locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
          <button
            type="button"
            onClick={onEnterStudio}
            aria-label="Enter Sanitizer Studio"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(251,191,36,0.35)] hover:brightness-110 hover:-translate-y-0.5 hover:shadow-[0_0_36px_rgba(16,185,129,0.45)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#03060E]"
          >
            <span>ENTER SANITIZER STUDIO</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTrySample}
            aria-label="Try live Support Ticket sample in Sanitizer Studio"
            className="inline-flex items-center gap-2 rounded-full bg-[#07090f]/90 backdrop-blur-md border border-amber-400/35 px-6 py-3.5 text-sm font-semibold text-ink hover:border-amber-400 hover:text-amber-200 hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(251,191,36,0.2)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#03060E]"
          >
            <span>TRY LIVE SAMPLE</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: 3 Dark Glassmorphic Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full text-left">
        {FEATURE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <CyberTiltCard
              key={card.title}
              maxTilt={4}
              className="p-5 sm:p-6 hover:border-emerald-400/45 hover:shadow-cyberHover"
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="h-9 w-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
                  <Icon className={`h-4 w-4 ${card.accent}`} aria-hidden="true" />
                </span>
                <h2 className="font-display text-base font-bold text-ink">
                  {card.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {card.description}
              </p>
            </CyberTiltCard>
          );
        })}
      </div>
    </section>
  );
}
