import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* Skills with sub-items and short descriptions */
const NODES = [
  {
    key: 'python', label: 'Python', cx: .50, cy: .18,
    sub: [
      { name: 'NumPy & Pandas',  desc: 'Vectorised computation and tabular data wrangling.' },
      { name: 'Matplotlib / Seaborn', desc: 'Publication-quality visualisations and EDA plots.' },
      { name: 'OpenCV',          desc: 'Real-time image processing and video analysis.' },
    ],
  },
  {
    key: 'aiml', label: 'AI / ML', cx: .78, cy: .34,
    sub: [
      { name: 'TensorFlow & PyTorch', desc: 'Deep learning model design and GPU-accelerated training.' },
      { name: 'Scikit-learn',    desc: 'Classical ML pipelines, cross-validation and evaluation.' },
      { name: 'NLP',             desc: 'Text classification, tokenisation and language models.' },
      { name: 'Feature Engineering', desc: 'Domain-driven feature creation and dimensionality reduction.' },
    ],
  },
  {
    key: 'vision', label: 'Computer Vision', cx: .78, cy: .68,
    sub: [
      { name: 'Facial Landmark Detection', desc: '68-point mesh pipeline built with MediaPipe and OpenCV.' },
      { name: 'Image Processing', desc: 'Filtering, segmentation and morphological transforms.' },
      { name: 'Model Optimisation', desc: 'Quantisation, pruning and inference-speed tuning.' },
    ],
  },
  {
    key: 'fullstack', label: 'Full Stack', cx: .50, cy: .82,
    sub: [
      { name: 'React',           desc: 'Component-driven SPAs with hooks, context and routing.' },
      { name: 'Tailwind CSS',    desc: 'Utility-first rapid UI design with responsive layouts.' },
      { name: 'REST APIs',       desc: 'Design and integration of stateless HTTP services.' },
    ],
  },
  {
    key: 'databases', label: 'Databases', cx: .22, cy: .68,
    sub: [
      { name: 'MongoDB',         desc: 'Document-oriented NoSQL design and aggregation pipelines.' },
      { name: 'Query Language',  desc: 'Filtering, indexing and performance optimisation.' },
      { name: 'Schema Design',   desc: 'Embedding vs. referencing strategies for scalable data models.' },
    ],
  },
  {
    key: 'dsa', label: 'DSA', cx: .22, cy: .34,
    sub: [
      { name: 'Algorithms',      desc: 'Sorting, searching and graph traversal implementations.' },
      { name: 'Dynamic Programming', desc: 'Optimal substructure and memoisation techniques.' },
      { name: 'Complexity Analysis', desc: 'Big-O reasoning and space–time trade-off evaluation.' },
    ],
  },
];

const EDGES = [
  ['python','aiml'], ['python','vision'], ['python','dsa'],
  ['aiml','vision'], ['aiml','fullstack'],
  ['fullstack','databases'],
  ['databases','dsa'],
  ['dsa','aiml'],
];

const TOOLS = ['Java', 'C++', 'Git', 'GitHub', 'VS Code', 'IntelliJ IDEA', 'Predictive Modeling', 'Cross-Validation'];

