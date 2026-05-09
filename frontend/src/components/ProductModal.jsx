import { X, Send, Share2, FileText, Phone } from 'lucide-react';
import { useApp } from '@/lib/AppContext';
import { PRODUCTS, CATEGORIES } from '@/lib/products';

export default function ProductModal() {
  const { t, lang, productModal, setProductModal, setQuoteCtx } = useApp();
  if (!productModal) return null;

  const p = productModal;
  const name = lang === 'ru' ? p.nameRu : p.name;
  const desc = lang === 'ru' ? p.descriptionRu : p.description;
  const cat = CATEGORIES.find(c => c.id === p.category)?.[lang] || p.category;

  const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);

  const closeAndQuote = () => {
    setQuoteCtx({ product: p });
    setProductModal(null);
  };

  return (
    <div className="modal-overlay" onClick={() => setProductModal(null)} data-testid="product-modal">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setProductModal(null)}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center border"
          style={{ borderColor: 'var(--border)', background: 'var(--card)', color: 'var(--text)' }}
          aria-label="Close"
          data-testid="product-modal-close"
        >
          <X size={16} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image */}
          <div className="relative aspect-square md:aspect-auto md:min-h-[480px] overflow-hidden flex flex-col items-center justify-center gap-3"
               style={{
                 backgroundImage:
                   'linear-gradient(135deg, #0a1828 0%, #0f1923 60%, #061A2E 100%)',
               }}>
            {p.badges.includes('NEW') && <span className="badge-new">NEW</span>}
            {p.badges.includes('BESTSELLER') && <span className="badge-best">BESTSELLER</span>}
            <div className="absolute inset-0 opacity-60"
                 style={{
                   backgroundImage:
                     'repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(0,168,232,0.07) 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(0,168,232,0.07) 40px)',
                 }} />
            <div className="relative w-44 h-44 rounded-full border flex items-center justify-center"
                 style={{ borderColor: 'rgba(0,168,232,0.4)', boxShadow: '0 0 80px rgba(0,168,232,0.18) inset' }}>
              <div className="absolute w-24 h-24 rounded-full border border-dashed"
                   style={{ borderColor: 'rgba(0,168,232,0.55)', animation: 'spin-slow 18s linear infinite' }} />
              <div className="font-mono text-sm tracking-[0.25em] relative" style={{ color: 'var(--electric)' }}>
                {p.model.split('-')[0]}
              </div>
            </div>
            <div className="relative font-mono text-xs tracking-[0.2em] uppercase mt-3" style={{ color: 'var(--electric)' }}>
              {p.model}
            </div>
            <div className="relative font-display text-3xl tracking-wider" style={{ color: 'rgba(255,255,255,0.9)' }}>
              {p.brand}
            </div>
          </div>

          {/* Info */}
          <div className="p-7 sm:p-9">
            <div className="font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: 'var(--muted)' }}>
              {cat}
            </div>
            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl mt-2" style={{ color: 'var(--text)' }}>
              {name}
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="px-3 py-1 rounded-full" style={{ background: 'rgba(0,168,232,0.1)', color: 'var(--electric)' }}>
                {t.products.brand}: {p.brand}
              </span>
              <span className="px-3 py-1 rounded-full" style={{ background: 'rgba(0,212,170,0.1)', color: 'var(--teal)' }}>
                {t.products.modelLbl}: {p.model}
              </span>
            </div>

            <p className="mt-5 font-body text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              {desc}
            </p>

            {/* Specs */}
            <div className="mt-5 rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
              <table className="w-full font-mono text-xs">
                <tbody>
                  {p.specs.map((s, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td className="px-4 py-2.5 uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{s[0]}</td>
                      <td className="px-4 py-2.5 text-right" style={{ color: 'var(--text)' }}>{s[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 font-mono text-[11px] uppercase tracking-widest"
                 style={{ color: 'var(--teal)' }}>
              ● {t.products.onRequest}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button onClick={closeAndQuote} className="btn-primary flex-1" data-testid="product-modal-quote">
                <Send size={14} /> {t.quote.title}
              </button>
              <button onClick={closeAndQuote} className="btn-ghost flex-1" data-testid="product-modal-order">
                <Phone size={14} /> {t.products.placeOrder}
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4 font-mono text-[11px] uppercase tracking-widest">
              <button className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}
                      data-testid="product-datasheet">
                <FileText size={12} /> {t.products.datasheet}
              </button>
              <span className="w-px h-4" style={{ background: 'var(--border)' }} />
              <button className="flex items-center gap-1.5" style={{ color: 'var(--muted)' }}>
                <Share2 size={12} /> Share
              </button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="px-7 sm:px-9 pb-9">
            <h4 className="font-heading font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>
              {t.products.relatedTitle}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {related.map(r => (
                <button
                  key={r.id}
                  onClick={() => { setProductModal(r); }}
                  className="text-left p-3 rounded-lg border transition hover:border-[var(--electric)]"
                  style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.02)' }}
                  data-testid={`related-${r.id}`}
                >
                  <div className="aspect-square rounded overflow-hidden mb-2 relative flex items-center justify-center"
                       style={{ background: 'linear-gradient(135deg, #0a1828, #0f1923)' }}>
                    <div className="w-14 h-14 rounded-full border flex items-center justify-center"
                         style={{ borderColor: 'rgba(0,168,232,0.4)' }}>
                      <span className="font-mono text-[9px] tracking-widest" style={{ color: 'var(--electric)' }}>
                        {r.model.split('-')[0]}
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                    {r.brand}
                  </div>
                  <div className="font-heading text-sm mt-1 line-clamp-2" style={{ color: 'var(--text)' }}>
                    {lang === 'ru' ? r.nameRu : r.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
