import { ArrowRight, Layers, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { CyberTiltCard } from './CyberTiltCard';
import { KarnKavachLogo } from './KarnKavachLogo';
import { RoyalCube3D } from './RoyalCube3D';

interface HomeViewProps {
  onEnterStudio: () => void;
  onTrySample: () => void;
}

const FEATURE_CARDS = [
  {
    icon: ShieldCheck,
    accent: 'text-[#d4af37]',
    title: 'Luhn + 6 PII Patterns',
    description:
      'Validates credit cards via mod-10 Luhn, strict IPv4 octets, PAN, Aadhaar, Email, and Phone with zero false positives.',
  },
  {
    icon: Layers,
    accent: 'text-[#e5c158]',
    title: '3 Redaction Modes',
    description:
      'Switch instantaneously between Full Mask, context-preserving Partial Mask, and deterministic Pseudonymization.',
  },
  {
    icon: Lock,
    accent: 'text-[#49b675]',
    title: 'Zero Network Leakage',
    description:
      '100% browser-side regex & FileReader processing with optional metadata-only Gemini DPDP/GDPR compliance insights.',
  },
] as const;

const SEAL_INDEX = [
  'PAN • Tax Identifier',
  'EMAIL • Mail Address',
  'CARD • Luhn Mod-10',
  'AADHAAR • 12-Digit UID',
  'IP • IPv4 / IPv6',
  'PHONE • +91 / E.164',
] as const;

export function HomeView({ onEnterStudio, onTrySample }: HomeViewProps) {
  return (
    <section
      aria-label="KarnKavach hero showcase"
      className="view-enter min-h-[85vh] flex flex-col items-center justify-center text-center py-8 sm:py-12 space-y-10 sm:space-y-12"
    >
      <div className="space-y-6 sm:space-y-7 max-w-5xl w-full mx-auto px-2 sm:px-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#241410]/90 border border-[#d4af37]/45 px-4 py-1.5 font-mono text-[11px] sm:text-xs font-semibold tracking-wider text-[#e8cf7d] shadow-[0_0_24px_rgba(212,175,55,0.18)]">
          <Sparkles className="h-3.5 w-3.5 text-[#d4af37] shrink-0" aria-hidden="true" />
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
          <p className="text-base sm:text-xl text-[#f5ebd6] leading-relaxed">
            Detect, checksum-validate, and redact sensitive PII directly in your browser with zero backend transmission.
          </p>
          <p className="font-mono text-xs sm:text-sm text-[#d4af37]">
            Named after Karna&apos;s legendary protective armor (Kavach) &mdash; safeguarding sensitive data locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onEnterStudio}
            aria-label="Enter Sanitizer Studio"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#e5c158] to-[#c59b27] px-6 py-3.5 text-sm font-bold text-[#140d0b] shadow-[0_8px_28px_rgba(212,175,55,0.34)] hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140d0b]"
          >
            <span>ENTER SANITIZER STUDIO</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTrySample}
            aria-label="Try live Support Ticket sample in Sanitizer Studio"
            className="inline-flex items-center gap-2 rounded-full bg-[#1c1411]/95 border border-[#d4af37]/45 px-6 py-3.5 text-sm font-semibold text-[#f5ebd6] hover:border-[#d4af37] hover:text-[#e8cf7d] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140d0b]"
          >
            <span>TRY LIVE SAMPLE</span>
          </button>
        </div>
      </div>

      {/* Classic 3D Engraved Brass PII Cube Stage */}
      <div className="cyber-glass rounded-2xl w-full p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 items-center gap-6 text-left">
        <div className="md:col-span-5 flex justify-center">
          <RoyalCube3D />
        </div>
        <div className="md:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/35 bg-[#140d0b]/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#d4af37]">
            <span>Six Engraved Detection Seals</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f5ebd6]">
            Precision Pattern &amp; Checksum Armor
          </h2>
          <p className="text-xs sm:text-sm text-[#d6c5a9] leading-relaxed">
            Every seal rotates locally in browser memory—validating card checksums, IPv4 octets, Indian PAN, Aadhaar, emails, and phone formats before masking.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {SEAL_INDEX.map((seal) => (
              <div
                key={seal}
                className="rounded-lg border border-[#d4af37]/30 bg-[#140d0b]/85 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#f5ebd6]"
              >
                {seal}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: 3 Classic Mahogany & Brass Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 w-full text-left">
        {FEATURE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <CyberTiltCard
              key={card.title}
              maxTilt={4}
              className="p-5 sm:p-6 hover:border-[#d4af37]/60 hover:shadow-cyberHover"
            >
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="h-9 w-9 rounded-xl bg-[#140d0b]/90 border border-[#d4af37]/35 flex items-center justify-center shrink-0">
                  <Icon className={`h-4 w-4 ${card.accent}`} aria-hidden="true" />
                </span>
                <h2 className="font-display text-base font-bold text-[#f5ebd6]">
                  {card.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#d6c5a9] leading-relaxed">
                {card.description}
              </p>
            </CyberTiltCard>
          );
        })}
      </div>
    </section>
  );
}
