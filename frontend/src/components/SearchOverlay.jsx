import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '@/lib/AppContext';
import { PRODUCTS, CATEGORIES } from '@/lib/products';

export default function SearchOverlay() {
  const { t, lang, searchOpen, setSearchOpen, setProductModal } = useApp();
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      setQ(''); setDebounced('');
      setTimeout(() => inputRef.current?.focus(), 50);
      const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false); };
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
      return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    }
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    const tm = setTimeout(() => setDebounced(q.trim().toLowerCase()), 250);
    return () => clearTimeout(tm);
  }, [q]);

  if (!searchOpen) return null;

  const results = debounced
    ? PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(debounced) ||
        p.nameRu.toLowerCase().includes(debounced) ||
        p.model.toLowerCase().includes(debounced) ||
        p.brand.toLowerCase().includes(debounced)
      )
    : [];

  return (
    <div className="search-overlay" data-testid="search-overlay">
      <div className="container-x">
        <div className="flex items-center gap-3">
          <Search size={20} style={{ color: 'var(--electric)' }} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.search.placeholder}
            className="flex-1 bg-transparent outline-none font-heading text-2xl sm:text-3xl"
            style={{ color: 'var(--text)' }}
            data-testid="search-input"
          />
          <button onClick={() => setSearchOpen(false)} className="w-10 h-10 rounded-full flex items-center justify-center border"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                  aria-label="Close" data-testid="search-close-btn">
            <X size={16} />
          </button>
        </div>
        <div className="h-px mt-4" style={{ background: 'var(--border)' }} />

        {!debounced && (
          <div className="mt-8">
            <div className="font-mono text-[11px] tracking-[0.3em] uppercase mb-4" style={{ color: 'var(--muted)' }}>
              {t.search.recent}
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.slice(1).map(c => (
                <button key={c.id} onClick={() => setQ(c[lang])} className="filter-pill" data-testid={`search-tag-${c.id}`}>
                  {c[lang]}
                </button>
              ))}
            </div>
          </div>
        )}

        {debounced && (
          <div className="mt-8">
            {results.length === 0 ? (
              <div className="font-body text-sm py-12 text-center" style={{ color: 'var(--muted)' }}>
                {t.search.empty}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="search-results">
                {results.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setProductModal(p); setSearchOpen(false); }}
                    className="text-left p-4 rounded-lg border flex gap-3 transition hover:border-[var(--electric)]"
                    style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
                    data-testid={`search-result-${p.id}`}
                  >
                    <div className="w-16 h-16 rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #0a1828, #0f1923)' }}>
                      <span className="font-mono text-[9px] tracking-widest" style={{ color: 'var(--electric)' }}>
                        {p.model.split('-')[0]}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
                        {p.brand}
                      </div>
                      <div className="font-heading font-bold text-sm mt-0.5 line-clamp-2" style={{ color: 'var(--text)' }}>
                        {lang === 'ru' ? p.nameRu : p.name}
                      </div>
                      <div className="font-mono text-xs mt-1" style={{ color: 'var(--electric)' }}>{p.model}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
