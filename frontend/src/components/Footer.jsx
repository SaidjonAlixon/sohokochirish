import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { FaTelegram, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa';
import { useApp } from '@/lib/AppContext';
import { CATEGORIES } from '@/lib/products';

export default function Footer() {
  const { t, lang } = useApp();
  const goTo = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
  };

  return (
    <footer className="relative pt-16 pb-8" style={{ background: 'rgba(6, 26, 46, 0.85)', backdropFilter: 'blur(10px)', borderTop: '1px solid var(--border)' }} data-testid="site-footer">
      <div className="container-x grid grid-cols-2 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <div className="flex flex-col leading-none">
            <span className="font-display text-2xl tracking-wider" style={{ color: 'var(--electric)' }}>
              SOOHOW
            </span>
            <span className="font-body text-[11px] mt-0.5 tracking-[0.32em]" style={{ color: 'var(--muted)' }}>
              CENTRAL ASIA
            </span>
          </div>
          <p className="mt-4 font-body text-sm" style={{ color: 'var(--electric)' }}>
            {t.footer.tagline}
          </p>
          <p className="mt-3 font-body text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {t.footer.description}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a href="https://t.me/soohowcentralasia" target="_blank" rel="noopener noreferrer"
               className="w-9 h-9 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)] hover:text-[#061A2E]"
               style={{ borderColor: 'var(--border)', color: 'var(--muted)' }} aria-label="Telegram">
              <FaTelegram size={14} />
            </a>
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)] hover:text-[#061A2E]"
               style={{ borderColor: 'var(--border)', color: 'var(--muted)' }} aria-label="Instagram">
              <FaInstagram size={14} />
            </a>
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)] hover:text-[#061A2E]"
               style={{ borderColor: 'var(--border)', color: 'var(--muted)' }} aria-label="LinkedIn">
              <FaLinkedin size={14} />
            </a>
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)] hover:text-[#061A2E]"
               style={{ borderColor: 'var(--border)', color: 'var(--muted)' }} aria-label="YouTube">
              <FaYoutube size={14} />
            </a>
          </div>
        </div>

        {/* Nav */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.3em] uppercase mb-4" style={{ color: 'var(--electric)' }}>
            {t.footer.navTitle}
          </h4>
          <ul className="space-y-2.5">
            {['home', 'about', 'products', 'contact'].map(s => (
              <li key={s}>
                <button onClick={() => goTo(s)} className="font-body text-sm transition hover:text-white"
                        style={{ color: 'var(--muted)' }}>
                  {t.nav[s]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.3em] uppercase mb-4" style={{ color: 'var(--electric)' }}>
            {t.footer.catTitle}
          </h4>
          <ul className="space-y-2.5">
            {CATEGORIES.slice(1).map(c => (
              <li key={c.id}>
                <button onClick={() => goTo('products')} className="font-body text-sm transition hover:text-white text-left"
                        style={{ color: 'var(--muted)' }}>
                  {c[lang]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.3em] uppercase mb-4" style={{ color: 'var(--electric)' }}>
            {t.footer.contactTitle}
          </h4>
          <ul className="space-y-3 font-body text-sm" style={{ color: 'var(--muted)' }}>
            <li className="flex items-start gap-2">
              <MapPin size={14} className="mt-1 flex-shrink-0" style={{ color: 'var(--electric)' }} />
              <span className="whitespace-pre-line">{t.contact.address}</span>
            </li>
            <li className="flex items-start gap-2">
              <Phone size={14} className="mt-1 flex-shrink-0" style={{ color: 'var(--electric)' }} />
              <a href="tel:+998712345678" className="hover:text-white transition">+998 71 234-56-78</a>
            </li>
            <li className="flex items-start gap-2">
              <Mail size={14} className="mt-1 flex-shrink-0" style={{ color: 'var(--electric)' }} />
              <a href="mailto:info@soohowcentralasia.com" className="hover:text-white transition">
                info@soohowcentralasia.com
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Clock size={14} className="mt-1 flex-shrink-0" style={{ color: 'var(--electric)' }} />
              <span className="whitespace-pre-line">{t.contact.hoursText}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-x mt-12 pt-6 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
           style={{ borderColor: 'var(--border)' }}>
        <span className="font-body text-xs" style={{ color: 'var(--muted)' }}>
          {t.footer.rights}
        </span>
        <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: 'var(--muted)' }}>
          {t.footer.city}
        </span>
      </div>
    </footer>
  );
}
