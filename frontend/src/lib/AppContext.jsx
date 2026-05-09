import React, { createContext, useContext, useEffect, useState } from 'react';
import { STR } from '@/lib/i18n';

const AppCtx = createContext(null);

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark');
  const [lang, setLang] = useState('en');
  const [activeSection, setActiveSection] = useState('home');
  const [searchOpen, setSearchOpen] = useState(false);
  const [quoteCtx, setQuoteCtx] = useState(null); // { product } or {} for general
  const [productModal, setProductModal] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('soohow-theme');
    const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (sysDark ? 'dark' : 'dark'); // dark default per spec
    setTheme(initial);
    const storedLang = localStorage.getItem('soohow-lang');
    if (storedLang === 'ru' || storedLang === 'en') setLang(storedLang);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('soohow-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('soohow-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = STR[lang];

  return (
    <AppCtx.Provider value={{
      theme, setTheme, lang, setLang, t,
      activeSection, setActiveSection,
      searchOpen, setSearchOpen,
      quoteCtx, setQuoteCtx,
      productModal, setProductModal,
    }}>
      {children}
    </AppCtx.Provider>
  );
};

export const useApp = () => useContext(AppCtx);