export default function Skills() {
  const canvasRef  = useRef(null);
  const sectionRef = useRef(null);
  const [active, setActive] = useState('aiml');
  const activeNode = NODES.find(n => n.key === active);

  /* ── Canvas constellation ──────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf, mouse = { x: -1, y: -1 };
    let W = 0, H = 0;

    const resize = () => {
      const par = canvas.parentElement;
      W = canvas.width  = par.clientWidth;
      H = canvas.height = par.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);

    const getPos = (n) => ({ x: n.cx * W, y: n.cy * H });

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    canvas.addEventListener('mouseleave', () => { mouse = { x: -1, y: -1 }; });
    canvas.addEventListener('click', (e) => {
      const r  = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      NODES.forEach(n => {
        if (Math.hypot(mx - getPos(n).x, my - getPos(n).y) < 26)
          setActive(n.key);
      });
    });

    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);

      /* ── Subtle dot-grid background ── */
      ctx.fillStyle = 'rgba(232,227,217,.04)';
      const gStep = 36;
      for (let x = gStep; x < W; x += gStep)
        for (let y = gStep; y < H; y += gStep) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }

      /* ── Edges ── */
      EDGES.forEach(([a, b]) => {
        const pA = getPos(NODES.find(n => n.key === a));
        const pB = getPos(NODES.find(n => n.key === b));
        const hi  = a === active || b === active;

        if (hi) {
          /* Glowing highlighted edge */
          const grad = ctx.createLinearGradient(pA.x, pA.y, pB.x, pB.y);
          grad.addColorStop(0, 'rgba(201,168,76,.55)');
          grad.addColorStop(1, 'rgba(201,168,76,.18)');
          ctx.strokeStyle = grad;
          ctx.lineWidth   = 1.5;
        } else {
          ctx.strokeStyle = 'rgba(232,227,217,.09)';
          ctx.lineWidth   = 1;
        }
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.stroke();
      });

      /* ── Mouse proximity threads ── */
      if (mouse.x > 0) {
        NODES.forEach(n => {
          const p = getPos(n);
          const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
          if (d < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(201,168,76,${.3 * (1 - d / 160)})`;
            ctx.lineWidth   = 1;
            ctx.stroke();
          }
        });
      }

      /* ── Nodes ── */
      NODES.forEach(n => {
        const p       = getPos(n);
        const isAct   = n.key === active;
        const isHov   = mouse.x > 0 && Math.hypot(mouse.x - p.x, mouse.y - p.y) < 26;
        const float   = Math.sin(frame * .022 + n.cx * 10) * 3.5;
        const fy      = p.y + float;
        const r       = isAct ? 12 : isHov ? 9 : 6;

        /* Outer glow ring for active */
        if (isAct) {
          ctx.beginPath();
          ctx.arc(p.x, fy, r + 14, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(201,168,76,.07)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, fy, r + 7, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(201,168,76,.12)';
          ctx.fill();

          ctx.shadowColor = '#C9A84C';
          ctx.shadowBlur  = 18;
        }

        /* Core dot */
        ctx.beginPath();
        ctx.arc(p.x, fy, r, 0, Math.PI * 2);
        ctx.fillStyle = isAct  ? '#C9A84C'
                      : isHov  ? 'rgba(232,227,217,.95)'
                      :          'rgba(232,227,217,.35)';
        ctx.fill();
        ctx.shadowBlur = 0;

        /* Inner highlight */
        if (!isAct) {
          ctx.beginPath();
          ctx.arc(p.x - r * .28, fy - r * .28, r * .3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.18)';
          ctx.fill();
        }

        /* Label above node */
        ctx.font      = isAct ? 'bold 11px "Space Mono"' : '10px "Space Mono"';
        ctx.fillStyle = isAct ? '#C9A84C' : isHov ? '#E8E3D9' : '#7A7672';
        ctx.textAlign = 'center';
        ctx.fillText(n.label.toUpperCase(), p.x, fy - r - 9);
      });

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active]);

  /* ── Scroll reveal ─────────────────────────────────────── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.skills-canvas-wrap',
        { opacity: 0, x: -32 },
        { opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 78%' } }
      );
      gsap.fromTo('.skills-panel',
        { opacity: 0, x: 32 },
        { opacity: 1, x: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 78%' } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative w-full py-28 md:py-40 px-6 md:px-16 hairline-top"
    >
      <span className="block font-mono text-[10px] tracking-[.22em] text-[#7A7672] uppercase mb-10">
        Skills
      </span>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-stretch">

        {/* ── Canvas ─────────────────────────────────────── */}
        <div
          className="skills-canvas-wrap w-full lg:w-[52%] h-[420px] md:h-[520px] relative rounded-xl bg-[#0e0e0e] overflow-hidden cursor-crosshair"
          style={{ border: '1px solid rgba(232,227,217,.1)' }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          {/* Hint label */}
          <span className="absolute bottom-4 right-4 font-mono text-[9px] text-[#7A7672] tracking-widest select-none">
            CLICK A NODE
          </span>
        </div>

        {/* ── Detail panel ───────────────────────────────── */}
        <div className="skills-panel w-full lg:w-[48%] flex flex-col justify-center gap-6">

          {/* Skill name — large */}
          <div>
            <h3
              className="font-display font-bold text-[#E8E3D9] leading-none mb-1 transition-all duration-500"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)' }}
            >
              {activeNode.label}
            </h3>
            <div className="w-8 h-0.5 bg-[#C9A84C] mt-3" />
          </div>

          {/* Sub-skill list with descriptions */}
          <ul className="flex flex-col divide-y divide-[rgba(232,227,217,.07)]">
            {activeNode.sub.map((s, i) => (
              <li
                key={s.name}
                className="flex flex-col gap-1 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] text-[#C9A84C] w-5 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-display font-bold text-[#E8E3D9] text-base">
                    {s.name}
                  </span>
                </div>
                <p className="pl-8 text-sm text-[#7A7672] font-body leading-relaxed">
                  {s.desc}
                </p>
              </li>
            ))}
          </ul>

          {/* Node switcher pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {NODES.map(n => (
              <button
                key={n.key}
                onClick={() => setActive(n.key)}
                className={`text-[10px] font-mono tracking-widest px-3 py-1.5 rounded-full border transition-all duration-300 ${
                  n.key === active
                    ? 'border-[#C9A84C] text-[#C9A84C] bg-[rgba(201,168,76,.07)]'
                    : 'border-[rgba(232,227,217,.1)] text-[#7A7672] hover:border-[#C9A84C] hover:text-[#C9A84C]'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Also used — tools row */}
      <div className="mt-14 pt-6 hairline-top flex flex-wrap gap-x-6 gap-y-2">
        <span className="font-mono text-[9px] text-[#7A7672] tracking-widest uppercase mr-4">Also</span>
        {TOOLS.map(t => (
          <span key={t} className="font-mono text-[10px] text-[#7A7672] tracking-wide hover:text-[#E8E3D9] transition-colors duration-200 cursor-default">
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
