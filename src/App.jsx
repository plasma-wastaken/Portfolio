import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Loader   from './components/Loader';
import Cursor   from './components/Cursor';
import Hero     from './components/Hero';
import About    from './components/About';
import Skills   from './components/Skills';
import Timeline from './components/Timeline';
import Projects from './components/Projects';
import Contact  from './components/Contact';
import Footer   from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [loading, setLoading] = useState(true);
  const lenisRef = useRef(null);

  /* Disable browser scroll restoration and force scroll to top on refresh */
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  /* Initialize Lenis once on mount */
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    /* Sync Lenis with GSAP ScrollTrigger */
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    /* Initial scroll to top */
    lenis.scrollTo(0, { immediate: true });

    return () => {
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
      lenis.destroy();
    };
  }, []);

  /* Control scroll availability based on loading state */
  useEffect(() => {
    if (!lenisRef.current) return;

    if (loading) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      lenisRef.current.start();
      ScrollTrigger.refresh();
    }
  }, [loading]);

  const handleLoaded = () => {
    setLoading(false);
  };

  return (
    <main className="w-full bg-[#080808] text-[#E8E3D9]">
      {/* Loading screen */}
      {loading && <Loader onComplete={handleLoaded} />}

      {/* Custom cursor */}
      <Cursor />

      {/* Page content — fades in after loader */}
      <div
        style={{
          opacity:    loading ? 0 : 1,
          transition: 'opacity 0.9s ease',
          pointerEvents: loading ? 'none' : 'auto',
        }}
      >
        <Hero />
        <About />
        <Skills />
        <Timeline />
        <Projects />
        <Contact />
        <Footer />
      </div>
    </main>
  );
}
