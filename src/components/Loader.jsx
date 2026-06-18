import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export default function Loader({ onComplete }) {
  const [count, setCount]    = useState(0);
  const containerRef         = useRef(null);
  const numberRef            = useRef(null);
  const circleRef            = useRef(null);
  const labelRef             = useRef(null);
  const ringWrapRef          = useRef(null);
  const glowRef              = useRef(null);
  const starsRef             = useRef(null);
  const vortexRef            = useRef(null);
  const playVortexRef        = useRef(null);

  /* ── Background star canvas ─────────────────── */
  useEffect(() => {
    const canvas = starsRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const pts = Array.from({ length: 100 }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  0.3 + Math.random() * 1.0,
      a:  0.05 + Math.random() * 0.28,
      tw: Math.random() * Math.PI * 2,
      ts: 0.15 + Math.random() * 0.65,
    }));

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let t = 0;
    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        const twinkle = 0.45 + 0.55 * Math.sin(t * p.ts + p.tw);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,227,217,${p.a * twinkle})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  /* ── Portal vortex transition ───────────────── */
  // Stored in a ref so the counter useEffect can call it safely
  playVortexRef.current = (onDone) => {
    const canvas = vortexRef.current;
    if (!canvas) { onDone?.(); return; }

    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const ctx = canvas.getContext('2d');
    canvas.style.display = 'block';

    const cx = W / 2;
    const cy = H / 2;
    let t    = 0;
    let raf;
    const TOTAL = 2.2;   // total vortex duration in seconds (at ~60 fps)

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const draw = () => {
      t += 1 / 60;

      const progress = Math.min(t / TOTAL, 1);
      ctx.clearRect(0, 0, W, H);

      const tunnelPhase = Math.min(progress / 0.72, 1);  // 0→1 in first 72%
      const flashPhase  = Math.max((progress - 0.72) / 0.28, 0); // 0→1 in last 28%

      /* ── Black base ──────────────────────────── */
      ctx.fillStyle = `rgba(8,8,8,${0.92 + tunnelPhase * 0.08})`;
      ctx.fillRect(0, 0, W, H);

      if (tunnelPhase < 1) {
        /* ── Concentric tunnel rings (zoom-in) ── */
        const RINGS = 28;
        for (let i = 0; i < RINGS; i++) {
          const phase = ((i / RINGS) + t * 1.1) % 1;
          const r     = phase * Math.max(W, H) * 0.9;
          const alpha = (1 - phase) * 0.45 * tunnelPhase;
          const thick = (1 - phase) * 3.5;

          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(201,168,76,${alpha})`;
          ctx.lineWidth   = thick;
          ctx.stroke();

          // Inner bone-white ring every 4
          if (i % 4 === 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(232,227,217,${alpha * 0.3})`;
            ctx.lineWidth   = thick * 0.4;
            ctx.stroke();
          }
        }

        /* ── Spiral speed-lines ──────────────── */
        const STREAKS = 32;
        for (let i = 0; i < STREAKS; i++) {
          const baseAngle  = (i / STREAKS) * Math.PI * 2;
          const rotAngle   = baseAngle + t * 2.2;
          ctx.save();
          ctx.globalAlpha  = 0.14 * tunnelPhase;
          ctx.beginPath();

          for (let j = 0; j <= 80; j++) {
            const f  = j / 80;
            const r2 = f * Math.max(W, H) * 0.85;
            const a2 = rotAngle + f * Math.PI * 2.0;
            const px = cx + Math.cos(a2) * r2;
            const py = cy + Math.sin(a2) * r2;
            j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }

          const sg = ctx.createLinearGradient(
            cx, cy,
            cx + Math.cos(rotAngle) * Math.max(W, H) * 0.8,
            cy + Math.sin(rotAngle) * Math.max(W, H) * 0.8
          );
          sg.addColorStop(0, `rgba(255,235,150,${0.85 * tunnelPhase})`);
          sg.addColorStop(0.4, `rgba(210,168,60,${0.45 * tunnelPhase})`);
          sg.addColorStop(1,   'rgba(201,168,76,0)');
          ctx.strokeStyle = sg;
          ctx.lineWidth   = 0.7;
          ctx.stroke();
          ctx.restore();
        }

        /* ── Growing central core glow ───────── */
        const coreR = tunnelPhase * Math.min(W, H) * 0.30;
        const core  = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
        core.addColorStop(0,   `rgba(255,252,235,${Math.min(1, tunnelPhase * 1.1)})`);
        core.addColorStop(0.12,`rgba(255,228,140,${Math.min(0.9, tunnelPhase * 0.95)})`);
        core.addColorStop(0.3, `rgba(220,175,60, ${Math.min(0.6, tunnelPhase * 0.65)})`);
        core.addColorStop(0.6, `rgba(160,110,20, ${Math.min(0.25, tunnelPhase * 0.28)})`);
        core.addColorStop(1,   'rgba(0,0,0,0)');
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, W, H);

        /* ── Particle debris flung outward ───── */
        if (tunnelPhase > 0.3) {
          const DEBRIS = 60;
          for (let i = 0; i < DEBRIS; i++) {
            const da    = (i / DEBRIS) * Math.PI * 2;
            const dspd  = 0.5 + ((i * 13.7) % 1) * 0.5;
            const dr    = ((tunnelPhase - 0.3) / 0.7) * dspd * Math.min(W, H) * 0.65;
            const dpx   = cx + Math.cos(da + t * 1.5) * dr;
            const dpy   = cy + Math.sin(da + t * 1.5) * dr;
            const dalpha= (1 - (tunnelPhase - 0.3) / 0.7) * 0.55;
            ctx.beginPath();
            ctx.arc(dpx, dpy, 0.8 + ((i * 7.3) % 1) * 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(232,210,140,${dalpha})`;
            ctx.fill();
          }
        }
      }

      /* ── White / gold flash ──────────────── */
      if (flashPhase > 0) {
        const eased = 1 - Math.pow(1 - flashPhase, 2); // ease-in
        const flashR = eased * Math.max(W, H) * 1.8;
        const flash  = ctx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
        flash.addColorStop(0,   `rgba(255,252,240,${Math.min(1, eased * 2.5)})`);
        flash.addColorStop(0.25,`rgba(240,220,165,${Math.min(0.95, eased * 2.0)})`);
        flash.addColorStop(0.55,`rgba(201,168,76, ${Math.min(0.6,  eased * 1.5)})`);
        flash.addColorStop(1,   'rgba(8,8,8,0)');
        ctx.fillStyle = flash;
        ctx.fillRect(0, 0, W, H);

        // Final full white blanket
        if (eased > 0.7) {
          ctx.fillStyle = `rgba(8,8,8,${(eased - 0.7) / 0.3})`;
          ctx.fillRect(0, 0, W, H);
        }
      }

      if (progress >= 1) {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
        onDone?.();
        return;
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
  };

  /* ── Progress counter + entry/exit animation ── */
  useEffect(() => {
    /* Ambient glow pulse around ring */
    gsap.to(glowRef.current, {
      opacity: 0.65,
      scale:   1.12,
      duration: 1.9,
      ease:    'sine.inOut',
      yoyo:    true,
      repeat:  -1,
    });

    /* Entry animation for the loader itself */
    gsap.fromTo(
      ringWrapRef.current,
      { opacity: 0, scale: 0.75 },
      { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.4)', delay: 0.2 }
    );

    /* Drive counter 0 → 100 */
    const obj = { v: 0 };
    gsap.to(obj, {
      v: 100,
      duration: 2.8,
      ease: 'power2.inOut',
      delay: 0.3,
      onUpdate() {
        setCount(Math.floor(obj.v));
      },
      onComplete() {
        /* 1. Pulse the ring gold-white */
        gsap.to(circleRef.current, {
          attr: { stroke: '#FFE88A' },
          duration: 0.25,
          ease: 'power2.out',
        });

        /* 2. Fade out counter text + shrink ring */
        const tl = gsap.timeline();
        tl.to(numberRef.current, { opacity: 0, scale: 0.85, duration: 0.35, ease: 'power2.in' }, 0)
          .to(labelRef.current,  { opacity: 0, duration: 0.25 }, 0)
          .to(glowRef.current,   { opacity: 0.9, scale: 2.5, duration: 0.5, ease: 'expo.in' }, 0)
          .to(ringWrapRef.current, { scale: 0.1, opacity: 0, duration: 0.55, ease: 'expo.in' }, 0.12)
          .to(containerRef.current, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.35)
          .add(() => {
            /* 3. Kick off vortex portal transition */
            playVortexRef.current?.(() => {
              onComplete?.();
            });
          }, 0.45);
      },
    });

    /* Trace the arc 0 → full circle, matching counter timing */
    gsap.fromTo(
      circleRef.current,
      { strokeDashoffset: 283 },
      {
        strokeDashoffset: 0,
        duration: 2.8,
        ease: 'power2.inOut',
        delay: 0.3,
      }
    );
  }, []); // eslint-disable-line

  return (
    <>
      {/* ── Loader screen ───────────────────────── */}
      <div
        ref={containerRef}
        className="fixed inset-0 bg-[#080808] flex flex-col items-center justify-center"
        style={{ zIndex: 100 }}
      >
        {/* Twinkling stars */}
        <canvas ref={starsRef} className="absolute inset-0 pointer-events-none" />

        {/* Ambient glow blob */}
        <div
          ref={glowRef}
          className="absolute rounded-full pointer-events-none"
          style={{
            width:  '220px',
            height: '220px',
            background: 'radial-gradient(circle, rgba(201,168,76,0.20) 0%, rgba(201,168,76,0.07) 50%, transparent 75%)',
            opacity: 0.25,
          }}
        />

        {/* Ring wrapper */}
        <div ref={ringWrapRef} className="relative flex items-center justify-center" style={{ width: '140px', height: '140px' }}>

          {/* SVG progress arc */}
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full"
            style={{ transform: 'rotate(-90deg)' }}
          >
            {/* Ghost track */}
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="rgba(232,227,217,0.05)"
              strokeWidth="1.5"
            />
            {/* Gold progress arc */}
            <circle
              ref={circleRef}
              cx="50" cy="50" r="45"
              fill="none"
              stroke="#C9A84C"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="283"
              strokeDashoffset="283"
              style={{ filter: 'drop-shadow(0 0 6px rgba(201,168,76,0.7))' }}
            />
          </svg>

          {/* Number + label */}
          <div className="relative text-center select-none">
            <span
              ref={numberRef}
              className="block font-display font-bold tabular-nums text-[#E8E3D9]"
              style={{ fontSize: '2rem', lineHeight: 1, letterSpacing: '-0.02em' }}
            >
              {String(count).padStart(2, '0')}
            </span>
            <span
              ref={labelRef}
              className="block font-mono uppercase text-[#7A7672] mt-2"
              style={{ fontSize: '0.55rem', letterSpacing: '0.22em' }}
            >
              Loading
            </span>
          </div>
        </div>

        {/* Decorative outer ring hint */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '300px', height: '300px',
            border: '1px solid rgba(201,168,76,0.04)',
          }}
        />
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: '420px', height: '420px',
            border: '1px solid rgba(201,168,76,0.025)',
          }}
        />
      </div>

      {/* ── Vortex transition canvas ─────────────── */}
      <canvas
        ref={vortexRef}
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: 200, display: 'none' }}
      />
    </>
  );
}
