import { useEffect, useRef, useState } from 'react';
import CountUp from 'react-countup';
import { useApp } from '@/lib/AppContext';
import { STATS } from '@/lib/products';

export default function StatsStrip() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const { lang } = useApp();

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="relative py-14 sm:py-20"
      style={{ background: 'rgba(13, 17, 23, 0.55)', backdropFilter: 'blur(8px)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
      data-testid="stats-strip"
    >
      <div className="container-x grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-4">
        {STATS.map((s, i) => (
          <div
            key={i}
            className="flex flex-col items-center md:items-start text-center md:text-left relative"
          >
            <div className="stat-num font-display flex items-baseline gap-1">
              {visible ? (
                <>
                  <CountUp end={s.value} duration={2} separator="," />
                  <span>{s.suffix}</span>
                </>
              ) : (
                <span>0{s.suffix}</span>
              )}
            </div>
            <div className="stat-label">{s[lang]}</div>
            {i < STATS.length - 1 && (
              <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-px h-12"
                   style={{ background: 'var(--border)' }} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
