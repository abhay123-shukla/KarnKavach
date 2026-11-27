import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

interface CyberTiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  ariaLabel?: string;
}

/**
 * GPU-accelerated 3D tilt + radial emerald/cyan cursor spotlight card.
 * Updates CSS custom properties directly on the DOM node for 60fps zero-rerender performance
 * and automatically disables motion when `prefers-reduced-motion` is enabled.
 */
export function CyberTiltCard({
  children,
  className = '',
  maxTilt = 4.5,
  ariaLabel,
}: CyberTiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = media.matches;

    const handleChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches && cardRef.current) {
        cardRef.current.style.setProperty('--tilt-x', '0deg');
        cardRef.current.style.setProperty('--tilt-y', '0deg');
        cardRef.current.style.setProperty('--spot-opacity', '0');
      }
    };

    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const node = cardRef.current;
    if (!node || reducedMotionRef.current) return;

    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    const tiltX = ((0.5 - relY) * 2 * maxTilt).toFixed(2);
    const tiltY = ((relX - 0.5) * 2 * maxTilt).toFixed(2);

    node.style.setProperty('--tilt-x', `${tiltX}deg`);
    node.style.setProperty('--tilt-y', `${tiltY}deg`);
    node.style.setProperty('--spot-x', `${(relX * 100).toFixed(1)}%`);
    node.style.setProperty('--spot-y', `${(relY * 100).toFixed(1)}%`);
    node.style.setProperty('--spot-opacity', '1');
  };

  const handleMouseLeave = () => {
    const node = cardRef.current;
    if (!node) return;
    node.style.setProperty('--tilt-x', '0deg');
    node.style.setProperty('--tilt-y', '0deg');
    node.style.setProperty('--spot-opacity', '0');
  };

  return (
    <div
      ref={cardRef}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`cyber-glass cyber-tilt-surface relative overflow-hidden rounded-2xl ${className}`}
    >
      <div
        aria-hidden="true"
        className="cyber-spotlight pointer-events-none absolute inset-0 z-0"
      />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}
