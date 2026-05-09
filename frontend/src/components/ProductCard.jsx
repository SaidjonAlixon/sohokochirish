import { useEffect, useRef } from 'react';
import VanillaTilt from 'vanilla-tilt';
import { ArrowUpRight, FileText } from 'lucide-react';
import { useApp } from '@/lib/AppContext';

export default function ProductCard({ product, onOpen, onQuote }) {
  const ref = useRef(null);
  const { t, lang } = useApp();

  useEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    VanillaTilt.init(ref.current, {
      max: 8,
      scale: 1.03,
      speed: 400,
      perspective: 1000,
      glare: true,
      'max-glare': 0.15,
    });
    const node = ref.current;
    return () => { node?.vanillaTilt && node.vanillaTilt.destroy(); };
  }, [product.id]);

  const name = lang === 'ru' ? product.nameRu : product.name;
  const spec = lang === 'ru' ? product.specRu : product.spec;

  return (
    <div ref={ref} className="product-card" data-testid={`product-card-${product.id}`}>
      <div className="img-wrap">
        {product.badges.includes('NEW') && <span className="badge-new">NEW</span>}
        {product.badges.includes('BESTSELLER') && <span className="badge-best">BESTSELLER</span>}
        <img
          src=""
          alt={name}
          loading="lazy"
          decoding="async"
          style={{ display: 'none' }}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
        <div className="placeholder-grid">
          <div className="placeholder-model">{product.model}</div>
          <div className="placeholder-brand">{product.brand}</div>
        </div>
        <button
          onClick={() => onOpen(product)}
          className="absolute bottom-3 right-3 z-10 px-3 py-2 rounded-full flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest"
          style={{ background: 'rgba(6,26,46,0.85)', backdropFilter: 'blur(8px)', color: 'var(--electric)', border: '1px solid var(--border)' }}
          data-testid={`product-view-${product.id}`}
        >
          {t.products.viewDetails} <ArrowUpRight size={11} />
        </button>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: 'var(--muted)' }}>
          {product.brand}
        </span>
        <h3 className="font-heading font-bold text-lg mt-1.5 leading-tight" style={{ color: 'var(--text)' }}>
          {name}
        </h3>
        <div className="font-mono text-xs mt-2" style={{ color: 'var(--electric)' }}>
          {product.model}
        </div>
        <p className="font-body text-sm mt-2 line-clamp-2" style={{ color: 'var(--muted)' }}>
          {spec}
        </p>
        <div className="my-4 h-px" style={{ background: 'var(--border)' }} />
        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={() => onQuote(product)}
            className="flex-1 py-2.5 rounded-full font-heading text-xs uppercase tracking-widest transition"
            style={{ background: 'var(--electric)', color: '#061A2E' }}
            data-testid={`product-getprice-${product.id}`}
          >
            {t.products.getPrice}
          </button>
          <button
            onClick={() => onQuote(product)}
            className="px-4 py-2.5 rounded-full border font-heading text-xs uppercase tracking-widest transition flex items-center gap-1.5"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
            data-testid={`product-request-${product.id}`}
          >
            <FileText size={11} /> {t.products.request}
          </button>
        </div>
      </div>
    </div>
  );
}
