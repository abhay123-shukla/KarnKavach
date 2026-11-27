import { useEffect, useState, type MouseEvent } from 'react';

export type AppView = 'home' | 'studio' | 'audit';

interface HeaderProps {
  activeView: AppView;
  processingTimeMs: number;
  totalDetected: number;
  onChangeView: (view: AppView) => void;
}

const NAV_ITEMS: readonly {
  id: AppView;
  href: string;
  label: string;
  showCount: boolean;
}[] = [
  { id: 'home', href: '#home', label: 'Home', showCount: false },
  { id: 'studio', href: '#studio', label: 'Sanitize', showCount: true },
  { id: 'audit', href: '#audit', label: 'Audit & AI', showCount: true },
];

export function Header({
  activeView,
  processingTimeMs,
  totalDetected,
  onChangeView,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>, view: AppView) => {
    event.preventDefault();
    onChangeView(view);
    setMenuOpen(false);
  };

  const formattedTime =
    processingTimeMs < 0.1 ? '< 0.1 ms' : `${processingTimeMs.toFixed(1)} ms`;

  return (
    <header
      className={`kk-header${scrolled ? ' kk-scrolled' : ''}`}
      id="kkHeader"
    >
      <a
        className="kk-brand"
        href="#home"
        aria-label="Karnkavach home"
        onClick={(e) => handleNavigate(e, 'home')}
      >
        <span className="kk-arr l" aria-hidden="true" />
        <span className="kk-name">
          <b>KARN</b>
          <i>KAVACH</i>
        </span>
        <span className="kk-arr r" aria-hidden="true" />
      </a>

      <nav aria-label="Main">
        <ul className={`kk-links${menuOpen ? ' open' : ''}`} id="kkLinks">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeView === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => handleNavigate(e, item.id)}
                >
                  <span>{item.label}</span>
                  {item.showCount && (
                    <span
                      aria-label={`${totalDetected} detected`}
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        isCurrent
                          ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                          : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                      }`}
                    >
                      {totalDetected}
                    </span>
                  )}
                </a>
              </li>
            );
          })}
          <li className="hidden lg:list-item">
            <span
              aria-live="polite"
              aria-label={`Local scan speed ${formattedTime}`}
              className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300 tabular-nums"
            >
              {formattedTime}
            </span>
          </li>
        </ul>
      </nav>

      <a
        className="kk-cta"
        href="#studio"
        aria-label="Try now — open Sanitizer Studio"
        onClick={(e) => handleNavigate(e, 'studio')}
      >
        <span>Try now</span>
      </a>

      <button
        className="kk-burger"
        id="kkBurger"
        type="button"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="kkLinks"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span />
        <span />
        <span />
      </button>
    </header>
  );
}
