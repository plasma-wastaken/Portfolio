import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PROJECTS = [
  {
    index: '01',
    title: 'AI Avatar Generator',
    stack: 'Python · TensorFlow · OpenCV · React',
    desc: 'Facial landmark detection pipeline mapping 68 unique coordinates to generate and customize avatars in real time.',
    visual: 'face',
  },
  {
    index: '02',
    title: 'AR Smart Gifting Platform',
    stack: 'React · Python · Whisper API · ML',
    desc: 'Hybrid recommendation engine with voice-enabled AI chatbot and AR product placement previews.',
    visual: 'gift',
  },
  {
    index: '03',
    title: 'Prediction System',
    stack: 'Python · Scikit-learn · Pandas · Matplotlib',
    desc: 'House price & heart disease prediction with regression, classification, k-fold validation, and ROC curve reporting.',
    visual: 'ml',
  },
  {
    index: '04',
    title: 'Club Management App',
    stack: 'React · MongoDB · REST APIs · Python',
    desc: 'Centralized platform for member management, event scheduling, attendance tracking, and role-based access control.',
    visual: 'network',
  },
];

/* ─────────────────────────────────────────────────────────
   CANVAS 1 — Holographic Face Mesh
───────────────────────────────────────────────────────── */
function drawFace(ctx, W, H, frame) {
  ctx.clearRect(0, 0, W, H);

  /* Background grid */
  ctx.strokeStyle = 'rgba(0,255,180,.035)';
  ctx.lineWidth = .6;
  for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  const cx = W / 2, cy = H * .47;
  const rw = W * .26, rh = H * .36;

  /* Mesh vertices — approximate face silhouette */
  const V = [
    [cx-rw*.9,cy+rh*.3],[cx-rw*.7,cy+rh*.72],[cx-rw*.3,cy+rh*.93],
    [cx,cy+rh],[cx+rw*.3,cy+rh*.93],[cx+rw*.7,cy+rh*.72],[cx+rw*.9,cy+rh*.3],
    [cx-rw*.95,cy+rh*.05],[cx+rw*.95,cy+rh*.05],
    [cx-rw*.72,cy-rh*.48],[cx,cy-rh*.68],[cx+rw*.72,cy-rh*.48],
    [cx-rw*.38,cy-rh*.95],[cx,cy-rh],[cx+rw*.38,cy-rh*.95],
    [cx-rw*.45,cy-rh*.12],[cx-rw*.18,cy-rh*.18],[cx+rw*.18,cy-rh*.18],[cx+rw*.45,cy-rh*.12],
    [cx,cy],[cx-rw*.14,cy+rh*.17],[cx+rw*.14,cy+rh*.17],
    [cx-rw*.27,cy+rh*.36],[cx,cy+rh*.42],[cx+rw*.27,cy+rh*.36],
    [cx,cy-rh*.06],
  ];

  /* Triangle faces */
  const TRIS = [
    [0,1,7],[1,2,20],[2,3,20],[3,21,4],[4,5,8],[5,6,8],
    [7,9,15],[8,11,18],[9,10,15],[10,11,17],[15,17,25],[16,17,25],[15,16,25],
    [9,12,10],[12,13,10],[13,14,11],[10,14,11],
    [15,19,20],[17,19,21],[19,22,23],[20,22,19],[21,23,24],
    [7,8,15],[15,25,18],[8,18,5],
    [0,7,9],[6,8,11],[12,13,14],
  ];

  const hue = (frame * .6) % 360;

  TRIS.forEach(([a,b,c], ti) => {
    if (!V[a]||!V[b]||!V[c]) return;
    const pulse = .08 + Math.sin(frame*.04 + ti*.8) * .04;
    const h = (hue + ti * 14) % 360;
    ctx.beginPath();
    ctx.moveTo(...V[a]); ctx.lineTo(...V[b]); ctx.lineTo(...V[c]);
    ctx.closePath();
    ctx.fillStyle = `hsla(${h},75%,58%,${pulse})`;
    ctx.fill();
    ctx.strokeStyle = `hsla(${h},85%,68%,.38)`;
    ctx.lineWidth = .9;
    ctx.stroke();
  });

  /* Landmark dots */
  V.forEach((v, i) => {
    const p = Math.sin(frame * .07 + i * .6) * .5 + .5;
    ctx.beginPath();
    ctx.arc(v[0], v[1], 1.8 + p * .8, 0, Math.PI*2);
    const h2 = (hue + i*18) % 360;
    ctx.fillStyle = `hsla(${h2},95%,72%,${.7+p*.3})`;
    ctx.fill();
  });

  /* Horizontal scan line */
  const sy = ((frame * 2.5) % (H + 40)) - 20;
  const sg = ctx.createLinearGradient(0, sy-10, 0, sy+10);
  sg.addColorStop(0,'transparent'); sg.addColorStop(.5,'rgba(0,255,180,.18)'); sg.addColorStop(1,'transparent');
  ctx.fillStyle = sg;
  ctx.fillRect(0, sy-10, W, 20);

  /* HUD corner brackets */
  const [bx1,by1,bx2,by2] = [cx-rw-18, cy-rh-18, cx+rw+18, cy+rh+18];
  const bs = 22;
  ctx.strokeStyle = 'rgba(0,255,200,.55)'; ctx.lineWidth = 1.5;
  [[bx1,by1,1,1],[bx2,by1,-1,1],[bx1,by2,1,-1],[bx2,by2,-1,-1]].forEach(([x,y,dx,dy])=>{
    ctx.beginPath(); ctx.moveTo(x,y+dy*bs); ctx.lineTo(x,y); ctx.lineTo(x+dx*bs,y); ctx.stroke();
  });

  /* Labels */
  ctx.font = '9px "Space Mono"'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(0,255,200,.55)';
  ctx.fillText('FACIAL MESH ACTIVE', bx1, by1-7);
  ctx.textAlign = 'right';
  ctx.fillStyle = `rgba(0,255,200,${.4+Math.sin(frame*.1)*.25})`;
  ctx.fillText('68 LANDMARKS', bx2, by2+16);
}

