import { useEffect, useRef } from 'react';
import Marquee from 'react-fast-marquee';
import { useApp } from '@/lib/AppContext';
import { TIMELINE, PARTNERS } from '@/lib/products';
import { Award, Beaker, Factory, FlaskConical, Gauge, ShieldCheck } from 'lucide-react';

export default function About() {
  const { t, lang } = useApp();
  const lineRef = useRef(null);
  const itemsRef = useRef([]);

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      });
    }, { threshold: 0.2 });
    itemsRef.current.forEach(el => el && obs.observe(el));
    if (lineRef.current) {
      const lobs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          lineRef.current.style.transform = 'scaleY(1)';
          lobs.disconnect();
        }
      }, { threshold: 0.1 });
      lobs.observe(lineRef.current);
    }
    return () => obs.disconnect();
  }, []);

  const certs = [
    { icon: ShieldCheck, name: 'ISO 9001:2015' },
    { icon: Award, name: 'ISO 17025' },
    { icon: FlaskConical, name: 'GMP Certified' },
    { icon: Gauge, name: 'ATEX / IECEx' },
    { icon: Factory, name: 'API Q1' },
    { icon: Beaker, name: 'ACS Reagents' },
  ];

  return (
    <section id="about" className="section relative overflow-hidden" data-testid="about-section">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="container-x relative">
        {/* Header */}
        <div className="relative mb-16">
          <span className="section-ghost" aria-hidden="true">{t.about.number}</span>
          <div className="relative pt-12">
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase" style={{ color: 'var(--electric)' }}>
              / {t.about.number} — {t.nav.about}
            </span>
            <h2 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl mt-3" style={{ color: 'var(--text)' }}>
              {t.about.title}
            </h2>
            <p className="mt-5 max-w-2xl text-base sm:text-lg" style={{ color: 'var(--muted)' }}>
              {t.about.sub}
            </p>
          </div>
        </div>

        {/* 2 col */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            {t.about.paragraphs.map((p, i) => (
              <p key={i} className="font-body text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                {p}
              </p>
            ))}
            <ul className="mt-6 space-y-3">
              {t.about.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 font-body text-sm" style={{ color: 'var(--text)' }}>
                  <span style={{ color: 'var(--electric)' }} className="font-mono text-base mt-0.5">▸</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                { v: '10+', l: lang === 'en' ? 'Years' : 'Лет' },
                { v: '15+', l: lang === 'en' ? 'Brands' : 'Брендов' },
                { v: '500+', l: lang === 'en' ? 'Products' : 'Товаров' },
                { v: '4', l: lang === 'en' ? 'Countries' : 'Стран' },
              ].map((s, i) => (
                <div key={i} className="p-5 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
                  <div className="font-display text-4xl" style={{ color: 'var(--electric)' }}>{s.v}</div>
                  <div className="font-mono text-[11px] uppercase tracking-widest mt-1" style={{ color: 'var(--muted)' }}>
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-6 rounded-xl border relative overflow-hidden"
                 style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
              <div className="hex-bg" />
              <div className="relative">
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--electric)' }}>
                  / MISSION
                </div>
                <p className="mt-3 font-heading text-lg leading-relaxed" style={{ color: 'var(--text)' }}>
                  {lang === 'en'
                    ? 'To equip Central Asia\'s industrial and scientific community with measurement instruments and reagents that meet the world\'s highest standards.'
                    : 'Обеспечить промышленное и научное сообщество Центральной Азии измерительными приборами и реагентами, соответствующими высочайшим мировым стандартам.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-24">
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mb-12" style={{ color: 'var(--text)' }}>
            {t.about.timelineTitle}
          </h3>
          <div className="relative">
            <div
              ref={lineRef}
              className="timeline-line"
              style={{ transform: 'scaleY(0)', transition: 'transform 1.5s cubic-bezier(0.65, 0, 0.35, 1)' }}
            />
            <div className="space-y-12 lg:space-y-20">
              {TIMELINE.map((m, i) => (
                <div
                  key={i}
                  ref={el => itemsRef.current[i] = el}
                  className={`reveal flex flex-col lg:flex-row items-start gap-6 ${
                    i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  }`}
                  data-testid={`timeline-${m.year}`}
                >
                  <div className={`lg:w-1/2 lg:px-12 ${i % 2 === 0 ? 'lg:text-right' : ''} pl-12 lg:pl-0`}>
                    <div className="font-display text-4xl sm:text-5xl" style={{ color: 'var(--electric)' }}>
                      {m.year}
                    </div>
                    <div className="font-heading font-bold text-xl mt-2" style={{ color: 'var(--text)' }}>
                      {m[lang].t}
                    </div>
                    <div className="mt-2 font-body text-sm" style={{ color: 'var(--muted)' }}>
                      {m[lang].d}
                    </div>
                  </div>
                  <div className="absolute lg:relative left-3 lg:left-auto lg:w-0 flex justify-center">
                    <div className="timeline-dot mt-3 lg:mt-6" />
                  </div>
                  <div className="hidden lg:block lg:w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="mt-24">
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mb-8" style={{ color: 'var(--text)' }}>
            {t.about.certsTitle}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {certs.map((c, i) => {
              const Ic = c.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-xl border flex flex-col items-center gap-3 text-center transition hover:border-[var(--electric)]"
                  style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
                  data-testid={`cert-${i}`}
                >
                  <Ic size={26} style={{ color: 'var(--electric)' }} />
                  <span className="font-mono text-[11px] tracking-widest uppercase" style={{ color: 'var(--text)' }}>
                    {c.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Partners marquee */}
        <div className="mt-24">
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mb-8" style={{ color: 'var(--text)' }}>
            {t.about.partnersTitle}
          </h3>
          <div className="space-y-4">
            <Marquee gradient gradientColor={[6, 26, 46]} gradientWidth={80} speed={40} pauseOnHover>
              {PARTNERS.map((p, i) => (
                <div
                  key={i}
                  className="mx-6 px-7 py-4 rounded-lg border font-display text-2xl tracking-wider transition hover:border-[var(--electric)]"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                  data-testid={`partner-${i}`}
                >
                  {p}
                </div>
              ))}
            </Marquee>
            <Marquee gradient gradientColor={[6, 26, 46]} gradientWidth={80} speed={32} direction="right" pauseOnHover>
              {[...PARTNERS].reverse().map((p, i) => (
                <div
                  key={i}
                  className="mx-6 px-7 py-4 rounded-lg border font-display text-2xl tracking-wider transition hover:border-[var(--teal)]"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                >
                  {p}
                </div>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </section>
  );
}
