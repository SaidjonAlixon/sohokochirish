import { useEffect, useState } from 'react';
import { Search, Sun, Moon, Menu, X, Globe } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

const sections = ['home', 'about', 'products', 'contact'];

export default function Navbar() {
  const { theme, setTheme, lang, setLang, t, activeSection, setSearchOpen, setQuoteCtx } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? (y / h) * 100 : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress / 100})` }} />
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300 ${
          scrolled ? 'py-3' : 'py-5'
        }`}
        style={{
          background: scrolled ? 'rgba(6,26,46,0.92)' : 'transparent',
          backdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(0,168,232,0.2)' : '1px solid transparent',
        }}
        data-testid="main-navbar"
      >
        <div className="container-x flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => goTo('home')}
            className="flex flex-col items-start leading-none"
            data-testid="navbar-logo"
            aria-label="SOOHOW CENTRAL ASIA"
          >
            <span className="font-display text-xl sm:text-2xl tracking-wider" style={{ color: 'var(--electric)' }}>
              SOOHOW
            </span>
            <span className="font-body text-[10px] sm:text-[11px] mt-0.5 tracking-[0.32em]" style={{ color: 'var(--muted)' }}>
              CENTRAL ASIA
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-10">
            {sections.map(s => (
              <button
                key={s}
                onClick={() => goTo(s)}
                className={`relative font-heading text-[13px] tracking-[0.18em] uppercase transition-colors ${
                  activeSection === s ? 'text-white' : ''
                }`}
                style={{ color: activeSection === s ? 'var(--text)' : 'var(--muted)' }}
                data-testid={`nav-${s}`}
              >
                {t.nav[s]}
                <span
                  className="absolute -bottom-1.5 left-0 h-px transition-all duration-300"
                  style={{
                    width: activeSection === s ? '100%' : '0%',
                    background: 'var(--electric)',
                  }}
                />
              </button>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="w-10 h-10 rounded-full flex items-center justify-center border transition hover:border-[var(--electric)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              aria-label="Open search"
              data-testid="navbar-search-btn"
            >
              <Search size={16} />
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'ru' : 'en')}
              className="hidden sm:flex items-center gap-1.5 px-3 h-10 rounded-full border font-mono text-[11px] uppercase tracking-widest transition hover:border-[var(--electric)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              aria-label="Toggle language"
              data-testid="navbar-lang-toggle"
            >
              <Globe size={13} /> {lang === 'en' ? 'EN' : 'RU'}
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-10 h-10 rounded-full flex items-center justify-center border transition hover:border-[var(--electric)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              aria-label="Toggle theme"
              data-testid="navbar-theme-toggle"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              onClick={() => setQuoteCtx({})}
              className="hidden md:inline-flex btn-primary !py-2.5 !px-5 !text-[12px]"
              data-testid="navbar-quote-btn"
            >
              {t.nav.quote}
            </button>
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              aria-label="Open menu"
              data-testid="navbar-mobile-toggle"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[1001] flex flex-col"
          style={{ background: 'rgba(6,26,46,0.98)', backdropFilter: 'blur(24px)' }}
          data-testid="mobile-menu"
        >
          <div className="flex justify-end p-5">
            <button
              onClick={() => setMobileOpen(false)}
              className="w-10 h-10 rounded-full flex items-center justify-center border"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              aria-label="Close menu"
              data-testid="mobile-menu-close"
            >
              <X size={18} />
            </button>
          </div>
          <nav className="flex-1 flex flex-col items-start gap-6 px-8 pt-10">
            {sections.map((s, i) => (
              <button
                key={s}
                onClick={() => goTo(s)}
                className="font-display text-5xl tracking-wider text-white"
                style={{ animation: `slideUp 0.4s ${i * 0.06}s both` }}
                data-testid={`mobile-nav-${s}`}
              >
                {t.nav[s]}
              </button>
            ))}
            <button
              onClick={() => { setMobileOpen(false); setQuoteCtx({}); }}
              className="btn-primary mt-6"
              data-testid="mobile-quote-btn"
            >
              {t.nav.quote}
            </button>
          </nav>
        </div>
      )}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