/* ─────────────────────────────────────────────────────────
   CANVAS 2 — 3-D Isometric Gift Box
───────────────────────────────────────────────────────── */
function drawGift(ctx, W, H, frame) {
  ctx.clearRect(0, 0, W, H);

  const cx = W/2, cy = H*.5;
  const flt = Math.sin(frame*.032) * 8;
  const S = Math.min(W,H) * .22;

  /* Isometric projection */
  const iso = (x,y,z) => ({
    px: cx + (x-z) * S * Math.cos(Math.PI/6),
    py: cy - flt + (x+z) * S * Math.sin(Math.PI/6) - y * S,
  });

  const TL  = iso(-1,1,-1); const TR  = iso(1,1,-1);
  const TBR = iso(1,1,1);   const TBL = iso(-1,1,1);
  const BL  = iso(-1,0,-1); const BR  = iso(1,0,-1);
  const BBR = iso(1,0,1);   const BBL = iso(-1,0,1);

  /* Subtle particle bg */
  for (let i=0; i<18; i++) {
    const angle = (i/18)*Math.PI*2 + frame*.01;
    const r = 60 + i*5 + Math.sin(frame*.04+i)*10;
    const px = cx + Math.cos(angle)*r, py = cy-flt + Math.sin(angle)*r*.45;
    ctx.beginPath(); ctx.arc(px,py,1,0,Math.PI*2);
    ctx.fillStyle = `rgba(201,168,76,${.1+Math.sin(frame*.05+i)*.08})`; ctx.fill();
  }

  /* Draw face helper */
  const face = (pts, fill, stroke) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].px,pts[0].py);
    pts.forEach(p => ctx.lineTo(p.px,p.py));
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth=1.2; ctx.stroke();
  };

  /* Box faces */
  face([TBL,TBR,BBR,BBL],'rgba(201,168,76,.13)','rgba(201,168,76,.55)');  /* front */
  face([TR,TBR,BBR,BR],   'rgba(201,168,76,.09)','rgba(201,168,76,.45)');  /* right */
  face([TL,TR,TBR,TBL],   'rgba(201,168,76,.22)','rgba(201,168,76,.7)');   /* top */

  /* Ribbon strips — front face */
  const fMidX = (TBL.px+TBR.px)/2, fMidY = (TBL.py+TBR.py)/2;
  const fBotX = (BBL.px+BBR.px)/2, fBotY = (BBL.py+BBR.py)/2;
  ctx.beginPath(); ctx.moveTo(fMidX-1,fMidY); ctx.lineTo(fMidX-1,fBotY); ctx.lineTo(fMidX+1,fBotY); ctx.lineTo(fMidX+1,fMidY); ctx.closePath();
  ctx.fillStyle='rgba(255,210,90,.6)'; ctx.fill();

  /* Ribbon strips — top face */
  const tMidX=(TL.px+TR.px)/2+(TBR.px-TR.px)/2, tMidY=(TL.py+TR.py)/2+(TBR.py-TR.py)/2;
  ctx.beginPath(); ctx.moveTo(TL.px,TL.py); ctx.lineTo(TBL.px,TBL.py); ctx.lineWidth=2.5;
  ctx.strokeStyle='rgba(255,210,90,.55)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(TR.px,TR.py); ctx.lineTo(TBR.px,TBR.py); ctx.stroke();

  /* Bow on top */
  const bx=TL.px+(TR.px-TL.px)*.5, by=TL.py+(TBR.py-TR.py)*.2-6;
  for (let s of [-1,1]) {
    ctx.beginPath();
    ctx.ellipse(bx+s*10, by-5, 9, 6, s*Math.PI*.25, 0, Math.PI*2);
    ctx.fillStyle='rgba(255,200,70,.65)'; ctx.fill();
    ctx.strokeStyle='rgba(255,220,100,.8)'; ctx.lineWidth=.8; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(bx,by-5,3.5,0,Math.PI*2);
  ctx.fillStyle='rgba(255,230,110,.9)'; ctx.fill();

  /* Ground shadow ellipse + pulse ring */
  const gy = cy - flt + S*1.25;
  const pulse = (Math.sin(frame*.05)+1)/2;
  ctx.beginPath(); ctx.ellipse(cx,gy,S*.7,S*.2,0,0,Math.PI*2);
  ctx.fillStyle='rgba(201,168,76,.07)'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx,gy,S*.7+pulse*18,S*.2+pulse*5,0,0,Math.PI*2);
  ctx.strokeStyle=`rgba(201,168,76,${.35*(1-pulse)})`; ctx.lineWidth=1; ctx.stroke();

  /* AR targeting corners around box */
  const [ax1,ay1,ax2,ay2]=[cx-S*1.5,cy-flt-S*1.7,cx+S*1.5,cy-flt+S];
  const ab=16;
  ctx.strokeStyle='rgba(201,168,76,.55)'; ctx.lineWidth=1.4;
  [[ax1,ay1,1,1],[ax2,ay1,-1,1],[ax1,ay2,1,-1],[ax2,ay2,-1,-1]].forEach(([x,y,dx,dy])=>{
    ctx.beginPath(); ctx.moveTo(x,y+dy*ab); ctx.lineTo(x,y); ctx.lineTo(x+dx*ab,y); ctx.stroke();
  });
  ctx.font='9px "Space Mono"'; ctx.fillStyle='rgba(201,168,76,.6)'; ctx.textAlign='left';
  ctx.fillText('AR OBJECT DETECTED', ax1, ay1-7);
}

