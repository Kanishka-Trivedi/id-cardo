'use client';
import { useEffect, useRef, useState, useMemo } from 'react';
import { Building2, Camera, Layers, FileCheck2, Factory, Truck } from 'lucide-react';

const STEPS = [
  { icon: Building2, title: 'School Registration', sub: 'Verified credentials', tip: 'Schools register with verified institutional details and affiliation credentials.' },
  { icon: Camera, title: 'Student Data & Photos', sub: '3:4 passport capture', tip: 'Teachers collect rosters and capture photos using guided 3:4 passport camera framing.' },
  { icon: Layers, title: 'Card Design Studio', sub: 'Branding & layouts', tip: 'Resellers apply approved school branding, color themes, and dynamic field layouts.' },
  { icon: FileCheck2, title: 'School Proof Review', sub: 'Principal sign-off', tip: 'Principals inspect watermarked digital proofs and request revisions before print sign-off.' },
  { icon: Factory, title: 'Industrial Production', sub: '300 DPI pre-flight', tip: 'Orders flow to certified print plants with 300 DPI pre-flight and quality control checks.' },
  { icon: Truck, title: 'Packaged Delivery', sub: 'Class-wise dispatch', tip: 'Cards are packaged by class and section, then dispatched with express carrier tracking.' },
];

// neon ramp along the flow using the custom palette: #0099cc, #66ccff, #ccffcc, #003399
const COLORS = ['#0099cc', '#66ccff', '#ccffcc', '#66ccff', '#0099cc', '#003399'];

const DRAW = 5600, HOLD = 2400, FADE = 800;
const NH = 74;

const ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

// compute node positions + bezier paths for the current width
function layout(w) {
  const horizontal = w >= 1100;
  let nw, h, nodes;
  if (horizontal) {
    const pad = Math.min(115, Math.max(96, w * 0.085)), step = (w - pad * 2) / 5;
    nw = Math.min(210, Math.max(176, step * 0.84));
    h = 320;
    nodes = STEPS.map((_, i) => ({ cx: pad + step * i, cy: i % 2 ? 220 : 100 }));
  } else {
    nw = Math.min(300, Math.max(160, w - 16));
    const gap = w < 480 ? 104 : 116;
    h = gap * 5 + NH + 24;
    const lo = nw / 2 + 6, hi = w - nw / 2 - 6;
    const swing = Math.min(180, w * 0.18);
    nodes = STEPS.map((_, i) => ({
      cx: Math.min(hi, Math.max(lo, w / 2 + (i % 2 ? swing : -swing))),
      cy: 12 + NH / 2 + gap * i,
    }));
  }
  const paths = nodes.slice(1).map((n, i) => {
    const p = nodes[i];
    if (horizontal) {
      const x1 = p.cx + nw / 2, y1 = p.cy, x2 = n.cx - nw / 2, y2 = n.cy, m = (x2 - x1) / 2;
      return { d: `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`, a: [x1, y1], b: [x2, y2] };
    }
    const x1 = p.cx, y1 = p.cy + NH / 2, x2 = n.cx, y2 = n.cy - NH / 2, m = (y2 - y1) / 2;
    return { d: `M${x1} ${y1}C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}`, a: [x1, y1], b: [x2, y2] };
  });
  return { w, h, nw, nodes, paths };
}

