'use client';
import { Check } from "@/components/ui/icons";

const ROLES = [
  {
    name: 'Schools & Principals', color: '#3b82f6', image: '/imgs/school.jpg', pos: 'center 42%',
    caption: 'Schools replace spreadsheet chaos with proofs they approve and data they control.',
    points: ['Eliminate error-prone manual spreadsheets and photo mix-ups.', 'Review and approve digital card proofs before mass printing.', 'Maintain strict control over student data sharing permissions.']
  },
  {
    name: 'Teachers & Staff', color: '#22d3ee', image: '/imgs/teachers.jpg', pos: 'center center',
    caption: 'Teachers capture passport-perfect photos and finish class rosters, even offline.',
    points: ['Mobile camera studio with built-in 3:4 passport alignment guides.', 'Quick class roster management with missing field indicators.', 'Offline draft saving for seamless classroom data collection.']
  },
  {
    name: 'Reseller Partners', color: '#f59e0b', image: '/imgs/reseller.jpg?v=2', pos: 'center 45%',
    caption: 'Resellers own their territory, design in the studio, and track every order to the plant.',
    points: ['Protected territorial assignments to prevent duplicate outreach.', 'Powerful drag-and-drop template editor and 10-step batch generator.', 'Transparent order tracking, margin views, and direct plant routing.']
  },
  {
    name: 'Manufacturing Plants', color: '#10b981', image: '/imgs/manufacturingplant.jpg?v=2', pos: 'center center',
    caption: 'Plants receive print-ready batches, schedule the floor, and ship carton-packed by class.',
    points: ['Automated 6-point pre-press validation (DPI, bleed, CMYK, barcodes).', 'Clear floor queue scheduling across high-speed press lines.', 'Systematic class-wise carton packing and shipping label generation.']
  },
];

export default function EcosystemBento() {
  return (
    <section id="benefits" className="eb">
      <style>{css}</style>
      <header className="eb-head">
        <h2>
          Built for Every Partner in the{' '}
          <span className="eb-emphasis">Ecosystem</span>
        </h2>
        <p className="eb-sub">Clear responsibilities, shared visibility, and zero operational friction.</p>
      </header>

      <div className="eb-bento">
        {ROLES.map((r, i) => {
          return (
            <article key={r.name} className={`eb-card c${i + 1}`} style={{ '--c': r.color }} tabIndex={0}>
              <div className="eb-img">
                <img src={r.image} alt={r.name} loading="eager" style={{ objectPosition: r.pos }} />
                <div className="eb-shade" aria-hidden="true" />
                <div className="eb-over">
                  <ul>{r.points.map((p) => <li key={p}><Check size={16} strokeWidth={2.2} />{p}</li>)}</ul>
                </div>
                <div className="eb-tag">{r.name}</div>
              </div>
              <p className="eb-cap">{r.caption}</p>
            </article>
          );
        })}
      </div>

    </section>
  );
}

const css = `
.eb{background:#0b1222;color:#e2e8f0;padding:56px 16px 72px;overflow:hidden;border-bottom:1px solid #1e293b}
.eb-head{text-align:center;max-width:820px;margin:0 auto 36px}
.eb-head h2{font-family:'Boska',Georgia,serif;font-weight:400;font-size:clamp(28px,4.2vw,44px);letter-spacing:-.015em;color:#ffffff;margin:0 0 14px;line-height:1.2}
.eb-head h2 .eb-emphasis{font-family:'Atavian','Boska',Georgia,serif;font-style:italic;font-weight:normal;color:#38bdf8}
.eb-sub{font-family:'Atavian',Georgia,serif;color:#94a3b8;font-size:clamp(14.5px,1.6vw,17.5px);line-height:1.6;margin:0 auto;max-width:680px}

/* bento: 1-col mobile -> 2-col tablet -> [1][2][4] / [ 3 ][4] desktop */
.eb-bento{max-width:1400px;margin:0 auto;display:grid;gap:20px;grid-template-columns:1fr;position:relative;z-index:2}
.eb-card{display:flex;flex-direction:column;gap:12px;outline:none;min-height:0}
.eb-img{position:relative;height:250px;border-radius:14px;overflow:hidden;background:#070d1f;border:1px solid #1b2538;flex:1}
.eb-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.eb-card:hover .eb-img img{transform:scale(1.04)}

@media(min-width:640px){
  .eb{padding:72px 24px 88px}
  .eb-head{margin-bottom:44px}
  .eb-bento{grid-template-columns:repeat(2,1fr);gap:22px}
  .eb-img{height:280px}
}
@media(min-width:960px){
  .eb{padding:80px 24px 96px}
  .eb-bento{grid-template-columns:repeat(3,1fr);grid-template-rows:400px 330px;gap:24px}
  .eb-card{gap:14px}
  .eb-img{height:auto}
  .c3{grid-column:1 / span 2;grid-row:2}
  .c4{grid-column:3;grid-row:1 / span 2}
}

.eb-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,13,31,0.05) 0%,rgba(7,13,31,0.35) 55%,rgba(7,13,31,0.85) 100%);z-index:1;pointer-events:none}

.eb-tag{position:absolute;left:18px;bottom:16px;right:18px;display:flex;align-items:center;z-index:3;
  font-family:'Tanker',sans-serif;font-size:clamp(21px,3.2vw,26px);font-weight:400;color:#fff;letter-spacing:.03em;line-height:1.05;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.eb-over{position:absolute;inset:0;z-index:2;display:flex;align-items:center;padding:18px 18px 54px;opacity:0;
  background:linear-gradient(180deg,rgba(7,13,31,.88),rgba(7,13,31,.97));transition:opacity .45s ease}
.eb-card:hover .eb-over,.eb-card:focus-within .eb-over{opacity:1}
.eb-over ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.eb-over li{display:flex;gap:8px;font-size:13px;line-height:1.42;color:#e2e8f0}
.eb-over li svg{flex:none;margin-top:2px;color:var(--c)}
@media(min-width:640px){
  .eb-tag{left:22px;bottom:20px;right:22px}
  .eb-over{padding:26px 26px 68px}
  .eb-over ul{gap:13px}
  .eb-over li{gap:10px;font-size:14px;line-height:1.5}
  .eb-over li svg{margin-top:3px}
}
.eb-cap{margin:0;font-size:14.5px;line-height:1.5;color:#cbd5e1;max-width:34em;font-family:'Atavian',Georgia,serif}
@media(min-width:640px){.eb-cap{font-size:15px}}

@media(prefers-reduced-motion:reduce){.eb-img img,.eb-over{transition:none}}
`;
