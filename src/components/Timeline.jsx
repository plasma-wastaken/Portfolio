import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ITEMS = [
  {
    side: 'left',
    period: '2024 – 2028',
    title: 'B.Tech, Computer Science',
    org: 'LNCT Group of Colleges · Bhopal',
    points: ['Focus: Machine Learning, Data Structures & Algorithms, Database Systems.'],
  },
  {
    side: 'right',
    period: '2026',
    title: 'AI & Deep Learning Intern',
    org: 'Refftonix · Remote',
    points: [
      'Designed and deployed end-to-end ML models within a cross-functional team.',
      'Full model lifecycle: preprocessing, training, hyperparameter tuning, deployment.',
      'Translated business requirements into production-ready AI prototypes.',
    ],
  },
  {
    side: 'left',
    period: '2026',
    title: 'National Hackathon — Winner',
    org: 'Best Implementation Award · AR Gifting Platform',
    points: [
      'Built an AR-based smart gifting platform with voice chatbot and ML recommendations.',
      'Awarded Best Implementation Award at national level.',
    ],
  },
];

export default function Timeline() {
  const sectionRef = useRef(null);
  const fillRef    = useRef(null);
  const sparkRef   = useRef(null);
  const trackRef   = useRef(null);

  /* ── Scroll-driven fill + lightning spark ─────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(fillRef.current, { scaleY: 0, transformOrigin: 'top center' });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 45%',
        end:   'bottom 65%',
        scrub: 0.4,
        onUpdate(self) {
          const p     = self.progress;
          const trackH = trackRef.current ? trackRef.current.offsetHeight : 1;

          gsap.set(fillRef.current, { scaleY: p });
          gsap.set(sparkRef.current, { y: p * trackH - 5 });

          const vel  = Math.abs(self.getVelocity());
          const glow = Math.min(vel / 600, 1);
          sparkRef.current.style.boxShadow = [
            `0 0 ${4 + glow * 18}px ${2 + glow * 8}px rgba(201,168,76,${0.4 + glow * 0.55})`,
            `0 0 ${2 + glow * 8}px ${1 + glow * 4}px rgba(255,220,90,${0.2 + glow * 0.5})`,
          ].join(', ');
        },
      });
    }, sectionRef);

    /* Idle pulse */
    gsap.to(sparkRef.current, {
      boxShadow: '0 0 10px 4px rgba(201,168,76,0.6), 0 0 4px 1px rgba(255,220,90,0.3)',
      duration: 1.2, ease: 'sine.inOut', repeat: -1, yoyo: true,
    });

    return () => ctx.revert();
  }, []);

  /* ── Card entrance animations ──────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.tl-left').forEach(el => {
        gsap.fromTo(el, { opacity: 0, x: -40 },
          { opacity: 1, x: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%' } });
      });
      gsap.utils.toArray('.tl-right').forEach(el => {
        gsap.fromTo(el, { opacity: 0, x: 40 },
          { opacity: 1, x: 0, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%' } });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative w-full py-28 md:py-40 hairline-top"
      /* ── Section becomes a flex column so we can truly centre the inner block ── */
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      {/* Section label — centred with the content block */}
      <div style={{ width: '100%', maxWidth: 860 }}>
        <span className="block font-mono text-[10px] tracking-[.22em] text-[#7A7672] uppercase mb-16 px-4">
          Experience
        </span>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────
          CENTRED BLOCK — fixed pixel width so mx-auto always works
      ───────────────────────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 860,
          padding: '0 16px',
        }}
      >
        {/* ── Vertical centre line ── */}
        <div
          ref={trackRef}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 1,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          {/* Dim track */}
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(232,227,217,.07)' }} />

          {/* Gold fill */}
          <div
            ref={fillRef}
            style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'linear-gradient(to bottom, #C9A84C, rgba(201,168,76,.22) 85%, transparent)',
              transformOrigin: 'top',
            }}
          />

          {/* Diamond lightning spark */}
          <div
            ref={sparkRef}
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              transform: 'translateX(-50%) rotate(45deg)',
              width: 11,
              height: 11,
              background: '#E5C440',
              boxShadow: '0 0 6px 2px rgba(201,168,76,0.4)',
              zIndex: 10,
            }}
          />
        </div>

        {/* ── Timeline rows ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5rem' }}>
          {ITEMS.map((item, i) => (
            <div
              key={i}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 40px 1fr',
                alignItems: 'start',
                position: 'relative',
              }}
            >
              {/* LEFT CELL */}
              <div
                className={item.side === 'left' ? 'tl-left' : ''}
                style={{ paddingRight: 28, textAlign: 'right' }}
              >
                {item.side === 'left' && (
                  <>
                    <span style={{ display: 'block', fontFamily: '"Space Mono", monospace', fontSize: 10, color: '#C9A84C', letterSpacing: '0.2em', marginBottom: 4 }}>
                      {item.period}
                    </span>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#E8E3D9', fontSize: 'clamp(1rem,1.6vw,1.2rem)', lineHeight: 1.3, marginBottom: 4 }}>
                      {item.title}
                    </h3>
                    <p style={{ fontFamily: '"Space Mono", monospace', fontSize: 10, color: '#7A7672', marginBottom: 14 }}>
                      {item.org}
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {item.points.map((pt, j) => (
                        <li key={j} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', gap: 8, fontSize: 13, color: '#7A7672', lineHeight: 1.6 }}>
                          <span>{pt}</span>
                          <span style={{ color: '#C9A84C', flexShrink: 0, marginTop: 2 }}>—</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              {/* CENTRE DOT — sits exactly on the line */}
              <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 6, zIndex: 2 }}>
                <div
                  style={{
                    width: 12, height: 12,
                    borderRadius: '50%',
                    background: '#C9A84C',
                    border: '2.5px solid #080808',
                    boxShadow: '0 0 0 4px rgba(201,168,76,.15)',
                    flexShrink: 0,
                  }}
                />
              </div>

              {/* RIGHT CELL */}
              <div
                className={item.side === 'right' ? 'tl-right' : ''}
                style={{ paddingLeft: 28, textAlign: 'left' }}
              >
                {item.side === 'right' && (
                  <>
                    <span style={{ display: 'block', fontFamily: '"Space Mono", monospace', fontSize: 10, color: '#C9A84C', letterSpacing: '0.2em', marginBottom: 4 }}>
                      {item.period}
                    </span>
                    <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#E8E3D9', fontSize: 'clamp(1rem,1.6vw,1.2rem)', lineHeight: 1.3, marginBottom: 4 }}>
                      {item.title}
                    </h3>
                    <p style={{ fontFamily: '"Space Mono", monospace', fontSize: 10, color: '#7A7672', marginBottom: 14 }}>
                      {item.org}
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {item.points.map((pt, j) => (
                        <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: '#7A7672', lineHeight: 1.6 }}>
                          <span style={{ color: '#C9A84C', flexShrink: 0, marginTop: 2 }}>—</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
