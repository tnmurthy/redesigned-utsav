'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronRight, Check } from 'lucide-react';

const steps = [
  {
    targetId: 'tour-welcome',
    title: 'Welcome to TempleUtsav 🙏',
    description: 'Your premium digital sanctuary. Let us quickly show you around so you can find your peace.',
    position: 'center'
  },
  {
    targetId: 'tour-active-sevas',
    title: 'Active Sevas & Passes',
    description: 'View your upcoming booked rituals and access your digital pass or QR code right here.',
    position: 'bottom'
  },
  {
    targetId: 'tour-calendar',
    title: 'Divine Calendar',
    description: 'Keep track of auspicious days, upcoming festivals, and special temple events.',
    position: 'bottom'
  },
  {
    targetId: 'tour-intent',
    title: 'Rituals by Intent',
    description: 'Looking for something specific? Browse rituals and offerings by your spiritual intent.',
    position: 'top'
  },
  {
    targetId: 'tour-fab',
    title: 'Explore the Map',
    description: 'Use this button anytime to open the discovery map and find sacred destinations near you.',
    position: 'top-left'
  }
];

export default function GuidedTour() {
  const [currentStep, setCurrentStep] = useState(-1);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // For testing/MVP, you might want to comment out the localStorage check
    // to see the tour every time, but for production we check it:
    const hasSeenTour = localStorage.getItem('hasSeenUtsavTour');
    if (!hasSeenTour) {
      setTimeout(() => {
        setCurrentStep(0);
        setIsVisible(true);
      }, 1500);
    }
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Remove highlight from all previous steps
    steps.forEach(s => {
      if (s.targetId && s.targetId !== 'tour-welcome') {
        const el = document.getElementById(s.targetId);
        if (el) {
          el.classList.remove('ring-4', 'ring-primary', 'ring-offset-4', 'ring-offset-surface', 'z-[101]', 'relative', 'bg-surface');
        }
      }
    });

    const step = steps[currentStep];
    if (step && step.targetId && step.targetId !== 'tour-welcome') {
      const el = document.getElementById(step.targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Add highlight classes so it pops above the backdrop
        el.classList.add('ring-4', 'ring-primary', 'ring-offset-4', 'ring-offset-surface', 'z-[101]', 'relative', 'bg-surface', 'rounded-3xl');
      }
    }
  }, [currentStep, isVisible]);

  if (!isVisible || currentStep === -1) return null;

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    // Clean up highlights
    steps.forEach(s => {
      if (s.targetId && s.targetId !== 'tour-welcome') {
        const el = document.getElementById(s.targetId);
        if (el) {
          el.classList.remove('ring-4', 'ring-primary', 'ring-offset-4', 'ring-offset-surface', 'z-[101]', 'relative', 'bg-surface', 'rounded-3xl');
        }
      }
    });
    setIsVisible(false);
    localStorage.setItem('hasSeenUtsavTour', 'true');
  };

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto transition-opacity duration-500" onClick={handleClose}></div>
      
      {/* Tour Modal */}
      <div className="relative z-[102] bg-surface w-[85%] max-w-sm rounded-[2rem] p-6 shadow-level-3 pointer-events-auto transform transition-all animate-in fade-in zoom-in duration-300">
        <button onClick={handleClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-surface-dim/50 text-on-surface-variant hover:bg-surface-dim transition-colors">
          <X className="w-4 h-4" />
        </button>
        
        <div className="mb-6 mt-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-2 block">
            Step {currentStep + 1} of {steps.length}
          </span>
          <h3 className="text-xl font-serif font-bold text-on-surface mb-2">{step.title}</h3>
          <p className="text-sm font-medium text-on-surface-variant/80 leading-relaxed">{step.description}</p>
        </div>
        
        <div className="flex items-center justify-between mt-8">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? 'w-4 bg-primary' : 'w-1.5 bg-primary/20'}`} />
            ))}
          </div>
          
          <button 
            onClick={handleNext}
            className="bg-primary text-on-primary px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1 active:scale-95 transition-transform"
          >
            {currentStep === steps.length - 1 ? (
              <>Finish <Check className="w-3.5 h-3.5" /></>
            ) : (
              <>Next <ChevronRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
