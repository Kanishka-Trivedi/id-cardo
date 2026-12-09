'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2,
  Camera,
  Layers,
  FileCheck2,
  Factory,
  Truck,
  Check,
  ShieldCheck,
  PackageCheck,
} from "@/components/ui/icons";

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  {
    id: '01',
    icon: Building2,
    title: 'School Registration',
    shortTitle: 'Register',
    sub: 'Verified credentials',
    tip: 'Schools register with verified institutional details and affiliation credentials.',
    badge: 'CBSE/AFF/2730012 • UDISE Verified',
  },
  {
    id: '02',
    icon: Camera,
    title: 'Student Data & Photos',
    shortTitle: 'Student Info',
    sub: '3:4 passport capture',
    tip: 'Teachers collect rosters and capture photos using guided 3:4 passport camera framing.',
    badge: 'Aarav Sharma • 3:4 Portrait Locked',
  },
  {
    id: '03',
    icon: Layers,
    title: 'Card Design Studio',
    shortTitle: 'Card Design',
    sub: 'Branding & layouts',
    tip: 'Resellers apply approved school branding, color themes, and dynamic field layouts.',
    badge: 'DPS Crest & Security Layer Applied',
  },
  {
    id: '04',
    icon: FileCheck2,
    title: 'School Proof Review',
    shortTitle: 'Approval',
    sub: 'Principal sign-off',
    tip: 'Principals inspect watermarked digital proofs and request revisions before print sign-off.',
    badge: 'Signed Off • Batch Frozen for Print',
  },
  {
    id: '05',
    icon: Factory,
    title: 'Industrial Production',
    shortTitle: 'Manufacture',
    sub: '300 DPI pre-flight',
    tip: 'Orders flow to certified print plants with 300 DPI pre-flight and quality control checks.',
    badge: '0.76mm PVC • Thermal Foil Lamination',
  },
  {
    id: '06',
    icon: Truck,
    title: 'Packaged Delivery',
    shortTitle: 'Delivery',
    sub: 'Class-wise dispatch',
    tip: 'Cards are packaged by class and section, then dispatched with express carrier tracking.',
    badge: 'Delivered • Class 6-A Verified Box',
  },
];

// Deterministic timeline breakpoints per stage for click-to-seek
const STAGE_PROGRESS = [0.06, 0.24, 0.42, 0.60, 0.78, 0.96];

