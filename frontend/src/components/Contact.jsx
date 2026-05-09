import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { useApp } from '@/lib/AppContext';
import { FAQ } from '@/lib/products';
import { FaTelegram, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Contact() {
  const { t, lang } = useApp();
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [errMsg, setErrMsg] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim() || !form.message.trim()) {
      setErrMsg(lang === 'en' ? 'Please fill in name, phone and message.' : 'Пожалуйста, заполните имя, телефон и сообщение.');
      return;
    }
    setStatus('loading'); setErrMsg('');
    try {
      const res = await axios.post(`${API}/contact`, form, { timeout: 15000 });
      if (res.status === 200) {
        setStatus('success');
        setForm({ full_name: '', phone: '', email: '', subject: '', message: '' });
      } else setStatus('error');
    } catch (err) {
      setStatus('error');
      setErrMsg(err?.response?.data?.detail || t.contact.error);
    }
  };

  const cards = [
    { icon: MapPin, label: t.contact.location, text: t.contact.address },
    { icon: Phone, label: t.contact.phone, text: '+998 71 234-56-78\n+998 90 123-45-67' },
    { icon: Mail, label: t.contact.email, text: 'info@soohowcentralasia.com\nsales@soohowcentralasia.com' },
    { icon: Clock, label: t.contact.hours, text: t.contact.hoursText },
  ];

  return (
    <section id="contact" className="section relative" data-testid="contact-section">
      <div className="container-x">
        <div className="relative mb-14">
          <span className="section-ghost" aria-hidden="true">{t.contact.number}</span>
          <div className="relative pt-12">
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase" style={{ color: 'var(--electric)' }}>
              / {t.contact.number} — {t.nav.contact}
            </span>
            <h2 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl mt-3" style={{ color: 'var(--text)' }}>
              {t.contact.title}
            </h2>
            <p className="mt-5 max-w-2xl text-base sm:text-lg" style={{ color: 'var(--muted)' }}>
              {t.contact.sub}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Contact info cards */}
          <div className="lg:col-span-5 space-y-3">
            {cards.map((c, i) => {
              const Ic = c.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-xl border-l-[3px] flex items-start gap-4 transition hover:bg-white/[0.02]"
                  style={{ background: 'var(--card)', borderLeftColor: 'var(--electric)', borderTop: '1px solid var(--border)', borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
                  data-testid={`contact-card-${i}`}
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                       style={{ background: 'rgba(0,168,232,0.1)' }}>
                    <Ic size={18} style={{ color: 'var(--electric)' }} />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--muted)' }}>
                      {c.label}
                    </div>
                    <div className="font-body text-sm mt-1.5 whitespace-pre-line" style={{ color: 'var(--text)' }}>
                      {c.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Socials */}
            <div className="pt-4 flex items-center gap-3">
              <a href="https://t.me/soohowcentralasia" target="_blank" rel="noopener noreferrer"
                 className="w-11 h-11 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)]"
                 style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                 aria-label="Telegram" data-testid="social-telegram">
                <FaTelegram size={16} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)]"
                 style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                 aria-label="Instagram" data-testid="social-instagram">
                <FaInstagram size={16} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)]"
                 style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                 aria-label="LinkedIn" data-testid="social-linkedin">
                <FaLinkedin size={16} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full flex items-center justify-center border transition hover:bg-[var(--electric)]"
                 style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                 aria-label="YouTube" data-testid="social-youtube">
                <FaYoutube size={16} />
              </a>
            </div>
          </div>

          {/* Right: form */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-9 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
              <h3 className="font-heading font-extrabold text-xl sm:text-2xl" style={{ color: 'var(--text)' }}>
                {t.contact.formTitle}
              </h3>

              {status === 'success' ? (
                <div className="mt-7 py-8 flex flex-col items-center text-center" data-testid="contact-success">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
                       style={{ background: 'rgba(0,212,170,0.15)', border: '1px solid var(--teal)' }}>
                    <CheckCircle2 size={24} style={{ color: 'var(--teal)' }} />
                  </div>
                  <p className="font-body text-sm max-w-sm" style={{ color: 'var(--muted)' }}>
                    {t.contact.thanks}
                  </p>
                </div>
              ) : (
                <form onSubmit={submit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="field">
                      <label>{t.quote.fields.name} *</label>
                      <input required value={form.full_name}
                             onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                             data-testid="contact-input-name" />
                    </div>
                    <div className="field">
                      <label>{t.quote.fields.phone} *</label>
                      <input required value={form.phone}
                             onChange={(e) => setForm({ ...form, phone: e.target.value })}
                             placeholder="+998 XX XXX XX XX"
                             data-testid="contact-input-phone" />
                    </div>
                    <div className="field">
                      <label>{t.quote.fields.email}</label>
                      <input type="email" value={form.email}
                             onChange={(e) => setForm({ ...form, email: e.target.value })}
                             data-testid="contact-input-email" />
                    </div>
                    <div className="field">
                      <label>{t.quote.fields.subject}</label>
                      <select value={form.subject}
                              onChange={(e) => setForm({ ...form, subject: e.target.value })}
                              data-testid="contact-input-subject">
                        <option value="">—</option>
                        <option>Industrial Measurement</option>
                        <option>Chemical Reagents</option>
                        <option>Laboratory Instruments</option>
                        <option>Calibration / Service</option>
                        <option>General Inquiry</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label>{t.quote.fields.message} *</label>
                    <textarea required value={form.message}
                              onChange={(e) => setForm({ ...form, message: e.target.value })}
                              data-testid="contact-input-message" />
                  </div>

                  {errMsg && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                         style={{ background: 'rgba(255,90,90,0.1)', border: '1px solid rgba(255,90,90,0.4)', color: '#ff8585' }}>
                      <AlertCircle size={14} /> {errMsg}
                    </div>
                  )}

                  <button type="submit" disabled={status === 'loading'} className="btn-primary"
                          data-testid="contact-submit-btn">
                    {status === 'loading' ? (
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 border-2 border-[#061A2E] border-t-transparent rounded-full animate-spin" />
                        {lang === 'en' ? 'Sending…' : 'Отправка…'}
                      </span>
                    ) : (
                      <>{t.contact.send} <Send size={14} /></>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="mt-14 rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
          <iframe
            title="SOOHOW CENTRAL ASIA Location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d11985.523!2d69.279737!3d41.311081!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zVGFzaGtlbnQsIFV6YmVraXN0YW4!5e0!3m2!1sen!2s!4v1700000000000"
            width="100%"
            height="380"
            style={{ border: 0, filter: 'invert(0.92) hue-rotate(180deg) brightness(0.85)' }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            data-testid="contact-map"
          />
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mb-6" style={{ color: 'var(--text)' }}>
            {t.contact.faqTitle}
          </h3>
          <div>
            {FAQ.map((f, i) => (
              <div key={i} className={`faq-item ${openFaq === i ? 'open' : ''}`} data-testid={`faq-item-${i}`}>
                <div className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span>{f[lang].q}</span>
                  <ChevronDown size={18} className="faq-arrow" />
                </div>
                <div className="faq-a">{f[lang].a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
