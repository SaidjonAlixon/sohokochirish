import { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { useApp } from '@/lib/AppContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function QuoteModal() {
  const { t, lang, quoteCtx, setQuoteCtx } = useApp();
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', company: '', quantity: '', message: '',
  });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (quoteCtx) {
      setStatus('idle');
      setErrMsg('');
      setForm({ full_name: '', phone: '', email: '', company: '', quantity: '', message: '' });
    }
  }, [quoteCtx]);

  if (!quoteCtx) return null;
  const product = quoteCtx.product || null;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) {
      setErrMsg(lang === 'en' ? 'Please fill in name and phone.' : 'Пожалуйста, заполните имя и телефон.');
      return;
    }
    setStatus('loading');
    setErrMsg('');
    try {
      const payload = {
        ...form,
        product_name: product ? (lang === 'ru' ? product.nameRu : product.name) : null,
        product_model: product ? product.model : null,
      };
      const res = await axios.post(`${API}/quote-request`, payload, { timeout: 15000 });
      if (res.status === 200) {
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
      setErrMsg(err?.response?.data?.detail || (lang === 'en' ? 'Network error. Please try again.' : 'Ошибка сети. Попробуйте снова.'));
    }
  };

  const close = () => setQuoteCtx(null);

  return (
    <div className="modal-overlay" onClick={close} data-testid="quote-modal">
      <div
        className="modal-card max-w-[640px]"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'modalIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <button
          onClick={close}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center border"
          style={{ borderColor: 'var(--border)', background: 'var(--card)', color: 'var(--text)' }}
          aria-label="Close"
          data-testid="quote-modal-close"
        >
          <X size={16} />
        </button>

        <div className="p-7 sm:p-9">
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase" style={{ color: 'var(--electric)' }}>
            / {t.quote.title}
          </span>
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mt-2" style={{ color: 'var(--text)' }}>
            {product ? (lang === 'ru' ? product.nameRu : product.name) : t.quote.title}
          </h3>
          <p className="mt-2 font-body text-sm" style={{ color: 'var(--muted)' }}>
            {t.quote.sub}
          </p>

          {status === 'success' ? (
            <div className="mt-7 py-10 flex flex-col items-center text-center" data-testid="quote-success">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                   style={{ background: 'rgba(0,212,170,0.15)', border: '1px solid var(--teal)' }}>
                <CheckCircle2 size={28} style={{ color: 'var(--teal)' }} />
              </div>
              <h4 className="font-heading font-bold text-xl" style={{ color: 'var(--text)' }}>
                {lang === 'en' ? 'Request Received' : 'Запрос получен'}
              </h4>
              <p className="mt-2 max-w-sm font-body text-sm" style={{ color: 'var(--muted)' }}>
                {t.quote.success}
              </p>
              <button onClick={close} className="btn-ghost mt-6">
                {lang === 'en' ? 'Close' : 'Закрыть'}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4">
              {product && (
                <div className="px-3 py-2 rounded-lg flex items-center justify-between font-mono text-xs"
                     style={{ background: 'rgba(0,168,232,0.08)', border: '1px solid rgba(0,168,232,0.3)' }}>
                  <span style={{ color: 'var(--muted)' }}>{t.quote.product}</span>
                  <span style={{ color: 'var(--electric)' }}>
                    {lang === 'ru' ? product.nameRu : product.name} ({product.model})
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="field">
                  <label>{t.quote.fields.name} *</label>
                  <input
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    data-testid="quote-input-name"
                  />
                </div>
                <div className="field">
                  <label>{t.quote.fields.phone} *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+998 XX XXX XX XX"
                    data-testid="quote-input-phone"
                  />
                </div>
                <div className="field">
                  <label>{t.quote.fields.email}</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    data-testid="quote-input-email"
                  />
                </div>
                <div className="field">
                  <label>{t.quote.fields.company}</label>
                  <input
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    data-testid="quote-input-company"
                  />
                </div>
              </div>

              <div className="field">
                <label>{t.quote.fields.quantity}</label>
                <input
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  data-testid="quote-input-quantity"
                />
              </div>

              <div className="field">
                <label>{t.quote.fields.message}</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  data-testid="quote-input-message"
                />
              </div>

              {errMsg && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                     style={{ background: 'rgba(255,90,90,0.1)', border: '1px solid rgba(255,90,90,0.4)', color: '#ff8585' }}>
                  <AlertCircle size={14} /> {errMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn-primary w-full"
                data-testid="quote-submit-btn"
              >
                {status === 'loading' ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 border-2 border-[#061A2E] border-t-transparent rounded-full animate-spin" />
                    {lang === 'en' ? 'Sending…' : 'Отправка…'}
                  </span>
                ) : (
                  <>{t.quote.send} <Send size={14} /></>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
      <style>{`
        @keyframes modalIn { from { opacity: 0; transform: scale(0.96) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      `}</style>
    </div>
  );
}
