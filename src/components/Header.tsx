import { useEffect, useState, type MouseEvent } from 'react';
import {
  SUPPORTED_LANGUAGES,
  type LanguageCode,
  type TranslationBundle,
} from '../i18n/translations';

export type AppView = 'home' | 'studio' | 'audit';

interface HeaderProps {
  activeView: AppView;
  lang: LanguageCode;
  t: TranslationBundle;
  processingTimeMs: number;
  totalDetected: number;
  onChangeView: (view: AppView) => void;
  onChangeLang: (lang: LanguageCode) => void;
}

export function Header({
  activeView,
  lang,
  t,
  processingTimeMs,
  totalDetected,
  onChangeView,
  onChangeLang,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems: readonly {
    id: AppView;
    href: string;
    label: string;
    showCount: boolean;
  }[] = [
    { id: 'home', href: '#home', label: t.navHome, showCount: false },
    { id: 'studio', href: '#studio', label: t.navSanitize, showCount: true },
    { id: 'audit', href: '#audit', label: t.navAudit, showCount: true },
  ];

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

  const handleNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    view: AppView,
  ) => {
    event.preventDefault();
    onChangeView(view);
    setMenuOpen(false);
  };

  const formattedTime =
    processingTimeMs < 0.1 ? '< 0.1 ms' : `${processingTimeMs.toFixed(1)} ms`;

  return (
    <div className="kk-top-shell">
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
            {navItems.map((item) => {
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
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums border ${
                          isCurrent
                            ? 'bg-[#d4af37]/20 text-[#f5ebd6] border-[#d4af37]/50'
                            : 'bg-[#241410] text-[#d4af37] border-[#d4af37]/30'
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
                className="inline-flex items-center rounded-full border border-[#d4af37]/35 bg-[#241410] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#e8cf7d] tabular-nums"
              >
                {formattedTime}
              </span>
            </li>
          </ul>
        </nav>

        <a
          className="kk-cta"
          href="#studio"
          aria-label={`${t.navTryNow} — open Sanitizer Studio`}
          onClick={(e) => handleNavigate(e, 'studio')}
        >
          <span>{t.navTryNow}</span>
        </a>

        <button
          className="kk-burger"
          id="kkBurger"
          type="button"
          aria-label={menuOpen ? t.navMenuClose : t.navMenuOpen}
          aria-expanded={menuOpen}
          aria-controls="kkLinks"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* Compact Language Switcher Strip */}
      <div
        role="group"
        aria-label="Select interface language"
        className="inline-flex flex-wrap items-center justify-center gap-0.5 max-w-full rounded-full bg-[#1c1411]/92 border border-[#d4af37]/35 px-2 py-1 shadow-[0_8px_22px_rgba(0,0,0,0.65)] backdrop-blur-md"
      >
        {SUPPORTED_LANGUAGES.map((item, index) => {
          const isActive = lang === item.code;
          return (
            <div key={item.code} className="inline-flex items-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="mx-0.5 text-[10px] text-[#d4af37]/35 select-none"
                >
                  |
                </span>
              )}
              <button
                type="button"
                aria-label={`Switch language to ${item.nativeName}`}
                aria-pressed={isActive}
                onClick={() => onChangeLang(item.code)}
                className={`rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${
                  isActive
                    ? 'bg-[#d4af37] text-[#140d0b] font-bold'
                    : 'text-[#d6c5a9] hover:text-[#f5ebd6]'
                }`}
              >
                {item.shortLabel}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
