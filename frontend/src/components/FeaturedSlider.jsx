import { useEffect, useRef, useState } from 'react';
import VanillaTilt from 'vanilla-tilt';
import { ArrowRight, ChevronLeft, ChevronRight, Cpu } from 'lucide-react';
import { useApp } from '@/lib/AppContext';
import { PRODUCTS } from '@/lib/products';

// Curated rotation: a mix from each major category
const FEATURED_IDS = ['p1', 'p11', 'p3', 'p7', 'p12', 'p6'];
const ROTATE_MS = 4200;

export default function FeaturedSlider() {
  const { t, lang, setQuoteCtx } = useApp();
  const items = FEATURED_IDS.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const tiltRef = useRef(null);
  const timerRef = useRef(null);

  // Vanilla-tilt
  useEffect(() => {
    if (!tiltRef.current) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    VanillaTilt.init(tiltRef.current, {
      max: 6,
      scale: 1.02,
      speed: 500,
      perspective: 1200,
      glare: true,
      'max-glare': 0.18,
    });
    const node = tiltRef.current;
    return () => { node?.vanillaTilt && node.vanillaTilt.destroy(); };
  }, []);

  // Auto-rotate
  useEffect(() => {
    if (paused) return;
    timerRef.current = setTimeout(() => {
      setDirection(1);
      setIdx(i => (i + 1) % items.length);
    }, ROTATE_MS);
    return () => clearTimeout(timerRef.current);
  }, [idx, paused, items.length]);

  const go = (dir) => {
    setDirection(dir);
    setIdx(i => (i + dir + items.length) % items.length);
  };

  const jump = (i) => {
    setDirection(i > idx ? 1 : -1);
    setIdx(i);
  };

  const p = items[idx];
  const name = lang === 'ru' ? p.nameRu : p.name;
  const spec = lang === 'ru' ? p.specRu : p.spec;
  const topSpec = p.specs.slice(0, 4);

  return (
    <div
      className="featured-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      data-testid="featured-slider"
    >
      <div ref={tiltRef} className="glass-card p-6 w-[360px] relative overflow-hidden">
        {/* Glow halo behind */}
        <div className="featured-halo" />

        {/* Top row */}
        <div className="flex items-center justify-between relative z-10">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: 'var(--muted)' }}>
            {t.hero.featured}
          </span>
          <span
            className="font-mono text-[10px] px-2 py-1 rounded"
            style={{ background: 'var(--electric)', color: '#061A2E' }}
            data-testid="featured-counter"
          >
            {String(idx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>

        {/* Slide content with key-based remount for transition */}
        <div
          key={p.id}
          className="relative z-10 mt-4"
          style={{
            animation: `${direction > 0 ? 'slideInR' : 'slideInL'} 0.7s cubic-bezier(0.22, 1, 0.36, 1) both`,
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center relative"
                 style={{ background: 'rgba(0,168,232,0.15)', border: '1px solid var(--border)' }}>
              <Cpu size={22} style={{ color: 'var(--electric)' }} />
              <div className="absolute inset-0 rounded-lg" style={{
                boxShadow: '0 0 20px rgba(0,168,232,0.45)',
                animation: 'pulse-icon 2.4s ease-in-out infinite',
              }} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-heading font-bold text-base text-white truncate">{name}</div>
              <div className="font-mono text-xs" style={{ color: 'var(--electric)' }}>{p.model}</div>
            </div>
          </div>

          <p className="mt-3 font-body text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--muted)' }}>
            {spec}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono">
            {topSpec.map((s, i) => (
              <div key={i} className="p-2 rounded" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-[9px] uppercase tracking-widest opacity-70" style={{ color: 'var(--muted)' }}>
                  {s[0]}
                </div>
                <div className="text-[12px] mt-0.5 truncate" style={{ color: 'var(--text)' }}>{s[1]}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--teal)' }}>
              ● {lang === 'en' ? 'In Stock' : 'В наличии'}
            </span>
            <button
              onClick={() => setQuoteCtx({ product: p })}
              className="font-heading text-xs uppercase tracking-widest flex items-center gap-1"
              style={{ color: 'var(--electric)' }}
              data-testid="featured-quote-btn"
            >
              {t.products.getPrice} <ArrowRight size={12} />
            </button>
          </div>
        </div>

        {/* Navigation arrows */}
        <button
          onClick={() => go(-1)}
          aria-label="Previous featured product"
          className="featured-arrow left"
          data-testid="featured-prev"
        >
          <ChevronLeft size={14} />
        </button>
        <button
          onClick={() => go(1)}
          aria-label="Next featured product"
          className="featured-arrow right"
          data-testid="featured-next"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Pagination dots */}
      <div className="flex items-center justify-center gap-2 mt-4" data-testid="featured-dots">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => jump(i)}
            aria-label={`Go to product ${i + 1}`}
            className={`featured-dot ${i === idx ? 'active' : ''}`}
            data-testid={`featured-dot-${i}`}
          >
            {i === idx && !paused && <span className="featured-dot-fill" key={idx} />}
          </button>
        ))}
      </div>
    </div>
  );
}