export default function LifecycleFlow() {
  const sectionRef = useRef(null);
  const stagePinRef = useRef(null);
  const triggerRef = useRef(null);

  // Refs for the single continuous physical CR80 card & stage layers
  const cardPivotRef = useRef(null);
  const shadowRef = useRef(null);
  const pvcEdgeRef = useRef(null);

  // Stage 1: Registration
  const regCardStampRef = useRef(null);
  const regHudRef = useRef(null);

  // Stage 2: Student Info (Aarav)
  const guideTicksRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitImgRef = useRef(null);
  const studentNameRef = useRef(null);
  const studentMeta1Ref = useRef(null);
  const studentMeta2Ref = useRef(null);

  // Stage 3: Card Design (DPS Crest, Blue Waves, Holo Seal, QR)
  const designPatternRef = useRef(null);
  const headerBandRef = useRef(null);
  const crestRef = useRef(null);
  const bottomStripRef = useRef(null);
  const signNoteRef = useRef(null);
  const holoSealRef = useRef(null);
  const qrBlockRef = useRef(null);

  // Stage 4: School Approval (Digital Proof & Sign-off)
  const bleedMarksRef = useRef(null);
  const watermarkRef = useRef(null);
  const approvalHudRef = useRef(null);
  const approvalCheckPathRef = useRef(null);

  // Stage 5: Manufacturing (Lamination & Holographic Sheen)
  const laminationBeamRef = useRef(null);
  const holoReflectionRef = useRef(null);
  const mfgHudRef = useRef(null);

  // Stage 6: Packaging & Delivery
  const pkgBackRef = useRef(null);
  const pkgFrontRef = useRef(null);
  const deliveryHudRef = useRef(null);

  // Narrative & progress bar refs
  const progressFillRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Detect prefers-reduced-motion cleanly on client
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Build GSAP ScrollTrigger Master Timeline
  useEffect(() => {
    if (reducedMotion) return;

    const pinEl = stagePinRef.current;
    if (!pinEl) return;

    let lastStage = 0;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const buildMasterTimeline = (scrollLength) => {
        // Initial clean states (Stage 1 Start)
        gsap.set(cardPivotRef.current, {
          rotateX: 12,
          rotateY: -18,
          rotateZ: -1.5,
          y: 12,
          scale: 0.94,
          transformOrigin: 'center center',
        });
        gsap.set(shadowRef.current, { opacity: 0.45, scale: 0.94, y: 0 });
        gsap.set(pvcEdgeRef.current, { opacity: 0.85 });

        // Stage 1 elements visible initially
        gsap.set(regCardStampRef.current, { opacity: 0.9, y: 0 });
        gsap.set(regHudRef.current, { opacity: 1, y: 0, scale: 1 });

        // Stage 2 hidden initially
        gsap.set(guideTicksRef.current, { opacity: 0, scale: 1.06 });
        gsap.set(portraitWrapRef.current, { opacity: 0, scale: 0.92 });
        gsap.set(portraitImgRef.current, {
          clipPath: 'inset(100% 0% 0% 0%)',
          filter: 'blur(6px)',
          scale: 1.08,
        });
        gsap.set([studentNameRef.current, studentMeta1Ref.current, studentMeta2Ref.current], {
          opacity: 0,
          y: 10,
        });

        // Stage 3 hidden initially
        gsap.set(designPatternRef.current, {
          clipPath: 'inset(0% 100% 0% 0%)',
          opacity: 0,
        });
        gsap.set(headerBandRef.current, { opacity: 0, y: -8 });
        gsap.set(crestRef.current, { opacity: 0, scale: 0.65, rotate: -18 });
        gsap.set(bottomStripRef.current, { opacity: 0, scaleX: 0, transformOrigin: 'left center' });
        gsap.set(signNoteRef.current, { opacity: 0, y: 6 });
        gsap.set(holoSealRef.current, { opacity: 0, scale: 0.6 });
        gsap.set(qrBlockRef.current, { opacity: 0, scale: 0.75 });

        // Stage 4 hidden initially
        gsap.set(bleedMarksRef.current, { opacity: 0, scale: 1.04 });
        gsap.set(watermarkRef.current, { opacity: 0 });
        gsap.set(approvalHudRef.current, { opacity: 0, y: 12, scale: 0.94 });
        if (approvalCheckPathRef.current) {
          gsap.set(approvalCheckPathRef.current, { strokeDashoffset: 36 });
        }

        // Stage 5 hidden initially
        gsap.set(laminationBeamRef.current, { xPercent: -130, opacity: 0 });
        gsap.set(holoReflectionRef.current, { xPercent: -150, opacity: 0 });
        gsap.set(mfgHudRef.current, { opacity: 0, y: 12, scale: 0.95 });

        // Stage 6 hidden initially
        gsap.set([pkgBackRef.current, pkgFrontRef.current], { opacity: 0, y: 76, scale: 0.94 });
        gsap.set(deliveryHudRef.current, { opacity: 0, y: 14, scale: 0.95 });

        gsap.set(progressFillRef.current, { scaleX: 0.08, transformOrigin: 'left center' });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: pinEl,
            start: 'top 76px',
            end: `+=${scrollLength}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.55,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              triggerRef.current = self;
              const p = self.progress;
              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleX: Math.max(0.06, p) });
              }
              const idx = Math.min(5, Math.max(0, Math.floor(p * 6 - 0.001)));
              if (idx !== lastStage) {
                lastStage = idx;
                setActiveStage(idx);
              }
            },
          },
        });

        // --- STAGE 1 (0.0 -> 1.0): Blank Blue PVC Card settles cleanly + Registration ---
        tl.to(cardPivotRef.current, { rotateX: 5, rotateY: -7, rotateZ: 0, y: 0, scale: 1, duration: 0.7 }, 0)
          .to(shadowRef.current, { opacity: 0.6, scale: 1, duration: 0.7 }, 0)
          // Fade out Stage 1 HUD before Stage 2 starts
          .to(regHudRef.current, { opacity: 0, y: -10, duration: 0.3 }, 0.8)
          .to(regCardStampRef.current, { opacity: 0, duration: 0.3 }, 0.85);

        // --- STAGE 2 (1.0 -> 2.0): Student Information (Aarav Portrait & Details) ---
        tl.to(cardPivotRef.current, { rotateX: 3, rotateY: 7, rotateZ: 0.4, duration: 0.65 }, 1.0)
          .to(portraitWrapRef.current, { opacity: 1, scale: 1, duration: 0.35 }, 1.05)
          .to(guideTicksRef.current, { opacity: 1, scale: 1, duration: 0.25 }, 1.08)
          .to(
            portraitImgRef.current,
            { clipPath: 'inset(0% 0% 0% 0%)', filter: 'blur(0px)', scale: 1, duration: 0.5, ease: 'power3.out' },
            1.18
          )
          .to(guideTicksRef.current, { opacity: 0, duration: 0.3 }, 1.65)
          .to(studentNameRef.current, { opacity: 1, y: 0, duration: 0.28 }, 1.32)
          .to(studentMeta1Ref.current, { opacity: 1, y: 0, duration: 0.28 }, 1.48)
          .to(studentMeta2Ref.current, { opacity: 1, y: 0, duration: 0.28 }, 1.62);

        // --- STAGE 3 (2.0 -> 3.0): Card Design (DPS Crest, Blue Branding, Security Holo & QR) ---
        tl.to(cardPivotRef.current, { rotateX: 2, rotateY: -4, rotateZ: 0, duration: 0.7 }, 2.0)
          .to(designPatternRef.current, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.58, ease: 'power2.out' }, 2.05)
          .to(headerBandRef.current, { opacity: 1, y: 0, duration: 0.35 }, 2.15)
          .to(crestRef.current, { opacity: 1, scale: 1, rotate: 0, duration: 0.4, ease: 'back.out(1.4)' }, 2.2)
          .to(bottomStripRef.current, { opacity: 1, scaleX: 1, duration: 0.38 }, 2.38)
          .to(signNoteRef.current, { opacity: 1, y: 0, duration: 0.32 }, 2.44)
          .to(qrBlockRef.current, { opacity: 1, scale: 1, duration: 0.32 }, 2.48)
          .to(holoSealRef.current, { opacity: 1, scale: 1, duration: 0.36, ease: 'back.out(1.3)' }, 2.55);

        // --- STAGE 4 (3.0 -> 4.0): School Approval (Digital Proof & Principal Sign-Off) ---
        tl.to(cardPivotRef.current, { rotateX: 0, rotateY: 0, rotateZ: 0, scale: 0.97, duration: 0.5 }, 3.0)
          .to(shadowRef.current, { opacity: 0.42, scale: 0.96, duration: 0.48 }, 3.0)
          .to(bleedMarksRef.current, { opacity: 1, scale: 1, duration: 0.3 }, 3.04)
          .to(watermarkRef.current, { opacity: 1, duration: 0.25 }, 3.08)
          // Digital watermark clears right as Principal approval sign-off arrives
          .to(watermarkRef.current, { opacity: 0, duration: 0.22 }, 3.34)
          .to(approvalHudRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.3 }, 3.44)
          .to(approvalCheckPathRef.current, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.out' }, 3.5)
          // Clear Stage 4 HUD cleanly before Stage 5
          .to([bleedMarksRef.current, approvalHudRef.current], { opacity: 0, duration: 0.25 }, 3.82);

        // --- STAGE 5 (4.0 -> 5.0): Manufacturing (Physical 3D PVC Tilt, Lamination & Holo Reflection) ---
        tl.to(cardPivotRef.current, { rotateX: 8, rotateY: 16, rotateZ: -1, scale: 1.03, y: -4, duration: 0.65 }, 4.0)
          .to(shadowRef.current, { opacity: 0.72, scale: 1.04, duration: 0.6 }, 4.0)
          .to(mfgHudRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.3 }, 4.15)
          // 300 DPI Thermal Lamination Beam
          .to(laminationBeamRef.current, { opacity: 1, duration: 0.08 }, 4.18)
          .to(laminationBeamRef.current, { xPercent: 145, duration: 0.48, ease: 'power1.inOut' }, 4.2)
          .to(laminationBeamRef.current, { opacity: 0, duration: 0.1 }, 4.62)
          // Controlled Holographic Reflection Sweep
          .to(holoReflectionRef.current, { opacity: 0.95, duration: 0.1 }, 4.42)
          .to(holoReflectionRef.current, { xPercent: 160, duration: 0.52, ease: 'sine.inOut' }, 4.44)
          .to(holoReflectionRef.current, { opacity: 0, duration: 0.12 }, 4.88)
          .to(mfgHudRef.current, { opacity: 0, y: -8, duration: 0.25 }, 4.85);

        // --- STAGE 6 (5.0 -> 6.0): Packaging & Delivery (Card Tucks Inside Class Sleeve + Confirmation) ---
        tl.to(cardPivotRef.current, { rotateX: 3, rotateY: -4, rotateZ: 0, scale: 0.87, y: -32, duration: 0.48 }, 5.0)
          .to([pkgBackRef.current, pkgFrontRef.current], { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' }, 5.08)
          // Card slides smoothly down into the protective sleeve pocket
          .to(cardPivotRef.current, { y: 18, scale: 0.84, rotateX: 0, rotateY: 0, duration: 0.48, ease: 'power2.inOut' }, 5.38)
          .to(shadowRef.current, { opacity: 0.55, scale: 0.88, y: 16, duration: 0.45 }, 5.38)
          .to(deliveryHudRef.current, { opacity: 1, y: 0, scale: 1, duration: 0.36, ease: 'power2.out' }, 5.62);

        return tl;
      };

      mm.add('(min-width: 1024px)', () => {
        buildMasterTimeline(4000);
      });

      mm.add('(max-width: 1023px)', () => {
        buildMasterTimeline(3000);
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleJumpToStage = (index) => {
    setActiveStage(index);
    if (reducedMotion || !triggerRef.current) return;
    const st = triggerRef.current;
    const targetY = st.start + (st.end - st.start) * STAGE_PROGRESS[index];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const currentStage = STAGES[activeStage] || STAGES[0];
  const ActiveIcon = currentStage.icon;

  return (
    <section ref={sectionRef} id="how-it-works" className="lfj-section">
      <style>{css}</style>

      {/* Editorial Section Header */}
      <header className="lfj-head">
        <h2>
          The Complete School ID Card{' '}
          <span className="lfj-lifecycle">Lifecycle</span>
        </h2>
        <p className="lfj-sub">
          How ID Cardo orchestrates data collection, template design, institutional sign-off,
          and plant fulfillment in one continuous workflow.
        </p>
      </header>

      {/* REDUCED MOTION INTERACTIVE FALLBACK */}
      {reducedMotion ? (
        <div className="lfj-reduced-wrap">
          <div className="lfj-reduced-grid">
            <div className="lfj-stage-card-col">
              <StaticCardStage stageIndex={activeStage} />
            </div>

            <div className="lfj-narrative-col">
              <div className="lfj-stage-eyebrow">
                <ActiveIcon size={15} strokeWidth={2} />
                <span>
                  STAGE {currentStage.id} / 06 • {currentStage.sub}
                </span>
              </div>
              <h3 className="lfj-stage-title">{currentStage.title}</h3>
              <p className="lfj-stage-desc">{currentStage.tip}</p>
              <div className="lfj-stage-pill">
                <Check size={14} strokeWidth={2.5} />
                <span>{currentStage.badge}</span>
              </div>

              <div className="lfj-rail" role="tablist" aria-label="ID Card Lifecycle Stages">
                {STAGES.map((s, idx) => {
                  const Icon = s.icon;
                  const isActive = activeStage === idx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleJumpToStage(idx)}
                      className={`lfj-rail-item${isActive ? ' active' : ''}`}
                    >
                      <span className="lfj-rail-num">{s.id}</span>
                      <Icon size={15} strokeWidth={1.9} className="lfj-rail-ico" />
                      <span className="lfj-rail-txt lfj-rail-full">{s.title}</span>
                      <span className="lfj-rail-txt lfj-rail-short">{s.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* CONTINUOUS SCROLL-DRIVEN CINEMATIC PINNED STAGE */
        <div ref={stagePinRef} className="lfj-pin-stage">
          <div className="lfj-stage-inner">
            {/* LEFT / TOP: CINEMATIC 3D PHYSICAL CR80 ID CARD STAGE */}
            <div className="lfj-visual-col">
              <div className="lfj-studio-backdrop" aria-hidden="true" />

              {/* Top Floating HUDs: Stage 1 & Stage 4 & Stage 5 */}
              <div className="lfj-hud-layer" aria-hidden="true">
                <div ref={regHudRef} className="lfj-hud lfj-hud-top">
                  <span className="lfj-hud-dot lfj-dot-blue" />
                  <span>DPS R.K. Puram Registered • CBSE/AFF/2730012</span>
                </div>

                <div ref={approvalHudRef} className="lfj-hud lfj-hud-approval">
                  <svg className="lfj-check-svg" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#10b981" fillOpacity="0.16" />
                    <path
                      ref={approvalCheckPathRef}
                      d="M7.5 12.5 L10.5 15.5 L16.5 9"
                      stroke="#059669"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36"
                    />
                  </svg>
                  <span>Approved by Dr. Sunita Rao • Print Frozen</span>
                </div>

                <div ref={mfgHudRef} className="lfj-hud lfj-hud-mfg">
                  <span className="lfj-hud-dot lfj-dot-cyan" />
                  <span>300 DPI CMYK • 0.76mm PVC • QC Verified</span>
                </div>
              </div>

              {/* Central 3D Scene Assembly (Card + Packaging Pocket Layers) */}
              <div className="lfj-scene-box">
                {/* Ambient Studio Shadow */}
                <div ref={shadowRef} className="lfj-card-shadow" aria-hidden="true" />

                {/* Stage 6: Packaging Back Layer (behind card) */}
                <div ref={pkgBackRef} className="lfj-pkg-back" aria-hidden="true">
                  <div className="lfj-pkg-inner-flap">
                    <span>CLASS 6 • SECTION A • BATCH #DPS-26</span>
                  </div>
                </div>

                {/* CENTRAL EVOLVING CR80 BLUE PVC CARD */}
                <div ref={cardPivotRef} className="lfj-card-pivot">
                  {/* Realistic PVC Thickness Slab Layer */}
                  <div ref={pvcEdgeRef} className="lfj-pvc-slab" aria-hidden="true" />

                  <div className="lfj-card-face">
                    {/* Layer 0: Deep Blue PVC Base + Satin Specular */}
                    <div className="lfj-pvc-base" />

                    {/* Stage 1: Subtle Blank Registration Micro-Etch */}
                    <div ref={regCardStampRef} className="lfj-reg-stamp">
                      <span className="lfj-reg-chip" />
                      <span>CR80 PVC SUBSTRATE • UDISE 07040200101</span>
                    </div>

                    {/* Stage 3: Institutional Blue Guilloche Design + Accent Stripe */}
                    <div ref={designPatternRef} className="lfj-design-layer" aria-hidden="true">
                      <svg className="lfj-guilloche" viewBox="0 0 420 265" preserveAspectRatio="none">
                        <path
                          d="M-20 210 Q 110 155 240 205 T 450 185 L 450 265 L -20 265 Z"
                          fill="rgba(56, 189, 248, 0.14)"
                        />
                        <path
                          d="M-20 230 Q 130 185 270 225 T 450 208"
                          stroke="rgba(186, 230, 253, 0.25)"
                          strokeWidth="1.2"
                          fill="none"
                        />
                        <circle
                          cx="370"
                          cy="65"
                          r="95"
                          stroke="rgba(255, 255, 255, 0.08)"
                          strokeWidth="1"
                          fill="none"
                        />
                      </svg>
                      <div ref={bottomStripRef} className="lfj-gold-accent-line" />
                    </div>

                    {/* Stage 3: DPS Header Band + Crest */}
                    <div ref={headerBandRef} className="lfj-card-header">
                      <div className="lfj-card-brand-left">
                        <div ref={crestRef} className="lfj-crest-wrap">
                          <img src="/dps-crest.svg" alt="Delhi Public School Crest" />
                        </div>
                        <div>
                          <div className="lfj-school-name">DELHI PUBLIC SCHOOL</div>
                          <div className="lfj-school-meta">R.K. PURAM, NEW DELHI • CBSE 2730012</div>
                        </div>
                      </div>
                      <span className="lfj-year-chip">2026–27</span>
                    </div>

                    {/* Stage 2: Student Body (Aarav Portrait + Progressive Data) */}
                    <div className="lfj-card-body">
                      <div ref={portraitWrapRef} className="lfj-portrait-slot">
                        <img
                          ref={portraitImgRef}
                          src="/student-aarav.jpg"
                          alt="Aarav Sharma Student Portrait"
                          className="lfj-portrait-img"
                        />
                        {/* 3:4 Passport Capture Guides */}
                        <div ref={guideTicksRef} className="lfj-passport-guides" aria-hidden="true">
                          <i className="tl" />
                          <i className="tr" />
                          <i className="bl" />
                          <i className="br" />
                        </div>
                      </div>

                      <div className="lfj-student-fields">
                        <div ref={studentNameRef} className="lfj-field-group">
                          <span className="lfj-field-lbl">STUDENT NAME</span>
                          <strong className="lfj-field-name">AARAV SHARMA</strong>
                        </div>

                        <div ref={studentMeta1Ref} className="lfj-meta-grid">
                          <div>
                            <span className="lfj-field-lbl">CLASS & SEC</span>
                            <span className="lfj-field-val">Class 6 - A</span>
                          </div>
                          <div>
                            <span className="lfj-field-lbl">ROLL NO.</span>
                            <span className="lfj-field-val lfj-mono">12</span>
                          </div>
                        </div>

                        <div ref={studentMeta2Ref} className="lfj-meta-grid">
                          <div>
                            <span className="lfj-field-lbl">ID NUMBER</span>
                            <span className="lfj-field-val lfj-mono">ICR-2026-0842</span>
                          </div>
                          <div>
                            <span className="lfj-field-lbl">BLOOD</span>
                            <span className="lfj-field-val lfj-blood">B+</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stage 3: Card Bottom Security Elements (Holo Seal + Dynamic QR) */}
                    <div className="lfj-card-footer">
                      <div ref={signNoteRef} className="lfj-sign-note">
                        <span className="lfj-sign-script">Dr. Sunita Rao</span>
                        <span className="lfj-sign-role">Principal • Authorized Signatory</span>
                      </div>

                      <div className="lfj-security-right">
                        <div ref={holoSealRef} className="lfj-holo-wrap">
                          <img src="/hologram-seal.svg" alt="Security Hologram Seal" />
                        </div>
                        <div ref={qrBlockRef} className="lfj-qr-wrap" aria-hidden="true">
                          <svg viewBox="0 0 36 36" fill="none">
                            <rect width="36" height="36" rx="4" fill="#ffffff" />
                            <rect x="4" y="4" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                            <rect x="7.5" y="7.5" width="3" height="3" fill="#0f172a" />
                            <rect x="22" y="4" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                            <rect x="25.5" y="7.5" width="3" height="3" fill="#0f172a" />
                            <rect x="4" y="22" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                            <rect x="7.5" y="25.5" width="3" height="3" fill="#0f172a" />
                            <path d="M17 6h3v5h-3zM17 15h6v3h-6zM22 21h4v4h-4zM28 19h4v8h-4zM18 28h7v4h-7zM28 29h4v3h-4z" fill="#0f172a" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Stage 4: Pre-press Bleed Crop Marks & Watermark */}
                    <div ref={bleedMarksRef} className="lfj-bleed-frame" aria-hidden="true">
                      <span className="lfj-bleed-label">3MM PRE-PRESS BLEED • 1:1 PROOF</span>
                    </div>
                    <div ref={watermarkRef} className="lfj-watermark" aria-hidden="true">
                      <span>DIGITAL PROOF • APPROVAL PENDING</span>
                    </div>

                    {/* Stage 5: Thermal Lamination Beam & Iridescent Holographic Sheen */}
                    <div ref={laminationBeamRef} className="lfj-lamination-beam" aria-hidden="true" />
                    <div ref={holoReflectionRef} className="lfj-holo-sheen" aria-hidden="true" />
                  </div>
                </div>

                {/* Stage 6: Packaging Front Pocket (in front of card lower half!) */}
                <div ref={pkgFrontRef} className="lfj-pkg-front" aria-hidden="true">
                  <div className="lfj-pkg-notch" />
                  <div className="lfj-pkg-front-content">
                    <div className="lfj-pkg-brand">
                      <img src="/brand/iCardo Logo Dark.svg" alt="ID Cardo" />
                      <span className="lfj-pkg-qty">42 CARDS • SEALED</span>
                    </div>
                    <div className="lfj-pkg-meta">
                      <strong>Delhi Public School, R.K. Puram</strong>
                      <span>Class 6 — Section A • Carton #01</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stage 6 Final Delivery Confirmation */}
              <div ref={deliveryHudRef} className="lfj-hud lfj-hud-delivery" aria-hidden="true">
                <PackageCheck size={16} strokeWidth={2.2} className="text-emerald-600" />
                <span>Delivered & Verified • Class 6-A Order Complete</span>
              </div>
            </div>

            {/* RIGHT / BOTTOM: EDITORIAL STAGE NARRATIVE & 6-STEP PROGRESS RAIL */}
            <div className="lfj-narrative-col">
              <div className="lfj-progress-bar" aria-hidden="true">
                <div ref={progressFillRef} className="lfj-progress-fill" />
              </div>

              <div className="lfj-narrative-body" key={currentStage.id}>
                <div className="lfj-stage-eyebrow">
                  <ActiveIcon size={15} strokeWidth={2} />
                  <span>
                    STAGE {currentStage.id} / 06 • {currentStage.sub}
                  </span>
                </div>

                <h3 className="lfj-stage-title">{currentStage.title}</h3>
                <p className="lfj-stage-desc">{currentStage.tip}</p>

                <div className="lfj-stage-pill">
                  <ShieldCheck size={14} strokeWidth={2.2} />
                  <span>{currentStage.badge}</span>
                </div>
              </div>

              {/* Clickable 6-Stage Progress Rail */}
              <div className="lfj-rail" role="tablist" aria-label="ID Card Lifecycle Stages">
                {STAGES.map((s, idx) => {
                  const Icon = s.icon;
                  const isActive = activeStage === idx;
                  const isDone = activeStage > idx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleJumpToStage(idx)}
                      className={`lfj-rail-item${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
                    >
                      <span className="lfj-rail-num">{s.id}</span>
                      <Icon size={14} strokeWidth={1.9} className="lfj-rail-ico" />
                      <span className="lfj-rail-txt lfj-rail-full">{s.title}</span>
                      <span className="lfj-rail-txt lfj-rail-short">{s.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Clean Static Stage Preview for `prefers-reduced-motion: reduce`.
 * Allows stepping through every visual stage without scroll pinning or 3D scrubbing.
 */
function StaticCardStage({ stageIndex }) {
  const showStudent = stageIndex >= 1;
  const showDesign = stageIndex >= 2;
  const isProof = stageIndex === 3;
  const isMfg = stageIndex === 4;
  const isPackaged = stageIndex === 5;

  return (
    <div className="lfj-visual-col lfj-static-col">
      <div className="lfj-studio-backdrop" aria-hidden="true" />
      <div className="lfj-scene-box">
        <div className="lfj-card-shadow" style={{ opacity: 0.52 }} aria-hidden="true" />

        {isPackaged && (
          <div className="lfj-pkg-back" style={{ opacity: 1, transform: 'none' }} aria-hidden="true">
            <div className="lfj-pkg-inner-flap">
              <span>CLASS 6 • SECTION A • BATCH #DPS-26</span>
            </div>
          </div>
        )}

        <div
          className="lfj-card-pivot"
          style={{
            transform: isPackaged
              ? 'translateY(18px) scale(0.84)'
              : isMfg
              ? 'rotateX(6deg) rotateY(12deg) scale(1.02)'
              : 'rotateX(3deg) rotateY(-4deg)',
            transition: 'none',
          }}
        >
          <div className="lfj-pvc-slab" />
          <div className="lfj-card-face">
            <div className="lfj-pvc-base" />

            {stageIndex === 0 && (
              <div className="lfj-reg-stamp" style={{ opacity: 0.9 }}>
                <span className="lfj-reg-chip" />
                <span>CR80 PVC SUBSTRATE • UDISE 07040200101</span>
              </div>
            )}

            {showDesign && (
              <div className="lfj-design-layer" style={{ opacity: 1 }}>
                <svg className="lfj-guilloche" viewBox="0 0 420 265" preserveAspectRatio="none">
                  <path
                    d="M-20 210 Q 110 155 240 205 T 450 185 L 450 265 L -20 265 Z"
                    fill="rgba(56, 189, 248, 0.14)"
                  />
                </svg>
                <div className="lfj-gold-accent-line" style={{ opacity: 1 }} />
              </div>
            )}

            {showDesign && (
              <div className="lfj-card-header" style={{ opacity: 1 }}>
                <div className="lfj-card-brand-left">
                  <div className="lfj-crest-wrap" style={{ opacity: 1 }}>
                    <img src="/dps-crest.svg" alt="Delhi Public School Crest" />
                  </div>
                  <div>
                    <div className="lfj-school-name">DELHI PUBLIC SCHOOL</div>
                    <div className="lfj-school-meta">R.K. PURAM, NEW DELHI • CBSE 2730012</div>
                  </div>
                </div>
                <span className="lfj-year-chip">2026–27</span>
              </div>
            )}

            <div className="lfj-card-body">
              {showStudent && (
                <div className="lfj-portrait-slot" style={{ opacity: 1 }}>
                  <img
                    src="/student-aarav.jpg"
                    alt="Aarav Sharma Student Portrait"
                    className="lfj-portrait-img"
                  />
                </div>
              )}

              {showStudent && (
                <div className="lfj-student-fields">
                  <div className="lfj-field-group" style={{ opacity: 1 }}>
                    <span className="lfj-field-lbl">STUDENT NAME</span>
                    <strong className="lfj-field-name">AARAV SHARMA</strong>
                  </div>
                  <div className="lfj-meta-grid" style={{ opacity: 1 }}>
                    <div>
                      <span className="lfj-field-lbl">CLASS & SEC</span>
                      <span className="lfj-field-val">Class 6 - A</span>
                    </div>
                    <div>
                      <span className="lfj-field-lbl">ROLL NO.</span>
                      <span className="lfj-field-val lfj-mono">12</span>
                    </div>
                  </div>
                  <div className="lfj-meta-grid" style={{ opacity: 1 }}>
                    <div>
                      <span className="lfj-field-lbl">ID NUMBER</span>
                      <span className="lfj-field-val lfj-mono">ICR-2026-0842</span>
                    </div>
                    <div>
                      <span className="lfj-field-lbl">BLOOD</span>
                      <span className="lfj-field-val lfj-blood">B+</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {showDesign && (
              <div className="lfj-card-footer">
                <div className="lfj-sign-note">
                  <span className="lfj-sign-script">Dr. Sunita Rao</span>
                  <span className="lfj-sign-role">Principal • Authorized Signatory</span>
                </div>
                <div className="lfj-security-right">
                  <div className="lfj-holo-wrap" style={{ opacity: 1 }}>
                    <img src="/hologram-seal.svg" alt="Security Hologram Seal" />
                  </div>
                  <div className="lfj-qr-wrap" style={{ opacity: 1 }} aria-hidden="true">
                    <svg viewBox="0 0 36 36" fill="none">
                      <rect width="36" height="36" rx="4" fill="#ffffff" />
                      <rect x="4" y="4" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                      <rect x="7.5" y="7.5" width="3" height="3" fill="#0f172a" />
                      <rect x="22" y="4" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                      <rect x="25.5" y="7.5" width="3" height="3" fill="#0f172a" />
                      <rect x="4" y="22" width="10" height="10" rx="1.5" stroke="#0f172a" strokeWidth="2.2" />
                      <rect x="7.5" y="25.5" width="3" height="3" fill="#0f172a" />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {isProof && (
              <div className="lfj-bleed-frame" style={{ opacity: 1 }}>
                <span className="lfj-bleed-label">SCHOOL PROOF APPROVED • READY FOR PLANT</span>
              </div>
            )}
          </div>
        </div>

        {isPackaged && (
          <div className="lfj-pkg-front" style={{ opacity: 1, transform: 'none' }} aria-hidden="true">
            <div className="lfj-pkg-notch" />
            <div className="lfj-pkg-front-content">
              <div className="lfj-pkg-brand">
                <img src="/brand/iCardo Logo Dark.svg" alt="ID Cardo" />
                <span className="lfj-pkg-qty">42 CARDS • SEALED</span>
              </div>
              <div className="lfj-pkg-meta">
                <strong>Delhi Public School, R.K. Puram</strong>
                <span>Class 6 — Section A • Carton #01</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const css = `
.lfj-section {
  background: #F6F1E9;
  color: #003399;
  border-bottom: 1px solid #D9CDB8;
  position: relative;
  overflow-x: clip;
}

/* Header */
.lfj-head {
  text-align: center;
  max-width: 860px;
  margin: 0 auto;
  padding: 28px 20px 8px;
}
@media (min-width: 768px) {
  .lfj-head { padding: 36px 24px 12px; }
}
.lfj-head h2 {
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: clamp(28px, 4.2vw, 44px);
  letter-spacing: -0.025em;
  color: #003399;
  margin: 0 0 10px;
  line-height: 1.15;
}
.lfj-head h2 .lfj-lifecycle {
  font-family: 'Atavian', var(--font-sans), serif;
  font-style: italic;
  font-weight: normal;
  color: #0099cc;
}
.lfj-sub {
  font-family: var(--font-sans);
  color: #475569;
  font-size: clamp(14.5px, 1.5vw, 17px);
  line-height: 1.55;
  margin: 0 auto;
  max-width: 640px;
}

/* Pinned Stage */
.lfj-pin-stage {
  width: 100%;
  height: auto;
  min-height: min(500px, 72dvh);
  padding-top: 12px;
  padding-bottom: 28px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  background: #F6F1E9;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}
@media (min-width: 1024px) {
  .lfj-pin-stage {
    padding-top: 20px;
    padding-bottom: 40px;
    align-items: flex-start;
  }
}
.lfj-stage-inner {
  width: 100%;
  max-width: 1260px;
  margin: 0 auto;
  padding: 4px 14px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  align-items: center;
}
@media (min-width: 640px) {
  .lfj-stage-inner { padding: 8px 24px; gap: 14px; }
}
@media (min-width: 1024px) {
  .lfj-stage-inner {
    margin: 0 auto;
    padding: 0 36px;
    grid-template-columns: minmax(0, 1.16fr) minmax(0, 0.84fr);
    gap: 44px;
  }
}

/* Left Cinematic Stage */
.lfj-visual-col {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: 12px 10px 18px;
  border-radius: 22px;
  background: radial-gradient(85% 80% at 50% 48%, #E9DFCF 0%, #FBF8F3 62%, #F6F1E9 100%);
  border: 1px solid #D9CDB8;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.85), 0 20px 50px -30px rgba(43, 33, 24, 0.14);
  overflow: hidden;
}
@media (min-width: 640px) {
  .lfj-visual-col { border-radius: 26px; padding: 18px 20px 24px; }
}
@media (min-width: 1024px) {
  .lfj-visual-col {
    border-radius: 28px;
    min-height: min(410px, 60dvh);
    padding: clamp(18px, 2.5dvh, 32px) 28px;
  }
}

.lfj-studio-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at 22% 18%, rgba(102, 204, 255, 0.22), transparent 45%),
    radial-gradient(circle at 80% 82%, rgba(0, 51, 153, 0.08), transparent 50%);
}

/* Floating Stage HUDs */
.lfj-hud-layer {
  position: relative;
  width: 100%;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  z-index: 10;
}
@media (min-width: 640px) {
  .lfj-hud-layer { height: 30px; margin-bottom: 10px; }
}
.lfj-hud {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  background: rgba(251, 248, 243, 0.94);
  border: 1px solid #D9CDB8;
  color: #2B2118;
  box-shadow: 0 8px 22px -6px rgba(43, 33, 24, 0.14);
  backdrop-filter: blur(8px);
}
@media (min-width: 640px) {
  .lfj-hud { font-size: 12px; gap: 8px; padding: 6px 14px; }
}
.lfj-hud-approval {
  border-color: #a7f3d0;
  background: rgba(236, 253, 245, 0.95);
  color: #065f46;
}
.lfj-hud-mfg {
  border-color: #bae6fd;
  background: rgba(240, 249, 255, 0.95);
  color: #0369a1;
}
.lfj-hud-delivery {
  position: relative;
  margin-top: 8px;
  border-color: #a7f3d0;
  background: rgba(236, 253, 245, 0.96);
  color: #065f46;
  z-index: 12;
}
@media (min-width: 640px) {
  .lfj-hud-delivery { margin-top: 12px; }
}
.lfj-hud-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex: none;
}
.lfj-dot-blue { background: #003399; box-shadow: 0 0 0 3px rgba(0, 51, 153, 0.18); }
.lfj-dot-cyan { background: #0099cc; box-shadow: 0 0 0 3px rgba(0, 153, 204, 0.2); }
.lfj-check-svg { width: 16px; height: 16px; flex: none; }

/* 3D CR80 Scene Box - viewport-height aware on mobile, tablet, and short laptops */
.lfj-scene-box {
  position: relative;
  width: 100%;
  max-width: min(76vw, 40dvh, 290px);
  aspect-ratio: 1.586 / 1;
  perspective: 1400px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}
@media (min-width: 640px) {
  .lfj-scene-box { max-width: min(68vw, 44dvh, 355px); }
}
@media (min-width: 1024px) {
  .lfj-scene-box { max-width: min(440px, 60dvh); }
}

.lfj-card-shadow {
  position: absolute;
  bottom: -24px;
  left: 8%;
  right: 8%;
  height: 28px;
  border-radius: 999px;
  background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.32) 0%, rgba(0, 51, 153, 0.12) 48%, transparent 74%);
  filter: blur(8px);
  pointer-events: none;
}

.lfj-card-pivot {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  z-index: 4;
  will-change: transform;
}

/* Realistic PVC Core Edge Thickness */
.lfj-pvc-slab {
  position: absolute;
  inset: 0;
  border-radius: 15px;
  transform: translate3d(-4px, 4px, -6px);
  background: linear-gradient(135deg, #cbd5e1 0%, #e2e8f0 48%, #94a3b8 100%);
  border: 1px solid rgba(15, 23, 42, 0.16);
  box-shadow: -2px 3px 10px rgba(15, 23, 42, 0.22);
  pointer-events: none;
}
@media (min-width: 640px) {
  .lfj-pvc-slab { border-radius: 18px; }
}

.lfj-card-face {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 13px;
  overflow: hidden;
  padding: 9px 11px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #ffffff;
  border: 1px solid rgba(186, 230, 253, 0.35);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.42),
    inset 0 -1px 2px rgba(0, 12, 48, 0.45),
    0 18px 38px -12px rgba(9, 33, 102, 0.45);
}
@media (min-width: 640px) {
  .lfj-card-face { border-radius: 18px; padding: 14px 18px; }
}
@media (min-width: 1024px) {
  .lfj-card-face { padding: 16px 20px; }
}

.lfj-pvc-base {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(110% 80% at 15% 5%, rgba(56, 189, 248, 0.28) 0%, transparent 55%),
    linear-gradient(135deg, #0b2b80 0%, #1746bd 48%, #092061 100%);
  z-index: 0;
}

/* Stage 1 Blank Micro Stamp */
.lfj-reg-stamp {
  position: absolute;
  bottom: 14px;
  left: 16px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 9px;
  letter-spacing: 0.06em;
  color: rgba(186, 230, 253, 0.65);
}
.lfj-reg-chip {
  width: 24px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgba(186, 230, 253, 0.4);
  background: linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04));
}

/* Stage 3 Design Layer */
.lfj-design-layer {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.lfj-guilloche {
  width: 100%;
  height: 100%;
  display: block;
}
.lfj-gold-accent-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 24%;
  height: 1.5px;
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.85), rgba(102, 204, 255, 0.7), transparent);
}

/* Card Header */
.lfj-card-header {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.22);
  padding-bottom: 6px;
}
@media (min-width: 640px) {
  .lfj-card-header { padding-bottom: 8px; }
}
.lfj-card-brand-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.lfj-crest-wrap {
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #ffffff;
  padding: 2px;
  display: grid;
  place-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
  flex: none;
}
@media (min-width: 640px) {
  .lfj-crest-wrap { width: 34px; height: 34px; }
}
.lfj-crest-wrap img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.lfj-school-name {
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 1.15;
  white-space: nowrap;
}
.lfj-school-meta {
  font-size: 7px;
  color: #bae6fd;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
@media (min-width: 1024px) {
  .lfj-school-name { font-size: 12px; }
  .lfj-school-meta { font-size: 8.5px; }
}
.lfj-year-chip {
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 8px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
  white-space: nowrap;
  flex: none;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.26);
}
@media (min-width: 1024px) {
  .lfj-year-chip { font-size: 9px; padding: 3px 8px; }
}

/* Card Body */
.lfj-card-body {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: auto 0;
}
@media (min-width: 640px) {
  .lfj-card-body { gap: 16px; }
}
.lfj-portrait-slot {
  position: relative;
  width: 50px;
  aspect-ratio: 3 / 4;
  border-radius: 7px;
  background: #e2e8f0;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  overflow: hidden;
  flex: none;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.25);
}
@media (min-width: 640px) {
  .lfj-portrait-slot { width: 68px; border-radius: 9px; border-width: 2px; }
}
@media (min-width: 1024px) {
  .lfj-portrait-slot { width: 80px; border-radius: 10px; }
}
.lfj-portrait-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  display: block;
}
.lfj-passport-guides {
  position: absolute;
  inset: 4px;
  pointer-events: none;
}
.lfj-passport-guides i {
  position: absolute;
  width: 8px;
  height: 8px;
  border-color: #38bdf8;
  border-style: solid;
  border-width: 0;
}
.lfj-passport-guides .tl { top: 0; left: 0; border-top-width: 2px; border-left-width: 2px; }
.lfj-passport-guides .tr { top: 0; right: 0; border-top-width: 2px; border-right-width: 2px; }
.lfj-passport-guides .bl { bottom: 0; left: 0; border-bottom-width: 2px; border-left-width: 2px; }
.lfj-passport-guides .br { bottom: 0; right: 0; border-bottom-width: 2px; border-right-width: 2px; }

.lfj-student-fields {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
@media (min-width: 640px) {
  .lfj-student-fields { gap: 7px; }
}
.lfj-field-group {
  display: flex;
  flex-direction: column;
}
.lfj-field-lbl {
  display: block;
  font-size: 7px;
  letter-spacing: 0.08em;
  color: rgba(186, 230, 253, 0.82);
  font-weight: 600;
}
.lfj-field-name {
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.03em;
  color: #ffffff;
}
.lfj-meta-grid {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 8px;
}
.lfj-field-val {
  display: block;
  font-size: 9.5px;
  font-weight: 600;
  color: #f8fafc;
}
@media (min-width: 640px) {
  .lfj-field-lbl { font-size: 8px; }
  .lfj-field-name { font-size: 15px; }
  .lfj-field-val { font-size: 11px; }
}
.lfj-mono { font-family: var(--font-sans); font-variant-numeric: tabular-nums; }
.lfj-blood { color: #fecaca; font-weight: 800; }

/* Card Footer (Principal + Holo + QR) */
.lfj-card-footer {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-top: 2px;
}
.lfj-sign-note {
  display: flex;
  flex-direction: column;
}
.lfj-sign-script {
  font-family: 'Atavian', Georgia, serif;
  font-style: italic;
  font-size: 10px;
  color: #e0f2fe;
}
.lfj-sign-role {
  font-size: 6.5px;
  color: rgba(186, 230, 253, 0.75);
}
@media (min-width: 640px) {
  .lfj-sign-script { font-size: 11.5px; }
  .lfj-sign-role { font-size: 7.5px; }
}
.lfj-security-right {
  display: flex;
  align-items: center;
  gap: 7px;
}
.lfj-holo-wrap {
  width: 24px;
  height: 24px;
  flex: none;
}
.lfj-qr-wrap {
  width: 24px;
  height: 24px;
  flex: none;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  border-radius: 4px;
}
@media (min-width: 640px) {
  .lfj-holo-wrap, .lfj-qr-wrap { width: 30px; height: 30px; }
}
.lfj-holo-wrap img, .lfj-qr-wrap svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* Stage 4: Bleed Marks & Digital Watermark */
.lfj-bleed-frame {
  position: absolute;
  inset: 6px;
  border: 1px dashed rgba(248, 250, 252, 0.48);
  border-radius: 12px;
  z-index: 6;
  pointer-events: none;
}
.lfj-bleed-label {
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  background: #143ca8;
  padding: 0 7px;
  white-space: nowrap;
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 7px;
  color: rgba(248, 250, 252, 0.88);
  letter-spacing: 0.06em;
}
.lfj-watermark {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 7;
  pointer-events: none;
  background: rgba(15, 23, 42, 0.16);
}
.lfj-watermark span {
  transform: rotate(-16deg);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.34);
  border: 1.5px solid rgba(255, 255, 255, 0.28);
  padding: 4px 10px;
  border-radius: 6px;
}
@media (min-width: 640px) {
  .lfj-watermark span { font-size: 13px; padding: 5px 14px; }
}

/* Stage 5: Thermal Lamination Beam & Iridescent Holo Reflection */
.lfj-lamination-beam {
  position: absolute;
  top: -10%;
  bottom: -10%;
  width: 34%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(56, 189, 248, 0.22) 35%,
    rgba(255, 255, 255, 0.65) 50%,
    rgba(103, 232, 249, 0.22) 65%,
    transparent 100%
  );
  transform: skewX(-18deg);
  z-index: 8;
  pointer-events: none;
}
.lfj-holo-sheen {
  position: absolute;
  top: -15%;
  bottom: -15%;
  width: 48%;
  background: linear-gradient(
    110deg,
    transparent 0%,
    rgba(103, 232, 249, 0.25) 28%,
    rgba(196, 181, 253, 0.34) 46%,
    rgba(187, 247, 208, 0.3) 62%,
    rgba(255, 255, 255, 0.4) 72%,
    transparent 100%
  );
  mix-blend-mode: screen;
  z-index: 9;
  pointer-events: none;
}

/* Stage 6: Protective Institutional Packaging Sleeve */
.lfj-pkg-back {
  position: absolute;
  left: 3%;
  right: 3%;
  bottom: -16px;
  height: 78%;
  border-radius: 16px;
  background: linear-gradient(180deg, #0b1633 0%, #070e23 100%);
  border: 1px solid #1e3a8a;
  box-shadow: 0 18px 40px rgba(7, 13, 31, 0.35);
  z-index: 2;
  pointer-events: none;
}
.lfj-pkg-inner-flap {
  padding: 10px 16px;
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 8px;
  letter-spacing: 0.08em;
  color: rgba(148, 163, 184, 0.85);
}
.lfj-pkg-front {
  position: absolute;
  left: 2%;
  right: 2%;
  bottom: -16px;
  height: 55%;
  border-radius: 12px 12px 16px 16px;
  background: linear-gradient(165deg, #0f172a 0%, #0a1430 65%, #070d1f 100%);
  border: 1px solid rgba(56, 189, 248, 0.35);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.2),
    0 18px 34px -10px rgba(2, 6, 23, 0.55);
  z-index: 6;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 9px 12px;
}
@media (min-width: 640px) {
  .lfj-pkg-front { bottom: -20px; border-radius: 14px 14px 18px 18px; padding: 14px 20px; }
}
.lfj-pkg-notch {
  position: absolute;
  top: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 56px;
  height: 10px;
  border-radius: 0 0 999px 999px;
  background: #0b2b80;
  border: 1px solid rgba(56, 189, 248, 0.35);
  border-top: none;
}
@media (min-width: 640px) {
  .lfj-pkg-notch { width: 68px; height: 12px; }
}
.lfj-pkg-front-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.lfj-pkg-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.lfj-pkg-brand img {
  height: 12px;
  width: auto;
  object-fit: contain;
}
@media (min-width: 640px) {
  .lfj-pkg-front-content { gap: 5px; }
  .lfj-pkg-brand img { height: 17px; }
}
.lfj-pkg-qty {
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 7.5px;
  font-weight: 700;
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  padding: 2px 6px;
  border-radius: 999px;
}
.lfj-pkg-meta {
  display: flex;
  flex-direction: column;
}
.lfj-pkg-meta strong {
  font-size: 9.5px;
  color: #f8fafc;
}
.lfj-pkg-meta span {
  font-size: 8px;
  color: #94a3b8;
}
@media (min-width: 640px) {
  .lfj-pkg-meta strong { font-size: 12.5px; }
  .lfj-pkg-meta span { font-size: 10px; }
}

/* Right Narrative & 6-Stage Progress Rail */
.lfj-narrative-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
@media (min-width: 640px) {
  .lfj-narrative-col { gap: 11px; }
}
@media (min-width: 1024px) {
  .lfj-narrative-col { gap: 18px; }
}
.lfj-progress-bar {
  width: 100%;
  height: 3px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}
.lfj-progress-fill {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #0099cc 0%, #003399 100%);
  transform-origin: left center;
}

.lfj-narrative-body {
  animation: lfjFadeUp 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes lfjFadeUp {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

.lfj-stage-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #0099cc;
  margin-bottom: 4px;
}
@media (min-width: 640px) {
  .lfj-stage-eyebrow { font-size: 11px; margin-bottom: 6px; }
}
.lfj-stage-title {
  font-family: var(--font-sans);
  font-weight: 600;
  letter-spacing: -0.025em;
  font-size: clamp(20px, 2.8vw, 32px);
  color: #003399;
  line-height: 1.15;
  margin: 0 0 5px;
}
@media (min-width: 1024px) {
  .lfj-stage-title { margin-bottom: 8px; }
}
.lfj-stage-desc {
  font-family: var(--font-sans);
  font-size: clamp(13px, 1.35vw, 15.5px);
  line-height: 1.5;
  color: #475569;
  margin: 0 0 8px;
}
@media (min-width: 1024px) {
  .lfj-stage-desc { line-height: 1.55; margin-bottom: 10px; }
}
.lfj-stage-pill {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 6px;
  font-size: 10.5px;
  font-weight: 600;
  color: #003399;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 4px 10px;
  border-radius: 999px;
}
@media (min-width: 640px) {
  .lfj-stage-pill { font-size: 11.5px; gap: 7px; padding: 5px 12px; }
}

/* 6-Stage Progress Rail */
.lfj-rail {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
  margin-top: 0;
}
@media (min-width: 1024px) {
  .lfj-rail {
    grid-template-columns: 1fr;
    gap: 7px;
    margin-top: 6px;
  }
}
.lfj-rail-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 9px;
  border: 1px solid #E2E5EC;
  background: #FFFFFF;
  color: #6B7280;
  font-size: 10.5px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}
@media (min-width: 1024px) {
  .lfj-rail-item { gap: 8px; padding: 9px 13px; border-radius: 10px; font-size: 12.5px; }
}
.lfj-rail-item:hover {
  border-color: #93c5fd;
  color: #003399;
  background: #eff6ff;
}
.lfj-rail-item.done {
  border-color: #bae6fd;
  background: #f0f9ff;
  color: #0369a1;
}
.lfj-rail-item.active {
  border-color: #003399;
  background: #003399;
  color: #ffffff;
  box-shadow: 0 6px 18px -6px rgba(0, 51, 153, 0.35);
}
.lfj-rail-num {
  font-family: var(--font-sans);
  font-variant-numeric: tabular-nums;
  font-size: 10px;
  opacity: 0.75;
  flex: none;
}
.lfj-rail-ico {
  display: none;
  flex: none;
}
@media (min-width: 1024px) {
  .lfj-rail-ico { display: block; }
}
.lfj-rail-txt {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lfj-rail-full { display: none; }
.lfj-rail-short { display: inline; }
@media (min-width: 1024px) {
  .lfj-rail-full { display: inline; }
  .lfj-rail-short { display: none; }
}

/* Reduced Motion Fallback Layout */
.lfj-reduced-wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 20px 80px;
}
.lfj-reduced-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: center;
}
@media (min-width: 1024px) {
  .lfj-reduced-grid {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    gap: 48px;
  }
}
.lfj-static-col { min-height: 360px; }
`;
