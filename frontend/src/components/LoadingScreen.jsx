import { useEffect, useState } from 'react';
import { useApp } from '@/lib/AppContext';

export default function LoadingScreen() {
  const [exit, setExit] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [progress, setProgress] = useState(0);
  const { t } = useApp();

  useEffect(() => {
    let p = 0;
    const interval = setInterval(() => {
      p += 6 + Math.random() * 7;
      if (p >= 100) { p = 100; clearInterval(interval); }
      setProgress(p);
    }, 70);
    const exitTimer = setTimeout(() => setExit(true), 1900);
    const hideTimer = setTimeout(() => setHidden(true), 2900);
    return () => { clearInterval(interval); clearTimeout(exitTimer); clearTimeout(hideTimer); };
  }, []);

  if (hidden) return null;

  return (
    <div className={`loading-screen ${exit ? 'exit' : ''}`} data-testid="loading-screen">
      <div className="loading-half left" />
      <div className="loading-half right" />
      <div className="loading-content">
        <div className="font-display text-[64px] sm:text-[96px] tracking-wider leading-none" style={{ color: 'var(--electric)' }}>
          SOOHOW
        </div>
        <div className="font-body text-sm sm:text-base mt-2 tracking-[0.4em]" style={{ color: 'var(--muted)' }}>
          CENTRAL ASIA
        </div>
        <div className="mt-8 w-[260px] h-[2px] mx-auto bg-white/10 overflow-hidden rounded-full">
          <div className="h-full transition-all duration-200 ease-out"
               style={{ width: `${progress}%`, background: 'linear-gradient(90deg, var(--electric), var(--teal))' }} />
        </div>
        <div className="font-mono text-[11px] mt-3 tracking-widest" style={{ color: 'var(--muted)' }}>
          {Math.round(progress).toString().padStart(3, '0')}%
        </div>
        <div className="mt-6 font-body text-xs sm:text-sm tracking-wider" style={{ color: 'var(--muted)' }}>
          {t.loading.tag}
        </div>
      </div>
    </div>
  );
}
