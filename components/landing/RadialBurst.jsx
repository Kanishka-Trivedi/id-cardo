'use client';
import { useEffect, useRef } from 'react';

/**
 * Radial fibre-burst animation (white background, soft blue halo, warm orange core).
 * Usage: <RadialBurst height={620} />
 */
export default function RadialBurst({ height, className = '', style }) {
  const wrapRef = useRef(null);
  const cvRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current, cv = cvRef.current, ctx = cv.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

    const LIGHT = [96, 165, 250];  // top rays
    const DEEP = [34, 44, 252];    // side rays

    let rays = [], W = 0, H = 0, R = 0, ox = 0, oy = 0;
    let raf, t0 = null, inView = false, mouse = 0, sway = 0;

    const build = () => {
      const r = wrap.getBoundingClientRect();
      W = r.width; H = r.height;
      const dpr = Math.min(W < 768 ? 1.5 : 2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ox = W / 2; oy = H + 8;               // origin sits just below the bottom edge
      R = Math.min(H * 0.9, W * 0.46);
      const n = Math.round(clamp(W / 3.6, 140, 420));
      rays = Array.from({ length: n }, () => {
        // slight clustering so the fan feels organic, not uniform
        const th = Math.PI * clamp(Math.random() + Math.sin(Math.random() * 50) * 0.012);
        const side = Math.pow(Math.abs(Math.cos(th)), 1.2);       // 1 at the horizontal edges, 0 at top
        const depth = clamp(side * (0.5 + Math.random() * 0.7));   // how "deep blue" this ray is
        return {
          th,
          len: (0.4 + Math.pow(Math.random(), 0.7) * 0.6) * (0.78 + side * 0.4),
          col: mix(LIGHT, DEEP, depth),
          a: 0.28 + depth * 0.55 + Math.random() * 0.15,
          w: 0.5 + depth * 0.9 + Math.random() * 0.4,
          dr: 1.2 + depth * 1.6 + Math.random() * 1.2,
          d: Math.random() * 0.9,                                  // intro delay
          sp: 0.35 + Math.random() * 0.7, ph: Math.random() * 6.28,
          pulse: Math.random() < 0.3, ps: 0.1 + Math.random() * 0.18,
        };
      });
    };

    const draw = (now) => {
      if (t0 === null) t0 = now;
      const t = reduced ? 9 : (now - t0) / 1000;
      sway += (mouse * 0.08 - sway) * 0.05;
      ctx.clearRect(0, 0, W, H);

      // soft blue halo (elliptical, fades to white at the edges)
      ctx.save();
      ctx.translate(ox, oy); ctx.scale(1.35, 1);
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.2);
      halo.addColorStop(0, 'rgba(147,197,253,0.65)');
      halo.addColorStop(0.55, 'rgba(165,205,255,0.45)');
      halo.addColorStop(1, 'rgba(191,219,254,0)');
      ctx.fillStyle = halo; ctx.fillRect(-W, -H * 1.5, W * 2, H * 3);
      ctx.restore();

      // rays + tip dots
      for (const r of rays) {
        const grow = ease(clamp((t - r.d) / 1.8));
        const L = r.len * R * grow * (1 + 0.02 * Math.sin(t * r.sp + r.ph));
        const th = r.th + sway * r.len + 0.006 * Math.sin(t * 0.5 + r.ph);
        const x2 = ox - Math.cos(th) * L, y2 = oy - Math.sin(th) * L;
        const c = r.col.join(',');
        ctx.strokeStyle = `rgba(${c},${r.a})`;
        ctx.lineWidth = r.w;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.fillStyle = `rgba(${c},${Math.min(1, r.a + 0.2)})`;
        ctx.beginPath(); ctx.arc(x2, y2, r.dr, 0, 6.283); ctx.fill();

        if (r.pulse && grow > 0.95 && !reduced) {         // light travelling outward
          const p = (t * r.ps + r.ph) % 1;
          ctx.fillStyle = `rgba(255,255,255,${Math.sin(p * Math.PI) * 0.85})`;
          ctx.beginPath();
          ctx.arc(ox - Math.cos(th) * L * p, oy - Math.sin(th) * L * p, 1.3, 0, 6.283);
          ctx.fill();
        }
      }

      // warm orange core over the rays (gives the amber-to-grey blend near the centre)
      const core = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 0.62);
      core.addColorStop(0, 'rgba(251,170,70,0.95)');
      core.addColorStop(0.35, 'rgba(252,190,100,0.6)');
      core.addColorStop(0.7, 'rgba(253,200,120,0.18)');
      core.addColorStop(1, 'rgba(253,200,120,0)');
      ctx.fillStyle = core; ctx.fillRect(0, 0, W, H);
    };

    const loop = (now) => { if (inView) draw(now); raf = requestAnimationFrame(loop); };

    build();
    const ro = new ResizeObserver(build); ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.1 });
    io.observe(wrap);
    const move = (e) => { const r = wrap.getBoundingClientRect(); mouse = (e.clientX - r.left) / r.width - 0.5; };
    wrap.addEventListener('pointermove', move);

    if (reduced) { inView = true; draw(0); } else raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      wrap.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <div ref={wrapRef} className={className}
      style={{ position: 'relative', width: '100%', ...(height ? { height } : {}), background: '#F6F1E9', overflow: 'hidden', ...style }}>
      <canvas ref={cvRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
