'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronRight, Check } from 'lucide-react';

// ─────────────────────────────────────────────────────────
// Tour steps
// ─────────────────────────────────────────────────────────
const STEPS = [
  {
    targetId: null, // centre-screen welcome
    title: 'Welcome to TempleUtsav 🙏',
    description:
      'Your premium digital sanctuary for temples, sevas, and sacred moments. Let us show you around.',
  },
  {
    targetId: 'tour-active-sevas',
    title: 'Active Sevas & Passes',
    description:
      'Your upcoming booked rituals live here. Tap to view your digital pass or QR code.',
  },
  {
    targetId: 'tour-calendar',
    title: 'Divine Calendar',
    description:
      'Auspicious days, upcoming festivals, and special temple events — all at a glance.',
  },
  {
    targetId: 'tour-intent',
    title: 'Rituals by Intent',
    description:
      'Looking for something specific? Filter offerings by your spiritual purpose.',
  },
  {
    targetId: 'tour-fab',
    title: 'Explore the Map',
    description:
      'Tap this anytime to open the discovery map and find sacred destinations near you.',
  },
];

type SpotRect = { top: number; left: number; width: number; height: number };

// ─────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────
export default function GuidedTour() {
  const [step, setStep]           = useState(-1);
  const [visible, setVisible]     = useState(false);
  const [spot, setSpot]           = useState<SpotRect | null>(null);

  // On mount — show tour if first visit
  useEffect(() => {
    if (!localStorage.getItem('hasSeenUtsavTour')) {
      const t = setTimeout(() => { setStep(0); setVisible(true); }, 1500);
      return () => clearTimeout(t);
    }
  }, []);

  // Whenever step changes, measure the target element
  const measureTarget = useCallback(() => {
    if (!visible) return;
    const current = STEPS[step];
    if (!current?.targetId) { setSpot(null); return; }

    const el = document.getElementById(current.targetId);
    if (!el) { setSpot(null); return; }

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Wait for scroll to finish before measuring
    const t = setTimeout(() => {
      const r = el.getBoundingClientRect();
      setSpot({ top: r.top, left: r.left, width: r.width, height: r.height });
    }, 450);
    return () => clearTimeout(t);
  }, [step, visible]);

  useEffect(() => {
    const cleanup = measureTarget();
    return cleanup;
  }, [measureTarget]);

  // Re-measure on resize
  useEffect(() => {
    if (!visible) return;
    const onResize = () => measureTarget();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [visible, measureTarget]);

  if (!visible || step === -1) return null;

  const current = STEPS[step];

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else handleClose();
  };

  const handleClose = () => {
    setVisible(false);
    setSpot(null);
    localStorage.setItem('hasSeenUtsavTour', 'true');
  };

  // ── Tooltip position ──────────────────────────────────
  // We want the tooltip to appear below the spotlight when there's room,
  // otherwise above. Always clamped within viewport.
  const getTooltipStyle = (): React.CSSProperties => {
    const PAD = 16;
    const TIP_W = 296;
    const TIP_H = 190; // conservative estimate
    const VW = window.innerWidth;
    const VH = window.innerHeight;

    if (!spot) {
      // Welcome step — dead centre
      return {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: TIP_W,
      };
    }

    const spotCx = spot.left + spot.width / 2;
    const spaceBelow = VH - (spot.top + spot.height);
    const spaceAbove = spot.top;

    let top: number;
    let left: number;

    if (spaceBelow >= TIP_H + PAD * 2) {
      // Below the target
      top  = spot.top + spot.height + PAD;
    } else if (spaceAbove >= TIP_H + PAD * 2) {
      // Above the target
      top  = spot.top - TIP_H - PAD;
    } else {
      // Not enough space either side — go below anyway
      top  = spot.top + spot.height + PAD;
    }

    // Horizontally centre on the spotlight, clamped to screen
    left = Math.min(
      Math.max(spotCx - TIP_W / 2, PAD),
      VW - TIP_W - PAD
    );

    return { position: 'fixed', top, left, width: TIP_W };
  };

  // ── Spotlight backdrop using a radial-gradient hole ───
  const backdropStyle = (): React.CSSProperties => {
    if (!spot) {
      return { background: 'rgba(0,0,0,0.72)' };
    }
    const cx  = spot.left + spot.width  / 2;
    const cy  = spot.top  + spot.height / 2;
    const rx  = spot.width  / 2 + 18; // horizontal radius + padding
    const ry  = spot.height / 2 + 14; // vertical   radius + padding
    return {
      background: `
        radial-gradient(
          ellipse ${rx}px ${ry}px at ${cx}px ${cy}px,
          transparent  0%,
          transparent  80%,
          rgba(0,0,0,0.72) 100%
        )
      `,
    };
  };

  return (
    <div className="fixed inset-0 z-[300] pointer-events-none">

      {/* ── Backdrop ──────────────────────────────────── */}
      <div
        className="absolute inset-0 pointer-events-auto transition-all duration-500"
        style={backdropStyle()}
        onClick={handleClose}
      />

      {/* ── Spotlight ring around target ──────────────── */}
      {spot && (
        <div
          className="absolute pointer-events-none transition-all duration-500 rounded-[1.5rem]"
          style={{
            top:    spot.top    - 10,
            left:   spot.left   - 10,
            width:  spot.width  + 20,
            height: spot.height + 20,
            border: '2px solid rgba(151, 68, 0, 0.85)',
            boxShadow: [
              '0 0 0 1px rgba(151,68,0,0.25)',
              '0 0 16px rgba(151,68,0,0.55)',
              '0 0 40px rgba(151,68,0,0.25)',
              'inset 0 0 16px rgba(151,68,0,0.08)',
            ].join(', '),
            animation: 'glow-breathe 2.5s ease-in-out infinite',
          }}
        />
      )}

      {/* ── Arrow indicator ───────────────────────────── */}
      {spot && (() => {
        const cx   = spot.left + spot.width  / 2;
        const cy   = spot.top  + spot.height / 2;
        const VH   = window.innerHeight;
        const below = VH - (spot.top + spot.height) >= 220;
        return (
          <div
            className="absolute pointer-events-none text-[#ffb77d] text-2xl transition-all duration-500"
            style={{
              top:  below ? spot.top + spot.height + 2 : spot.top - 36,
              left: cx - 12,
              transform: below ? 'none' : 'rotate(180deg)',
            }}
          >
            ↓
          </div>
        );
      })()}

      {/* ── Tooltip card ──────────────────────────────── */}
      <div
        className="pointer-events-auto transition-all duration-500 animate-fade-slide-up"
        style={getTooltipStyle()}
      >
        <div className="glow-card rounded-[1.8rem] p-5">
          {/* Close */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-white/10 text-white/50 hover:bg-white/20 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Step label */}
          <span className="text-[9px] font-black uppercase tracking-[0.22em] text-[#ffb77d]/70 mb-2 block">
            Step {step + 1} of {STEPS.length}
          </span>

          {/* Title + description */}
          <h3 className="text-base font-serif font-bold text-white mb-2 pr-6 leading-snug">
            {current.title}
          </h3>
          <p className="text-[11px] font-medium text-white/55 leading-relaxed mb-5">
            {current.description}
          </p>

          {/* Footer — dots + CTA */}
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width:      i === step ? 16 : 6,
                    background: i === step ? '#ffb77d' : 'rgba(255,255,255,0.2)',
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="bg-primary text-on-primary px-4 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              {step === STEPS.length - 1 ? (
                <><Check className="w-3 h-3" /> Finish</>
              ) : (
                <>Next <ChevronRight className="w-3 h-3" /></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
