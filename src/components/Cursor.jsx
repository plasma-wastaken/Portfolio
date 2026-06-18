import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function Cursor() {
  const dotRef   = useRef(null);
  const ringRef  = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(hover:none)').matches) return;

    const dot  = dotRef.current;
    const ring = ringRef.current;

    const xDot  = gsap.quickTo(dot,  'x', { duration: 0.1 });
    const yDot  = gsap.quickTo(dot,  'y', { duration: 0.1 });
    const xRing = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power2.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power2.out' });

    const move = (e) => {
      xDot(e.clientX - 3);
      yDot(e.clientY - 3);
      xRing(e.clientX - 16);
      yRing(e.clientY - 16);
    };

    const expand = () =>
      gsap.to(ring, { scale: 1.8, borderColor: '#C9A84C', duration: 0.3 });
    const shrink = () =>
      gsap.to(ring, { scale: 1,   borderColor: 'rgba(232,227,217,.35)', duration: 0.3 });

    const attach = () => {
      document.querySelectorAll('a,button,[data-cursor]').forEach((el) => {
        el.addEventListener('mouseenter', expand);
        el.addEventListener('mouseleave', shrink);
      });
    };

    window.addEventListener('mousemove', move);
    attach();
    const obs = new MutationObserver(attach);
    obs.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', move);
      obs.disconnect();
    };
  }, []);

  return (
    <>
      {/* Inner dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#E8E3D9] pointer-events-none z-[999] hidden md:block"
      />
      {/* Outer ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-[rgba(232,227,217,.35)] pointer-events-none z-[999] hidden md:block mix-blend-difference"
      />
    </>
  );
}
