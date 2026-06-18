import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

/* ─── Nav items ─────────────────────────────── */
const NAV = [
  { label: 'Work',    href: '#projects' },
  { label: 'About',  href: '#about'    },
  { label: 'Skills', href: '#skills'   },
  { label: 'Contact',href: '#contact'  },
];

export default function Hero() {
  const sectionRef  = useRef(null);
  const nameRef     = useRef(null);
  const tagRef      = useRef(null);
  const metaRef     = useRef(null);
  const navRef      = useRef(null);
  const bgRef       = useRef(null);    // atmospheric canvas
  const starsRef    = useRef(null);    // twinkling star canvas
  const portalRef   = useRef(null);   // portal vortex canvas
  const svgRef      = useRef(null);   // constellation SVG overlay

  /* ── 1. Atmospheric Background ─────────────── */
  useEffect(() => {
    const canvas = bgRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      paint();
    };

    const paint = () => {
      ctx.clearRect(0, 0, W, H);

      // Base void
      ctx.fillStyle = '#080808';
      ctx.fillRect(0, 0, W, H);

      // Deep dark blue crown at top
      const topGrad = ctx.createRadialGradient(W * 0.5, -H * 0.1, 0, W * 0.5, H * 0.3, W * 0.8);
      topGrad.addColorStop(0,   'rgba(10,12,22,0.85)');
      topGrad.addColorStop(0.5, 'rgba(8,9,15,0.40)');
      topGrad.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, W, H);

      // Warm amber horizon glow around center
      const midGrad = ctx.createRadialGradient(W * 0.5, H * 0.52, H * 0.02, W * 0.5, H * 0.52, H * 0.52);
      midGrad.addColorStop(0,   'rgba(55,38,10,0.30)');
      midGrad.addColorStop(0.35,'rgba(35,22,5,0.14)');
      midGrad.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = midGrad;
      ctx.fillRect(0, 0, W, H);

      // Left atmospheric cloud
      const leftGrad = ctx.createRadialGradient(W * 0.1, H * 0.5, 0, W * 0.1, H * 0.5, W * 0.45);
      leftGrad.addColorStop(0,   'rgba(12,10,20,0.50)');
      leftGrad.addColorStop(0.5, 'rgba(10,8,16,0.20)');
      leftGrad.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, W, H);

      // Right atmospheric cloud
      const rightGrad = ctx.createRadialGradient(W * 0.9, H * 0.45, 0, W * 0.9, H * 0.45, W * 0.45);
      rightGrad.addColorStop(0,   'rgba(12,10,20,0.50)');
      rightGrad.addColorStop(0.5, 'rgba(10,8,16,0.20)');
      rightGrad.addColorStop(1,   'rgba(8,8,8,0)');
      ctx.fillStyle = rightGrad;
      ctx.fillRect(0, 0, W, H);
    };

    paint();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* ── 2. Twinkling star field ─────────────── */
  useEffect(() => {
    const canvas = starsRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const pts = Array.from({ length: 150 }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      r:  0.3 + Math.random() * 1.3,
      a:  0.1 + Math.random() * 0.5,
      tw: Math.random() * Math.PI * 2,         // twinkle phase
      ts: 0.25 + Math.random() * 0.75,         // twinkle speed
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
      const cx = W / 2, cy = H / 2;

      pts.forEach(p => {
        // Subtle gravitational pull toward portal
        const dx = cx - p.x, dy = cy - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const pull = Math.min(0.003, 12 / (dist * dist));
        p.vx += dx * pull; p.vy += dy * pull;

        // Speed cap
        const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (spd > 0.28) { p.vx *= 0.28 / spd; p.vy *= 0.28 / spd; }

        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        const twinkle = 0.55 + 0.45 * Math.sin(t * p.ts + p.tw);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,227,217,${p.a * twinkle})`;
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  /* ── 3. Portal Vortex ─────────────────────── */
  useEffect(() => {
    const canvas = portalRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    let W = (canvas.width  = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    // Pulse timing
    let pulseClock = 0;
    let pulseEvery = 5.5 + Math.random() * 4;
    const PULSE_DUR = 2.8;
    let pulsePhase  = 0;

    // Layered swirl particles (inner / mid / outer)
    const LAYERS = [
      { n: 60,  distBase: 0.18, speedMul: 1.4,  sizeRange: [0.6, 1.6],  colors: [[255,250,220],[255,240,180]] },
      { n: 90,  distBase: 0.52, speedMul: 0.85, sizeRange: [0.8, 2.2],  colors: [[230,185,90],[210,160,60]]  },
      { n: 70,  distBase: 0.80, speedMul: 0.5,  sizeRange: [0.5, 1.4],  colors: [[190,140,50],[160,110,30]]  },
    ];

    const swirlers = [];
    LAYERS.forEach((layer, li) => {
      Array.from({ length: layer.n }, (_, i) => {
        swirlers.push({
          angle:  (i / layer.n) * Math.PI * 2,
          dist:   layer.distBase + (Math.random() - 0.5) * 0.18,
          speed:  (0.25 + Math.random() * 0.9) * (i % 3 !== 0 ? 1 : -0.55),
          size:   layer.sizeRange[0] + Math.random() * (layer.sizeRange[1] - layer.sizeRange[0]),
          opacity: 0.2 + Math.random() * 0.65,
          phase:  Math.random() * Math.PI * 2,
          layer:  li,
          colors: layer.colors,
          speedMul: layer.speedMul,
        });
      });
    });

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    let lastTs = 0;
    const draw = (ts) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const t  = ts / 1000;
      const cx = W / 2;
      const cy = H / 2;
      const R  = Math.min(W, H) * 0.23;

      // Pulse update
      pulseClock += dt;
      if (pulseClock >= pulseEvery + PULSE_DUR) {
        pulseClock = 0;
        pulseEvery = 5.5 + Math.random() * 4;
      }
      pulsePhase = (pulseClock >= pulseEvery)
        ? Math.max(0, Math.sin(((pulseClock - pulseEvery) / PULSE_DUR) * Math.PI))
        : 0;

      ctx.clearRect(0, 0, W, H);

      /* ── Layer A: Far atmospheric glow ───── */
      const farGlow = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 5.5);
      farGlow.addColorStop(0,   `rgba(190,140,40,${0.06 + pulsePhase * 0.10})`);
      farGlow.addColorStop(0.3, `rgba(130,90,20,${0.025 + pulsePhase * 0.04})`);
      farGlow.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = farGlow;
      ctx.fillRect(0, 0, W, H);

      // Close corona
      const halo = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 2.4);
      halo.addColorStop(0,   `rgba(210,168,60,${0.14 + pulsePhase * 0.22})`);
      halo.addColorStop(0.3, `rgba(170,120,30,${0.06 + pulsePhase * 0.12})`);
      halo.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      /* ── Layer B: Architectural ring ──────── */
      // Outer bloom shadow
      ctx.save();
      ctx.shadowBlur  = 50 + pulsePhase * 90;
      ctx.shadowColor = `rgba(201,168,76,${0.75 + pulsePhase * 0.25})`;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      // Gradient stroke for metallic arch look
      const ringGrad = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
      ringGrad.addColorStop(0,    `rgba(240,200,100,${0.80 + pulsePhase * 0.15})`);
      ringGrad.addColorStop(0.3,  `rgba(210,175,80, ${0.70 + pulsePhase * 0.20})`);
      ringGrad.addColorStop(0.55, `rgba(190,148,55, ${0.65 + pulsePhase * 0.20})`);
      ringGrad.addColorStop(0.8,  `rgba(210,175,80, ${0.70 + pulsePhase * 0.20})`);
      ringGrad.addColorStop(1,    `rgba(240,200,100,${0.80 + pulsePhase * 0.15})`);
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth   = 5.5 + pulsePhase * 2.5;
      ctx.stroke();
      ctx.restore();

      // Inner bevelled ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.91, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240,225,180,${0.28 + pulsePhase * 0.14})`;
      ctx.lineWidth   = 1.2;
      ctx.stroke();
      ctx.restore();

      // Very outer thin accent
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.055, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(201,168,76,${0.10 + pulsePhase * 0.07})`;
      ctx.lineWidth   = 0.7;
      ctx.stroke();
      ctx.restore();

      /* ── Layer C: Interior (clipped) ─────── */
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.904, 0, Math.PI * 2);
      ctx.clip();

      // Base dark void
      ctx.fillStyle = 'rgba(3,2,1,0.92)';
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Interior nebula cloud 1 — warm brown-amber
      const neb1 = ctx.createRadialGradient(cx - R * 0.22, cy - R * 0.08, 0, cx - R * 0.22, cy - R * 0.08, R * 0.72);
      neb1.addColorStop(0,   `rgba(75,45,10,${0.35 + pulsePhase * 0.15})`);
      neb1.addColorStop(0.45,`rgba(45,25,6,${0.18 + pulsePhase * 0.07})`);
      neb1.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Interior nebula cloud 2 — gold tint right
      const neb2 = ctx.createRadialGradient(cx + R * 0.18, cy + R * 0.06, 0, cx + R * 0.18, cy + R * 0.06, R * 0.66);
      neb2.addColorStop(0,   `rgba(95,65,12,${0.28 + pulsePhase * 0.12})`);
      neb2.addColorStop(0.4, `rgba(55,35,8,${0.12 + pulsePhase * 0.06})`);
      neb2.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Interior nebula cloud 3 — dark blue-black top
      const neb3 = ctx.createRadialGradient(cx, cy - R * 0.5, 0, cx, cy - R * 0.5, R * 0.55);
      neb3.addColorStop(0,   'rgba(12,10,20,0.55)');
      neb3.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = neb3;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      /* Spiral arms (4 arms, alternating CW/CCW) */
      const N_ARMS = 4;
      for (let arm = 0; arm < N_ARMS; arm++) {
        ctx.save();
        ctx.globalAlpha = 0.20 + pulsePhase * 0.12;
        ctx.beginPath();
        const off = (arm / N_ARMS) * Math.PI * 2;
        const dir = arm % 2 === 0 ? 1 : -1;
        let first = true;
        for (let i = 0; i <= 160; i++) {
          const f     = i / 160;
          const rad   = R * 0.87 * f;
          const angle = off + t * 0.32 * dir + f * Math.PI * 7;
          const px    = cx + Math.cos(angle) * rad;
          const py    = cy + Math.sin(angle) * rad;
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
        const sg = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
        sg.addColorStop(0,   'rgba(201,168,76,0)');
        sg.addColorStop(0.25,`rgba(255,215,95,${0.65 + pulsePhase * 0.28})`);
        sg.addColorStop(0.6, `rgba(255,238,165,${0.42 + pulsePhase * 0.18})`);
        sg.addColorStop(1,   'rgba(201,168,76,0)');
        ctx.strokeStyle = sg;
        ctx.lineWidth   = 0.9;
        ctx.stroke();
        ctx.restore();
      }

      /* Swirl particles */
      swirlers.forEach((s, i) => {
        const angle = s.angle + t * s.speed * s.speedMul;
        const dist  = R * s.dist * (0.45 + 0.55 * Math.abs(Math.sin(t * 0.22 + s.phase)));
        const px    = cx + Math.cos(angle) * dist;
        const py    = cy + Math.sin(angle) * dist;
        const alpha = s.opacity * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.38 + s.phase)));
        const [c1, c2] = s.colors;
        const mix   = (Math.sin(t * 0.3 + i) + 1) / 2;
        const rr    = Math.round(c1[0] + (c2[0] - c1[0]) * mix);
        const gg    = Math.round(c1[1] + (c2[1] - c1[1]) * mix);
        const bb    = Math.round(c1[2] + (c2[2] - c1[2]) * mix);
        ctx.beginPath();
        ctx.arc(px, py, s.size * (0.75 + pulsePhase * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rr},${gg},${bb},${alpha})`;
        ctx.fill();
      });

      /* Spinning light rays from core */
      for (let ray = 0; ray < 8; ray++) {
        const rayAngle = t * 0.55 + (ray / 8) * Math.PI * 2;
        const rayLen   = R * (0.45 + pulsePhase * 0.18);
        ctx.save();
        ctx.globalAlpha = 0.10 + pulsePhase * 0.07;
        const rg = ctx.createLinearGradient(
          cx, cy,
          cx + Math.cos(rayAngle) * rayLen,
          cy + Math.sin(rayAngle) * rayLen
        );
        rg.addColorStop(0, 'rgba(255,250,215,0.7)');
        rg.addColorStop(1, 'rgba(201,168,76,0)');
        ctx.strokeStyle = rg;
        ctx.lineWidth   = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(rayAngle) * rayLen, cy + Math.sin(rayAngle) * rayLen);
        ctx.stroke();
        ctx.restore();
      }

      /* Central bright core */
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.50);
      core.addColorStop(0,   `rgba(255,252,230,${0.96 + pulsePhase * 0.04})`);
      core.addColorStop(0.07,`rgba(255,235,155,${0.85 + pulsePhase * 0.12})`);
      core.addColorStop(0.18,`rgba(230,180,65, ${0.55 + pulsePhase * 0.22})`);
      core.addColorStop(0.4, `rgba(160,110,22, ${0.18 + pulsePhase * 0.12})`);
      core.addColorStop(0.7, `rgba(60,35,5,   ${0.06 + pulsePhase * 0.04})`);
      core.addColorStop(1,   'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.restore(); // end clip

      /* ── Layer D: Outer concentric rings ─── */
      const rings = [
        { m: 1.16, a: 0.060, w: 0.55 },
        { m: 1.38, a: 0.038, w: 0.42 },
        { m: 1.66, a: 0.024, w: 0.32 },
        { m: 2.05, a: 0.013, w: 0.22 },
        { m: 2.55, a: 0.007, w: 0.15 },
      ];
      rings.forEach(ring => {
        ctx.save();
        ctx.globalAlpha = ring.a + pulsePhase * 0.022;
        ctx.beginPath();
        ctx.arc(cx, cy, R * ring.m, 0, Math.PI * 2);
        ctx.strokeStyle = '#C9A84C';
        ctx.lineWidth   = ring.w;
        ctx.stroke();
        ctx.restore();
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);

  /* ── 4. Entry animation + mouse parallax ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(
        [nameRef.current, tagRef.current, metaRef.current, navRef.current],
        { opacity: 0, y: 30 }
      );
      gsap.set(portalRef.current, { opacity: 0, scale: 0.88 });
      gsap.set(svgRef.current,    { opacity: 0 });

      const tl = gsap.timeline({ delay: 0.15 });
      tl.to(portalRef.current, { opacity: 1, scale: 1, duration: 3.0, ease: 'power2.out' })
        .to(svgRef.current,    { opacity: 1,           duration: 2.0, ease: 'power2.out' }, 0.8)
        .to(navRef.current,    { opacity: 1, y: 0,    duration: 1.0, ease: 'power3.out' }, 0.5)
        .to(nameRef.current,   { opacity: 1, y: 0,    duration: 1.2, ease: 'power3.out' }, 0.7)
        .to(tagRef.current,    { opacity: 1, y: 0,    duration: 1.0, ease: 'power3.out' }, 0.95)
        .to(metaRef.current,   { opacity: 1, y: 0,    duration: 1.0, ease: 'power3.out' }, 1.1);
    }, sectionRef);

    // Mouse parallax — portal drifts subtly
    const onMouse = (e) => {
      const nx = (e.clientX / window.innerWidth  - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(portalRef.current, { x: nx * 18, y: ny * 18, duration: 2.4, ease: 'power2.out' });
      gsap.to(svgRef.current,    { x: nx * 10, y: ny * 10, duration: 2.8, ease: 'power2.out' });
    };
    window.addEventListener('mousemove', onMouse);

    return () => { ctx.revert(); window.removeEventListener('mousemove', onMouse); };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden flex flex-col"
    >
      {/* ── Atmospheric depth background ──────────── */}
      <canvas ref={bgRef}     className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* ── Twinkling stars ────────────────────────── */}
      <canvas ref={starsRef}  className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }} />

      {/* ── Portal vortex canvas ───────────────────── */}
      <canvas ref={portalRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 2 }} />

      {/* ── Constellation SVG lines ────────────────── */}
      <svg
        ref={svgRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 3, width: '100%', height: '100%' }}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="#C9A84C" fill="none">
          {/* Main radial constellation lines from portal center */}
          <line x1="720" y1="450" x2="180" y2="120"  opacity="0.07" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="1260" y2="120" opacity="0.07" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="80"  y2="560"  opacity="0.06" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="1360" y2="580" opacity="0.06" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="350" y2="820"  opacity="0.06" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="1095" y2="820" opacity="0.06" strokeWidth="0.5"/>
          <line x1="720" y1="450" x2="720"  y2="30"  opacity="0.05" strokeWidth="0.4"/>
          <line x1="720" y1="450" x2="720"  y2="900" opacity="0.04" strokeWidth="0.4"/>
          {/* Secondary cross-hatch lines */}
          <line x1="400" y1="200" x2="1040" y2="200" opacity="0.03" strokeWidth="0.4"/>
          <line x1="300" y1="650" x2="1140" y2="650" opacity="0.03" strokeWidth="0.4"/>
          {/* Constellation nodes (small dots) */}
          <circle cx="180"  cy="120" r="2.5" fill="#C9A84C" opacity="0.15"/>
          <circle cx="1260" cy="120" r="2.5" fill="#C9A84C" opacity="0.15"/>
          <circle cx="80"   cy="560" r="2"   fill="#C9A84C" opacity="0.10"/>
          <circle cx="1360" cy="580" r="2"   fill="#C9A84C" opacity="0.10"/>
          <circle cx="350"  cy="820" r="2"   fill="#C9A84C" opacity="0.10"/>
          <circle cx="1095" cy="820" r="2"   fill="#C9A84C" opacity="0.10"/>
          {/* Secondary small nodes */}
          <circle cx="400" cy="200" r="1.5" fill="#C9A84C" opacity="0.08"/>
          <circle cx="1040" cy="200" r="1.5" fill="#C9A84C" opacity="0.08"/>
          <circle cx="300" cy="650" r="1.5" fill="#C9A84C" opacity="0.08"/>
          <circle cx="1140" cy="650" r="1.5" fill="#C9A84C" opacity="0.08"/>
        </g>
      </svg>

      {/* ── Navbar ──────────────────────────────────── */}
      <header
        ref={navRef}
        className="relative flex items-center justify-between px-8 md:px-14 pt-9 pb-5"
        style={{ zIndex: 20 }}
      >
        <span
          className="font-display font-bold tracking-widest text-[#E8E3D9]"
          style={{ fontSize: '1rem', letterSpacing: '0.2em' }}
        >
          TP
        </span>

        <nav className="hidden md:flex items-center gap-12">
          {NAV.map(n => (
            <a
              key={n.label}
              href={n.href}
              className="font-mono uppercase tracking-[.18em] text-[#7A7672] hover:text-[#E8E3D9] transition-colors duration-300"
              style={{ fontSize: '0.72rem' }}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-end gap-3">
          <a
            href="#contact"
            className="font-mono uppercase tracking-[.18em] text-[#7A7672] border border-[rgba(232,227,217,.15)] rounded-full hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-300"
            style={{ fontSize: '0.72rem', padding: '10px 22px' }}
          >
            Hire me
          </a>
          <a
            href="/Tanmay_Parashar_Resume.pdf"
            download="Tanmay_Parashar_Resume.pdf"
            className="group flex items-center gap-2 font-mono uppercase tracking-[.18em] text-[#7A7672] border border-[rgba(232,227,217,.15)] rounded-full hover:border-[#C9A84C] hover:text-[#C9A84C] transition-all duration-300"
            style={{ fontSize: '0.72rem', padding: '10px 22px' }}
          >
            <span>Resume</span>
            <svg 
              className="w-3.5 h-3.5 stroke-current transform group-hover:translate-y-0.5 transition-transform duration-300"
              fill="none" 
              viewBox="0 0 24 24" 
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </a>
        </div>
      </header>

      {/* ── Hero text (overlaid on portal, matching ref site) ── */}
      <div
        className="relative flex-1 flex flex-col items-center justify-center text-center px-6"
        style={{ zIndex: 10 }}
      >
        {/* Subtle text shadow to help readability over portal glow */}
        <h1
          ref={nameRef}
          className="font-display font-bold uppercase leading-[.88] tracking-tight text-[#E8E3D9]"
          style={{
            fontSize: 'clamp(3.2rem, 10vw, 9rem)',
            textShadow: '0 0 80px rgba(8,8,8,0.9), 0 2px 40px rgba(8,8,8,0.7)',
          }}
        >
          Tanmay<br />Parashar
        </h1>

        <p
          ref={tagRef}
          className="mt-6 font-mono uppercase tracking-[.26em] text-[#7A7672]"
          style={{ fontSize: '0.7rem' }}
        >
          Software Engineer&nbsp;&nbsp;·&nbsp;&nbsp;AI / ML Developer
        </p>
      </div>

      {/* ── Bottom meta ─────────────────────────────── */}
      <div
        ref={metaRef}
        className="relative flex items-end justify-between px-6 md:px-12 pb-8 font-mono tracking-[.18em] text-[#7A7672] uppercase"
        style={{ zIndex: 10, fontSize: '0.6rem' }}
      >
        <span>LNCT Bhopal&nbsp;·&nbsp;B.Tech CS&nbsp;·&nbsp;2024–2028</span>

        <div className="flex flex-col items-center gap-2">
          <span style={{ fontSize: '0.55rem', letterSpacing: '0.2em' }}>Scroll</span>
          <div
            className="relative overflow-hidden"
            style={{ width: '1px', height: '40px', background: 'rgba(232,227,217,.12)' }}
          >
            <div className="absolute inset-0 bg-[#C9A84C] animate-[slideDown_1.6s_ease-in-out_infinite]" />
          </div>
        </div>

        <span>Available for internships</span>
      </div>

      {/* Scroll indicator keyframe */}
      <style>{`
        @keyframes slideDown {
          0%     { transform: scaleY(0); transform-origin: top;    }
          50%    { transform: scaleY(1); transform-origin: top;    }
          50.01% { transform: scaleY(1); transform-origin: bottom; }
          100%   { transform: scaleY(0); transform-origin: bottom; }
        }
      `}</style>
    </section>
  );
}
