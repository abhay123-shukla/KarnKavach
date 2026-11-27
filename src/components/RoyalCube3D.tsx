const CUBE_FACES = [
  {
    faceClass: 'royal-face-front',
    label: 'PAN',
    sublabel: 'TAX IDENTIFIER',
  },
  {
    faceClass: 'royal-face-back',
    label: 'EMAIL',
    sublabel: 'MAIL ROUTING',
  },
  {
    faceClass: 'royal-face-right',
    label: 'CARD',
    sublabel: 'LUHN MOD-10',
  },
  {
    faceClass: 'royal-face-left',
    label: 'AADHAAR',
    sublabel: '12-DIGIT UID',
  },
  {
    faceClass: 'royal-face-top',
    label: 'IP',
    sublabel: 'IPV4 / IPV6',
  },
  {
    faceClass: 'royal-face-bottom',
    label: 'PHONE',
    sublabel: '+91 / E.164',
  },
] as const;

/**
 * Classic engraved brass-and-ivory 3D PII Seal Cube rotating inside an antique brass ring (`ring3d`).
 * Respects `prefers-reduced-motion` via CSS and pauses smoothly on pointer hover.
 */
export function RoyalCube3D() {
  return (
    <div
      aria-label="3D engraved PII entity seals: PAN, Email, Card, Aadhaar, IP, and Phone"
      className="royal-stage-3d relative mx-auto flex h-[260px] w-[260px] items-center justify-center select-none"
    >
      {/* Warm Amber / Antique Gold Core Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-44 w-44 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.32) 0%, rgba(197, 155, 39, 0.12) 48%, transparent 74%)',
        }}
      />

      {/* Antique Brass Orbital Ring */}
      <div aria-hidden="true" className="ring3d" />

      {/* 6 Engraved Brass-and-Mahogany Seal Plaques */}
      <div className="royal-cube" aria-hidden="true">
        {CUBE_FACES.map((face) => (
          <div
            key={face.label}
            className={`royal-cube-face ${face.faceClass}`}
          >
            <span className="font-display text-lg font-extrabold tracking-widest text-[#f5ebd6]">
              {face.label}
            </span>
            <span className="h-px w-10 bg-gradient-to-r from-transparent via-[#d4af37]/75 to-transparent" />
            <span className="font-mono text-[9px] font-semibold tracking-wider text-[#d4af37]">
              {face.sublabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