/* ─────────────────────────────────────────────────────────
   CANVAS 3 — ML Dashboard
───────────────────────────────────────────────────────── */
function drawML(ctx, W, H, frame) {
  ctx.clearRect(0, 0, W, H);

  /* Grid */
  ctx.strokeStyle='rgba(232,227,217,.04)'; ctx.lineWidth=.6;
  for(let x=0;x<W;x+=28){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=0;y<H;y+=28){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}

  /* ── Metric cards ── */
  const METRICS = [
    {label:'ACCURACY', val:94.2, color:'rgba(201,168,76,1)'},
    {label:'PRECISION',val:91.8, color:'rgba(100,220,180,1)'},
    {label:'RECALL',   val:93.5, color:'rgba(160,130,255,1)'},
    {label:'F1 SCORE', val:92.7, color:'rgba(255,160,90,1)'},
  ];

  const cols=2, rows=2;
  const cw=(W-40)/cols, ch=(H-80)/rows;

  METRICS.forEach((m,i)=>{
    const col=i%cols, row=Math.floor(i/cols);
    const x=20+col*cw, y=20+row*ch;

    /* Card bg */
    ctx.fillStyle='rgba(255,255,255,.03)';
    ctx.strokeStyle='rgba(232,227,217,.08)';
    ctx.lineWidth=1;
    ctx.beginPath(); ctx.roundRect(x,y,cw-12,ch-12,4); ctx.fill(); ctx.stroke();

    /* Label */
    ctx.font='8px "Space Mono"'; ctx.fillStyle='rgba(200,195,185,.5)';
    ctx.textAlign='left'; ctx.fillText(m.label, x+10, y+18);

    /* Animated value */
    const animProg = Math.min(frame / 80, 1);
    const dispVal = (m.val * animProg).toFixed(1);
    ctx.font='bold 22px "Syne"'; ctx.fillStyle=m.color;
    ctx.fillText(dispVal + '%', x+10, y+ch-26);

    /* Progress bar */
    const bw=cw-32, bh=3;
    const bx=x+10, by=y+ch-16;
    ctx.fillStyle='rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,2); ctx.fill();
    ctx.fillStyle=m.color;
    ctx.beginPath(); ctx.roundRect(bx,by,(m.val/100)*bw*animProg,bh,2); ctx.fill();

    /* Animated sparkle on bar tip */
    const tipX=bx+(m.val/100)*bw*animProg;
    const glow=Math.sin(frame*.12+i)*0.5+0.5;
    ctx.beginPath(); ctx.arc(tipX,by+1.5,2+glow*2,0,Math.PI*2);
    ctx.fillStyle=m.color.replace('1)','0.6)'); ctx.fill();
  });

  /* ── Mini ROC curve across bottom ── */
  const ry=H-36, rh2=28, rx=20, rw2=W-40;
  ctx.font='8px "Space Mono"'; ctx.fillStyle='rgba(200,195,185,.35)'; ctx.textAlign='left';
  ctx.fillText('ROC CURVE (AUC = 0.971)', rx, ry-4);

  /* Diagonal chance line */
  ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx+rw2,ry-rh2);
  ctx.strokeStyle='rgba(232,227,217,.12)'; ctx.lineWidth=1; ctx.setLineDash([3,4]); ctx.stroke(); ctx.setLineDash([]);

  /* ROC curve */
  const rocProg=Math.min(frame/100,1);
  ctx.beginPath();
  for(let t=0;t<=rocProg*100;t++){
    const fpr=t/100;
    const tpr=1-Math.pow(1-fpr,3.2);
    const px=rx+fpr*rw2, py=ry-tpr*rh2;
    t===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
  }
  ctx.strokeStyle='rgba(201,168,76,.8)'; ctx.lineWidth=1.5; ctx.stroke();
}

