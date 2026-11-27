import { useState } from 'react';

interface KarnKavachLogoProps {
  variant: 'hero' | 'compact';
  className?: string;
}

function FallbackShieldSvg({ variant }: { variant: 'hero' | 'compact' }) {
  if (variant === 'compact') {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-7 sm:h-8 w-auto"
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M18 3L5 8.5V17.5C5 25.4 10.6 31.8 18 33.5C25.4 31.8 31 25.4 31 17.5V8.5L18 3Z"
          fill="#070D19"
          stroke="#F59E0B"
          strokeWidth="2.2"
        />
        <path
          d="M18 8L10 11.4V17.2C10 22.3 13.4 26.6 18 28C22.6 26.6 26 22.3 26 17.2V11.4L18 8Z"
          fill="rgba(16,185,129,0.18)"
          stroke="#10B981"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <div className="w-[260px] sm:w-[340px] md:w-[400px] mx-auto py-4 flex flex-col items-center justify-center gap-3">
      <svg
        viewBox="0 0 120 120"
        className="h-28 w-28 sm:h-36 sm:w-36 drop-shadow-[0_0_28px_rgba(245,158,11,0.25)]"
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M60 8L14 27V58C14 86.5 33.8 108.4 60 114C86.2 108.4 106 86.5 106 58V27L60 8Z"
          fill="#070D19"
          stroke="#F59E0B"
          strokeWidth="3.5"
        />
        <path
          d="M60 22L27 35.8V57.5C27 78.2 41.1 94.3 60 99C78.9 94.3 93 78.2 93 57.5V35.8L60 22Z"
          fill="rgba(16,185,129,0.15)"
          stroke="#10B981"
          strokeWidth="2.2"
        />
        <path
          d="M46 60L55.5 69.5L75 50"
          stroke="#F59E0B"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-emerald-400 bg-clip-text text-transparent">
        KARNKAVACH
      </span>
    </div>
  );
}

/**
 * Renders the custom KarnKavach golden emblem from `/karnkavach-logo.png`
 * with an inline SVG shield fallback if the asset fails to load.
 */
export function KarnKavachLogo({
  variant,
  className = '',
}: KarnKavachLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <FallbackShieldSvg variant={variant} />;
  }

  if (variant === 'compact') {
    return (
      <img
        src="/karnkavach-logo.png"
        alt="KarnKavach"
        onError={() => setHasError(true)}
        className={`h-7 sm:h-8 w-auto max-w-[140px] object-contain shrink-0 ${className}`}
      />
    );
  }

  return (
    <div className="relative inline-flex items-center justify-center my-6 sm:my-8 px-4 max-w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 scale-110"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 210, 63, 0.16) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 72%)',
        }}
      />
      <img
        src="/karnkavach-logo.png"
        alt="KarnKavach — Golden Protective Armor Emblem"
        onError={() => setHasError(true)}
        className={`w-[380px] sm:w-[580px] md:w-[760px] lg:w-[860px] max-w-[92vw] h-auto object-contain mx-auto drop-shadow-[0_0_40px_rgba(255,210,63,0.28)] transition-transform duration-500 ease-out hover:scale-[1.025] hover:-translate-y-1.5 motion-reduce:transform-none motion-reduce:transition-none select-none ${className}`}
      />
    </div>
  );
}
