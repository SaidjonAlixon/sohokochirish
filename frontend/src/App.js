import { useEffect } from 'react';
import { AppProvider, useApp } from '@/lib/AppContext';
import LoadingScreen from '@/components/LoadingScreen';
import CustomCursor from '@/components/CustomCursor';
import CursorAura from '@/components/CursorAura';
import GlobalBackground from '@/components/GlobalBackground';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import StatsStrip from '@/components/StatsStrip';
import About from '@/components/About';
import Products from '@/components/Products';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import QuoteModal from '@/components/QuoteModal';
import ProductModal from '@/components/ProductModal';
import SearchOverlay from '@/components/SearchOverlay';

function ActiveSectionTracker() {
  const { setActiveSection } = useApp();
  useEffect(() => {
    const ids = ['home', 'about', 'products', 'contact'];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) setActiveSection(e.target.id);
        });
      },
      { threshold: 0.3, rootMargin: '-100px 0px -40% 0px' }
    );
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [setActiveSection]);
  return null;
}

function Reveal() {
  // Generic reveal-on-scroll for elements with .reveal class
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return null;
}

function Site() {
  return (
    <>
      <LoadingScreen />
      <GlobalBackground />
      <div className="bg-vignette" />
      <div className="noise-overlay" />
      <CursorAura />
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <StatsStrip />
        <About />
        <Products />
        <Contact />
      </main>
      <Footer />
      <QuoteModal />
      <ProductModal />
      <SearchOverlay />
      <ActiveSectionTracker />
      <Reveal />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Site />
    </AppProvider>
  );
}