export default function LifecycleFlow() {
  const wrapRef = useRef(null);
  const pathRefs = useRef([]);
  const neonRefs = useRef([]);
  const groupRef = useRef(null);
  const dotRef = useRef(null);
  const haloRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(-1);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  const geo = useMemo(() => (width ? layout(width) : null), [width]);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el) setWidth(Math.round(el.getBoundingClientRect().width));
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.12 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (!geo) return;
    const paths = pathRefs.current.slice(0, 5);
    const lens = paths.map((p) => p ? p.getTotalLength() : 0);
    const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
    const total = lens.reduce((a, b) => a + b, 0);

    const paint = (d) => {
      let seg = 0;
      lens.forEach((len, i) => {
        const drawn = Math.max(0, Math.min(len, d - starts[i]));
        const el = neonRefs.current[i];
        if (el) {
          el.style.strokeDasharray = `${len + 1} ${len + 1}`;
          el.style.strokeDashoffset = len - drawn;
          el.style.opacity = drawn > 0 ? 1 : 0;
        }
        if (d >= starts[i]) seg = i;
      });
      const local = Math.max(0, Math.min(lens[seg] || 1, d - starts[seg]));
      const pt = paths[seg] && lens[seg] ? paths[seg].getPointAtLength(local) : { x: 0, y: 0 };
      const col = mix(COLORS[seg] || COLORS[0], COLORS[seg + 1] || COLORS[5], lens[seg] ? local / lens[seg] : 0);
      const visible = d > 0 && d < total ? 1 : 0;
      for (const c of [dotRef.current, haloRef.current]) {
        if (c) {
          c.setAttribute('cx', pt.x);
          c.setAttribute('cy', pt.y);
        }
      }
      if (haloRef.current) {
        haloRef.current.setAttribute('fill', col);
        haloRef.current.style.opacity = visible * 0.25;
      }
      if (dotRef.current) {
        dotRef.current.setAttribute('fill', col);
        dotRef.current.style.opacity = visible;
      }
      let n = 0;
      starts.forEach((s, i) => { if (d >= s + lens[i] - 0.5) n = i + 1; });
      setActive(d <= 0 ? 0 : n);
    };

    if (reduced) { paint(total); setActive(5); return; }
    if (!inView) return;

    let raf, t0 = performance.now();
    paint(0);
    const loop = (now) => {
      const e = now - t0;
      if (e < DRAW) {
        if (groupRef.current) groupRef.current.style.opacity = 1;
        paint(ease(Math.max(0, e) / DRAW) * total);
      }
      else if (e < DRAW + HOLD) paint(total);
      else if (e < DRAW + HOLD + FADE) {
        if (groupRef.current) groupRef.current.style.opacity = 1 - (e - DRAW - HOLD) / FADE;
      }
      else { paint(0); t0 = now + 300; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [geo, inView, reduced]);

  return (
    <section id="how-it-works" className="lf">
      <style>{css}</style>
      <header className="lf-head">
        <h2>
          The Complete School ID Card{' '}
          <span className="lf-lifecycle">Lifecycle</span>
        </h2>
        <p className="lf-sub">
          How ID Cardo orchestrates data collection, template design, institutional sign-off,
          and plant fulfillment in one continuous workflow.
        </p>
      </header>

      <div className="lf-flow" ref={wrapRef} style={{ height: geo ? geo.h : 300 }}>
        {geo && (
          <>
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const n = geo.nodes[i];
              return (
                <div key={s.title} title={s.tip}
                  className={`lf-node${active >= i ? ' on' : ''}`}
                  style={{ left: n.cx - geo.nw / 2, top: n.cy - NH / 2, width: geo.nw, height: NH, '--c': COLORS[i] }}>
                  <span className="lf-icon"><Icon size={18} strokeWidth={1.75} /></span>
                  <span className="lf-txt">
                    <b>{s.title}</b>
                    <i>{s.sub}</i>
                  </span>
                </div>
              );
            })}

            <svg className="lf-svg" width={geo.w} height={geo.h} aria-hidden="true">
              <defs>
                {geo.paths.map((p, i) => (
                  <linearGradient key={i} id={`lfg${i}`} gradientUnits="userSpaceOnUse"
                    x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]}>
                    <stop offset="0" stopColor={COLORS[i]} />
                    <stop offset="1" stopColor={COLORS[i + 1]} />
                  </linearGradient>
                ))}
              </defs>

              {/* idle edges */}
              {geo.paths.map((p, i) => (
                <path key={i} ref={(el) => (pathRefs.current[i] = el)} d={p.d} className="lf-track" />
              ))}

              {/* neon edges + travelling point */}
              <g ref={groupRef}>
                {geo.paths.map((p, i) => (
                  <path key={i} ref={(el) => (neonRefs.current[i] = el)} d={p.d}
                    className="lf-neon" stroke={`url(#lfg${i})`}
                    />
                ))}
                <circle ref={haloRef} r="8" />
                <circle ref={dotRef} r="3.5" fill="#ccffcc" stroke="#003399" strokeWidth="1.5" />
              </g>

              {/* ports */}
              {geo.paths.map((p, i) => (
                <g key={i}>
                  <circle cx={p.a[0]} cy={p.a[1]} r="3" className={`lf-port${active >= i ? ' on' : ''}`} />
                  <circle cx={p.b[0]} cy={p.b[1]} r="3" className={`lf-port${active >= i + 1 ? ' on' : ''}`} />
                </g>
              ))}
            </svg>
          </>
        )}
      </div>
    </section>
  );
}

