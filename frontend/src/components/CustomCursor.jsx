import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    document.body.classList.add('has-custom-cursor');

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let raf;

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    const onOver = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      const interactive = target.closest('a, button, [role="button"], input, textarea, select, .product-card, .filter-pill, .faq-q');
      const product = target.closest('.product-card');
      if (interactive) {
        ringRef.current?.classList.add('hovering');
        dotRef.current?.classList.add('hovering');
      } else {
        ringRef.current?.classList.remove('hovering');
        dotRef.current?.classList.remove('hovering');
      }
      if (product) ringRef.current?.classList.add('product');
      else ringRef.current?.classList.remove('product');
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" data-testid="custom-cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" data-testid="custom-cursor-ring" aria-hidden="true">VIEW</div>
    </>
  );
}
