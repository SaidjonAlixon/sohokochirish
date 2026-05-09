import { useEffect, useRef } from 'react';

/**
 * CursorAura — radial glow that follows the mouse, plus a long fading trail.
 * Pure CSS/canvas — separate from CustomCursor (which is dot+ring UX).
 */
export default function CursorAura() {
  const auraRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const aura = auraRef.current;
    const canvas = canvasRef.current;
    if (!aura || !canvas) return;

    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    let mx = w / 2, my = h / 2;
    let trail = [];
    const TRAIL_MAX = 22;

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      aura.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      trail.push({ x: mx, y: my, t: 1 });
      if (trail.length > TRAIL_MAX) trail.shift();
    };

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };

    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const alpha = (i / trail.length) * 0.22 * b.t;
        ctx.strokeStyle = `rgba(0, 212, 170, ${alpha})`;
        ctx.lineWidth = (i / trail.length) * 5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        b.t *= 0.985;
      }
      // fade out trail over time even if mouse stops
      trail = trail.filter(p => p.t > 0.05);
      raf = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener('mousemove', onMove);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="cursor-trail-canvas" aria-hidden="true" />
      <div ref={auraRef} className="cursor-aura" aria-hidden="true" />
    </>
  );
}
