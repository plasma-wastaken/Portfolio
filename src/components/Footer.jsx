import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const sectionRef  = useRef(null);
  const ringRef     = useRef(null);
  const headRef     = useRef(null);
  const canvasRef   = useRef(null); // Particle canvas ref

  useEffect(() => {
    const ctx = gsap.context(() => {
      /* Headline reveal */
      gsap.fromTo('.footer-line',
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0, opacity: 1, stagger: .12, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
        }
      );

      /* Ring scale in */
      gsap.fromTo(ringRef.current,
        { scale: .7, opacity: 0 },
        {
          scale: 1, opacity: 1, duration: 1.8, ease: 'expo.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' },
        }
      );

      /* Slow continuous ring rotation */
      gsap.to(ringRef.current, {
        rotation: 360, duration: 30, ease: 'none', repeat: -1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  /* ── Particle Network Canvas (Parallel Universe Aesthetic) ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let W = canvas.width;
    let H = canvas.height;

    const pts = Array.from({ length: 90 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.2
    }));

    const onResize = () => {
      if (!canvasRef.current || !sectionRef.current) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = sectionRef.current.offsetHeight;
    };
    window.addEventListener('resize', onResize);
    onResize();

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      
      // Update & draw pts
      for (let i = 0; i < pts.length; i++) {
        let p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        
        // Wrap around bounds
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,227,217,${p.opacity})`;
        ctx.fill();

        for (let j = i + 1; j < pts.length; j++) {
          let p2 = pts[j];
          let dx = p.x - p2.x;
          let dy = p.y - p2.y;
          let dist = dx * dx + dy * dy;
          // Connect particles within a certain distance
          if (dist < 15000) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            // Draw lines with a gold tint blending to the background
            ctx.strokeStyle = `rgba(201,168,76,${(1 - dist / 15000) * 0.25})`;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  return (
    <footer
      ref={sectionRef}
      className="relative w-full min-h-[85vh] flex flex-col justify-between overflow-hidden hairline-top"
    >
      {/* ── Visual Particle Canvas ── */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Ambient radial glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-[50%] bg-[radial-gradient(ellipse,rgba(201,168,76,.08),transparent_70%)] pointer-events-none" style={{ zIndex: 1 }} />

      {/* Big rotating ring (decorative) */}
      <div
        ref={ringRef}
        className="absolute left-1/2 bottom-[-28%] -translate-x-1/2 w-[520px] h-[520px] rounded-full border border-[rgba(232,227,217,.06)] pointer-events-none"
        style={{ zIndex: 1 }}
      >
        <div className="absolute inset-8 rounded-full border border-dashed border-[rgba(232,227,217,.04)]" />
      </div>

      {/* Headline */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div ref={headRef} className="overflow-hidden mb-2">
          <p className="footer-line font-mono text-[10px] tracking-[.28em] text-[#7A7672] uppercase mb-10 block">
            Open to internships · Bhopal, India
          </p>
        </div>

        <div className="overflow-hidden mb-1">
          <h2
            className="footer-line font-display font-bold text-[#E8E3D9] leading-[.92]"
            style={{ fontSize: 'clamp(2.8rem, 9vw, 8rem)' }}
          >
            Let's work
          </h2>
        </div>
        <div className="overflow-hidden mb-10">
          <h2
            className="footer-line font-display font-bold text-[#C9A84C] leading-[.92]"
            style={{ fontSize: 'clamp(2.8rem, 9vw, 8rem)' }}
          >
            together.
          </h2>
        </div>

        <div className="overflow-hidden">
          <a
            href="mailto:ytplasma6@gmail.com"
            className="footer-line inline-block font-mono text-sm text-[#7A7672] tracking-widest hover:text-[#E8E3D9] transition-colors duration-300 border-b border-[rgba(232,227,217,.15)] pb-0.5"
          >
            ytplasma6@gmail.com
          </a>
        </div>
      </div>

      {/* Bottom footer bar */}
      <div className="relative z-10 hairline-top px-6 md:px-16 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-mono text-[#7A7672] tracking-wider">
        <span>© 2026 Tanmay Parashar</span>

        <div className="flex items-center gap-6">
          <a href="https://github.com/plasma-wastaken"                        target="_blank" rel="noreferrer" className="hover:text-[#E8E3D9] transition-colors">GitHub</a>
          <a href="https://www.linkedin.com/in/tanmay-parashar-360642385/"   target="_blank" rel="noreferrer" className="hover:text-[#E8E3D9] transition-colors">LinkedIn</a>
          <a href="https://instagram.com/sneegsneak"                          target="_blank" rel="noreferrer" className="hover:text-[#E8E3D9] transition-colors">Instagram</a>
        </div>

        <span>Available for internships</span>
      </div>
    </footer>
  );
}