/* ─────────────────────────────────────────────────────────
   CANVAS 4 — Enhanced Network / Club App
───────────────────────────────────────────────────────── */
function drawNetwork(ctx, W, H, frame) {
  ctx.clearRect(0, 0, W, H);

  /* Hex grid background */
  const hexR=22;
  for(let row=-1; row<H/hexR+1; row++){
    for(let col=-1; col<W/(hexR*1.7)+1; col++){
      const hx=col*hexR*1.73+(row%2)*hexR*.87+20;
      const hy=row*hexR*1.5+20;
      ctx.beginPath();
      for(let i=0;i<6;i++){
        const a=Math.PI/180*(60*i-30);
        const px=hx+hexR*.42*Math.cos(a), py=hy+hexR*.42*Math.sin(a);
        i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      ctx.closePath();
      ctx.strokeStyle='rgba(232,227,217,.04)'; ctx.lineWidth=.6; ctx.stroke();
    }
  }

  const NODES=[
    {label:'Members',x:W*.22,y:H*.32,isHub:false},
    {label:'Events',  x:W*.62,y:H*.22,isHub:false},
    {label:'Clubs',   x:W*.78,y:H*.62,isHub:false},
    {label:'Auth',    x:W*.25,y:H*.72,isHub:false},
    {label:'Reports', x:W*.72,y:H*.42,isHub:false},
    {label:'API',     x:W*.50,y:H*.50,isHub:true },
  ];
  const EDGES=[[0,5],[1,5],[2,5],[3,5],[4,5],[0,3],[1,4],[2,4]];

  /* Animated packets along edges */
  EDGES.forEach(([a,b])=>{
    const na=NODES[a], nb=NODES[b];
    const t=((frame*.018 + a*.37) % 1);
    const px=na.x+(nb.x-na.x)*t, py=na.y+(nb.y-na.y)*t;
    /* Edge */
    ctx.beginPath(); ctx.moveTo(na.x,na.y); ctx.lineTo(nb.x,nb.y);
    const isHub=a===5||b===5;
    ctx.strokeStyle=isHub?'rgba(201,168,76,.2)':'rgba(232,227,217,.07)';
    ctx.lineWidth=isHub?1.2:.8; ctx.stroke();
    /* Packet dot */
    ctx.beginPath(); ctx.arc(px,py,2.5,0,Math.PI*2);
    ctx.fillStyle=isHub?'rgba(201,168,76,.85)':'rgba(232,227,217,.5)'; ctx.fill();
  });

  /* Nodes */
  NODES.forEach((n,i)=>{
    const float=Math.sin(frame*.028+i)*3.5;
    const r=n.isHub?13:7;
    if(n.isHub){
      ctx.beginPath(); ctx.arc(n.x,n.y+float,r+12,0,Math.PI*2);
      ctx.fillStyle='rgba(201,168,76,.07)'; ctx.fill();
      ctx.beginPath(); ctx.arc(n.x,n.y+float,r+6,0,Math.PI*2);
      ctx.fillStyle='rgba(201,168,76,.12)'; ctx.fill();
      ctx.shadowColor='#C9A84C'; ctx.shadowBlur=18;
    }
    ctx.beginPath(); ctx.arc(n.x,n.y+float,r,0,Math.PI*2);
    ctx.fillStyle=n.isHub?'#C9A84C':'rgba(232,227,217,.55)'; ctx.fill();
    ctx.shadowBlur=0;

    /* Label */
    ctx.font=n.isHub?'bold 10px "Space Mono"':'9px "Space Mono"';
    ctx.fillStyle=n.isHub?'#C9A84C':'#7A7672';
    ctx.textAlign='center';
    ctx.fillText(n.label.toUpperCase(), n.x, n.y+float-r-7);

    /* Activity ring on hub */
    if(n.isHub){
      const pulse=(Math.sin(frame*.06)+1)/2;
      ctx.beginPath(); ctx.arc(n.x,n.y+float,r+18+pulse*8,0,Math.PI*2);
      ctx.strokeStyle=`rgba(201,168,76,${.2*(1-pulse)})`; ctx.lineWidth=1; ctx.stroke();
    }
  });

  /* Legend */
  ctx.font='8px "Space Mono"'; ctx.fillStyle='rgba(200,195,185,.25)';
  ctx.textAlign='left'; ctx.fillText('REST API LAYER', 20, H-14);
  ctx.textAlign='right'; ctx.fillStyle=`rgba(201,168,76,${.4+Math.sin(frame*.08)*.2})`;
  ctx.fillText('● LIVE', W-20, H-14);
}

/* ─────────────────────────────────────────────────────────
   Unified ProjectCanvas dispatcher
───────────────────────────────────────────────────────── */
function ProjectCanvas({ type }) {
  const ref = useRef(null);
  useEffect(()=>{
    const canvas=ref.current; if(!canvas) return;
    const ctx=canvas.getContext('2d');
    canvas.width=560; canvas.height=340;
    const W=560,H=340;
    let raf,frame=0;
    const draw=()=>{
      frame++;
      if(type==='face')    drawFace(ctx,W,H,frame);
      else if(type==='gift') drawGift(ctx,W,H,frame);
      else if(type==='ml')   drawML(ctx,W,H,frame);
      else if(type==='network') drawNetwork(ctx,W,H,frame);
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  },[type]);
  return <canvas ref={ref} className="w-full h-full object-cover" />;
}

/* ─────────────────────────────────────────────────────────
   Projects section — horizontal pin-scroll
───────────────────────────────────────────────────────── */
export default function Projects() {
  const sectionRef   = useRef(null);
  const containerRef = useRef(null);

  useEffect(()=>{
    const container=containerRef.current;
    if(!container) return;

    const getPin = () => {
      const pinW = container.scrollWidth - window.innerWidth;
      if(pinW<=0) return null;
      return gsap.to(container,{
        x:-pinW, ease:'none',
        scrollTrigger:{
          trigger:sectionRef.current,
          pin:true, scrub:1.1,
          start:'top top',
          end:()=>`+=${pinW}`,
          invalidateOnRefresh:true,
        },
      });
    };

    let pin=getPin();
    const onResize=()=>{ pin?.kill(); pin=getPin(); };
    window.addEventListener('resize',onResize);
    return ()=>{ pin?.kill(); window.removeEventListener('resize',onResize); };
  },[]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative h-screen overflow-hidden hairline-top"
    >
      <div ref={containerRef} className="absolute h-full flex items-stretch w-max">

        {/* Intro panel */}
        <div className="w-[280px] md:w-[380px] h-full flex flex-col justify-center px-8 md:px-14 shrink-0">
          <span className="block font-mono text-[10px] tracking-[.22em] text-[#7A7672] uppercase mb-5">
            Projects
          </span>
          <h2 className="font-display font-bold text-[#E8E3D9] leading-[.95]"
              style={{fontSize:'clamp(2rem,4vw,3.2rem)'}}>
            Selected<br />Work
          </h2>
        </div>

        {/* Cards */}
        {PROJECTS.map(p=>(
          <div
            key={p.index}
            className="w-[340px] md:w-[580px] h-full flex flex-col justify-center px-6 md:px-8 shrink-0 border-l border-[rgba(232,227,217,.07)]"
          >
            {/* Visual frame — taller now */}
            <div
              className="w-full mb-5 bg-[#0d0d0d] overflow-hidden"
              style={{
                height:'clamp(200px,38vh,320px)',
                border:'1px solid rgba(232,227,217,.1)',
                borderRadius:8,
              }}
            >
              <ProjectCanvas type={p.visual} />
            </div>

            <div className="flex items-start justify-between gap-4 mb-2">
              <span className="font-mono text-[10px] text-[#C9A84C] tracking-widest">{p.index}</span>
              <span className="font-mono text-[10px] text-[#7A7672] tracking-wider text-right leading-relaxed">{p.stack}</span>
            </div>

            <h3 className="font-display font-bold text-[#E8E3D9] mb-2"
                style={{fontSize:'clamp(1.15rem,2vw,1.55rem)'}}>
              {p.title}
            </h3>
            <p className="font-body text-sm text-[#7A7672] leading-relaxed max-w-sm">{p.desc}</p>
          </div>
        ))}

        <div className="w-16 shrink-0" />
      </div>
    </section>
  );
}
