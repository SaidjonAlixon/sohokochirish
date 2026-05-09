import { useState, useMemo } from 'react';
import { useApp } from '@/lib/AppContext';
import { CATEGORIES, PRODUCTS } from '@/lib/products';
import ProductCard from './ProductCard';

export default function Products() {
  const { t, lang, setQuoteCtx, setProductModal } = useApp();
  const [active, setActive] = useState('all');

  const filtered = useMemo(() => {
    if (active === 'all') return PRODUCTS;
    return PRODUCTS.filter(p => p.category === active);
  }, [active]);

  const counts = useMemo(() => {
    const m = { all: PRODUCTS.length };
    PRODUCTS.forEach(p => { m[p.category] = (m[p.category] || 0) + 1; });
    return m;
  }, []);

  return (
    <section id="products" className="section relative" data-testid="products-section">
      <div className="container-x">
        {/* Header */}
        <div className="relative mb-14">
          <span className="section-ghost" aria-hidden="true">{t.products.number}</span>
          <div className="relative pt-12">
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase" style={{ color: 'var(--electric)' }}>
              / {t.products.number} — {t.nav.products}
            </span>
            <h2 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl mt-3" style={{ color: 'var(--text)' }}>
              {t.products.title}
            </h2>
            <p className="mt-5 max-w-2xl text-base sm:text-lg" style={{ color: 'var(--muted)' }}>
              {t.products.sub}
            </p>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-10 -mx-2 px-2 scrollbar-thin"
             style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`filter-pill ${active === c.id ? 'active' : ''}`}
              data-testid={`filter-${c.id}`}
            >
              <span>{c[lang]}</span>
              <span className="count">{counts[c.id] || 0}</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                onOpen={setProductModal}
                onQuote={(prod) => setQuoteCtx({ product: prod })}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center font-body" style={{ color: 'var(--muted)' }}>
            {t.products.noResults}
          </div>
        )}
      </div>
    </section>
  );
}
