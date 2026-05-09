import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowDown, Hexagon, Cpu } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function Hero() {
  const { t, setQuoteCtx } = useApp();
  const lineRefs = [useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    lineRefs.forEach((r, i) => {
      if (r.current) {
        r.current.style.animation = `heroLine 0.9s ${0.4 + i * 0.15}s cubic-bezier(0.65, 0, 0.35, 1) both`;
      }
    });
  }, []);

  const goProducts = () => {
    const el = document.getElementById('products');
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-12 overflow-hidden"
      data-testid="hero-section"
    >
      {/* Hero-specific intensity overlays */}
      <div className="hero-light-beams" aria-hidden="true">
        <span /><span /><span />
      </div>
      <div className="hero-headline-glow" aria-hidden="true" />

      {/* Hex grid pattern */}
      <div className="hex-bg" />

      <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        {/* Left content */}
        <div className="lg:col-span-7">
          <div className="pill-badge mb-7" data-testid="hero-badge">
            <Hexagon size={14} /> {t.hero.badge}
          </div>

          <h1 className="font-display leading-[0.92]"
              style={{ fontSize: 'clamp(56px, 8.5vw, 110px)' }}>
            <span ref={lineRefs[0]} className="block overflow-hidden" style={{ color: 'var(--text)' }}>
              <span className="block">{t.hero.l1}</span>
            </span>
            <span ref={lineRefs[1]} className="block overflow-hidden" style={{ color: 'var(--text)' }}>
              <span className="block">{t.hero.l2}</span>
            </span>
            <span ref={lineRefs[2]} className="block overflow-hidden" style={{ color: 'var(--electric)' }}>
              <span className="block">{t.hero.l3}</span>
            </span>
          </h1>

          <p
            className="mt-7 max-w-[560px] font-body leading-relaxed text-base sm:text-lg"
            style={{ color: 'var(--muted)' }}
            data-testid="hero-subheadline"
          >
            {t.hero.sub}
          </p>

          <div className="mt-9 flex flex-wrap gap-4 items-center">
            <button onClick={goProducts} className="btn-primary" data-testid="hero-cta-explore">
              {t.hero.cta1} <ArrowRight size={16} />
            </button>
            <button onClick={() => setQuoteCtx({})} className="btn-ghost" data-testid="hero-cta-quote">
              {t.hero.cta2}
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            {t.hero.stats.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-base font-display tracking-wider" style={{ color: 'var(--electric)' }}>
                  {s.split(' ')[0]}
                </span>
                <span>{s.split(' ').slice(1).join(' ')}</span>
                {i < t.hero.stats.length - 1 && (
                  <span className="hidden md:inline-block w-px h-4" style={{ background: 'var(--border)' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right floating card */}
        <div className="lg:col-span-5 hidden lg:flex justify-end">
          <div className="glass-card p-6 w-[340px] float relative" data-testid="hero-featured-card">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: 'var(--muted)' }}>
                {t.hero.featured}
              </span>
              <span
                className="font-mono text-[10px] px-2 py-1 rounded"
                style={{ background: 'var(--electric)', color: '#061A2E' }}
              >
                01 / 12
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center"
                   style={{ background: 'rgba(0,168,232,0.15)', border: '1px solid var(--border)' }}>
                <Cpu size={22} style={{ color: 'var(--electric)' }} />
              </div>
              <div>
                <div className="font-heading font-bold text-base text-white">Ultrasonic Flow Meter</div>
                <div className="font-mono text-xs" style={{ color: 'var(--electric)' }}>XT-500-DN50</div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs font-mono" style={{ color: 'var(--muted)' }}>
              <div className="p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-[10px] uppercase tracking-widest opacity-70">Range</div>
                <div className="text-sm" style={{ color: 'var(--text)' }}>DN50–DN2000</div>
              </div>
              <div className="p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-[10px] uppercase tracking-widest opacity-70">Accuracy</div>
                <div className="text-sm" style={{ color: 'var(--text)' }}>±0.5%</div>
              </div>
              <div className="p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-[10px] uppercase tracking-widest opacity-70">Output</div>
                <div className="text-sm" style={{ color: 'var(--text)' }}>4–20 mA</div>
              </div>
              <div className="p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-[10px] uppercase tracking-widest opacity-70">IP</div>
                <div className="text-sm" style={{ color: 'var(--text)' }}>IP67</div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--teal)' }}>
                ● In Stock
              </span>
              <button onClick={goProducts} className="font-heading text-xs uppercase tracking-widest flex items-center gap-1"
                      style={{ color: 'var(--electric)' }}>
                See All <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-10"
        aria-label="Scroll to about"
        data-testid="hero-scroll-indicator"
      >
        <div className="w-px h-10" style={{ background: 'linear-gradient(to bottom, transparent, var(--electric))' }} />
        <span className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--muted)' }}>
          {t.hero.scroll}
        </span>
        <ArrowDown size={14} style={{ color: 'var(--electric)' }} className="animate-bounce" />
      </button>

      <style>{`
        @keyframes heroLine {
          from { transform: translateY(110%); clip-path: inset(0 0 100% 0); opacity: 0; }
          to { transform: translateY(0); clip-path: inset(0 0 0% 0); opacity: 1; }
        }
      `}</style>
    </section>
  );
}
