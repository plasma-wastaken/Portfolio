import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Four concise narrative moments — all real resume data */
const MOMENTS = [
  {
    year: '2024',
    line: 'Started B.Tech in Artificial Intelligence & Machine Learning at LNCT Bhopal.',
  },
  {
    year: '2026',
    line: 'Won a National Hackathon — Best Implementation Award.',
  },
  {
    year: '2026 →',
    line: 'AI & Deep Learning Intern at Refftonix, building end-to-end ML models.',
  },
  {
    year: 'Now',
    line: 'Seeking Software Engineering internships to deploy AI at scale.',
  },
];

export default function About() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      /* Reveal headline */
      gsap.fromTo('.about-headline',
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: '.about-headline', start: 'top 82%' },
        }
      );

      /* Moment rows — stagger on scroll */
      gsap.fromTo('.moment-row',
        { opacity: 0, x: -24 },
        {
          opacity: 1, x: 0, stagger: .14, duration: .9, ease: 'power3.out',
          scrollTrigger: { trigger: '.moment-row', start: 'top 85%' },
        }
      );

      /* Word scrub on the big tagline */
      const words = gsap.utils.toArray('.scrub-word');
      words.forEach((w, i) => {
        gsap.fromTo(w,
          { opacity: .12 },
          {
            opacity: 1, duration: .5,
            scrollTrigger: {
              trigger: '.about-tagline',
              start: `top+=${i * 40} 70%`,
              end:   `top+=${i * 40 + 80} 50%`,
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  /* Split a string into scrub-word spans */
  const splitWords = (text) =>
    text.split(' ').map((w, i) => (
      <React.Fragment key={i}>
        <span className="scrub-word inline">{w}</span>
        {' '}
      </React.Fragment>
    ));

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full py-28 md:py-40 px-6 md:px-16 hairline-top"
    >
      {/* Section label */}
      <span className="block font-mono text-[10px] tracking-[.22em] text-[#7A7672] uppercase mb-10">
        About
      </span>

      {/* Big scrollable tagline */}
      <p
        className="about-tagline font-display font-bold text-[#E8E3D9] leading-[1.1] mb-20"
        style={{ fontSize: 'clamp(1.9rem, 4.5vw, 4rem)' }}
      >
        {splitWords('Building intelligent systems at the intersection of AI and software engineering.')}
      </p>

      {/* Divider */}
      <div className="w-full hairline-top mb-16" />

      {/* Moment rows */}
      <div className="flex justify-center w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 max-w-3xl w-full">
          {MOMENTS.map((m) => (
            <div
              key={m.year}
              className="moment-row flex flex-col items-center text-center gap-2 py-4 border-b border-[rgba(232,227,217,.07)]"
            >
              <span className="font-mono text-xs text-[#C9A84C] tracking-widest">
                {m.year}
              </span>
              <p className="font-body text-sm text-[#7A7672] leading-relaxed max-w-xs">{m.line}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