const css = `
.lf{background:#ffffff;color:#003399;padding:56px 16px 68px;font-family:inherit;border-bottom:1px solid #e0f2fe;overflow-x:hidden}
@media(min-width:640px){.lf{padding:72px 24px 88px}}
.lf-head{text-align:center;max-width:860px;margin:0 auto 36px}
@media(min-width:640px){.lf-head{margin-bottom:48px}}
.lf-head h2{font-family:'Boska',Georgia,serif;font-weight:400;font-size:clamp(28px,4.2vw,44px);letter-spacing:-.015em;color:#003399;margin:0 0 14px;line-height:1.2}
.lf-head h2 .lf-lifecycle{font-family:'Atavian','Boska',Georgia,serif;font-style:italic;font-weight:normal;color:#0099cc}
.lf-sub{font-family:'Atavian',Georgia,serif;color:#475569;font-size:clamp(14.5px,1.6vw,17.5px);line-height:1.6;margin:0 auto;max-width:680px}
.lf-flow{position:relative;max-width:1500px;margin:0 auto}
.lf-svg{position:absolute;left:0;top:0;z-index:2;pointer-events:none;overflow:visible}
.lf-track{fill:none;stroke:#bae6fd;stroke-width:1.5;stroke-linecap:round;opacity:.9}
.lf-neon{fill:none;stroke-width:2.5;stroke-linecap:round;opacity:0}
.lf-port{fill:#66ccff;transition:fill .5s ease,filter .5s ease}
.lf-port.on{fill:#003399}
.lf-node{position:absolute;z-index:1;box-sizing:border-box;display:flex;align-items:center;gap:11px;padding:0 14px 0 12px;
  background:#003399;border:1px solid rgba(102,204,255,0.4);border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(0,51,153,0.18);
  transition:border-color .6s ease,box-shadow .6s ease,background .6s ease}
.lf-icon{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:#002266;color:#66ccff;
  transition:color .6s ease,background .6s ease,box-shadow .6s ease}
.lf-txt{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.lf-txt b{font-size:12.5px;font-weight:700;color:#f0f9ff;line-height:1.22;white-space:normal;word-break:normal;overflow:visible;transition:color .6s ease}
.lf-txt i{font-style:normal;font-size:11px;color:#bae6fd;line-height:1.2;white-space:normal;word-break:normal;overflow:visible;transition:color .6s ease}
.lf-node.on{background:#002b80;border-color:var(--c);box-shadow:0 0 18px color-mix(in srgb,var(--c) 45%,transparent), 0 4px 16px rgba(0,51,153,0.25)}
.lf-node.on .lf-icon{color:#ffffff;background:color-mix(in srgb,var(--c) 30%,#002266)}
.lf-node.on b{color:#ffffff}
.lf-node.on i{color:#ccffcc}
@media(prefers-reduced-motion:reduce){.lf-node,.lf-icon,.lf-txt b,.lf-txt i,.lf-port{transition:none}}
`;
