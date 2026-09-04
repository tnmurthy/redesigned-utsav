'use client';

import React, { useState, useRef } from 'react';
import { 
  ChevronLeft, 
  Camera, 
  Sparkles, 
  CheckCircle2, 
  X,
  RefreshCw,
  Zap,
  ArrowRight,
  Info
} from 'lucide-react';
import Link from 'next/link';

export default function OCRIngestionPage() {
  const [step, setStep] = useState(1); // 1: Capture, 2: Scanning, 3: Verify
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCapturedImage(reader.result as string);
        setStep(2);
        // Simulate scanning delay
        setTimeout(() => setStep(3), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black overflow-hidden font-sans">
      
      {/* Header Overlay */}
      <header className="absolute top-0 left-0 right-0 px-5 h-20 flex items-center justify-between z-50">
        <Link href="/admin" className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
          <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.3em]">AI Ingestion</p>
          <h1 className="text-sm font-serif font-bold text-white">Board Scanner</h1>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
          <Zap className="w-5 h-5" />
        </div>
      </header>

      <main className="flex-1 relative flex flex-col">
        
        {/* Step 1: Viewfinder */}
        {step === 1 && (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="relative w-full aspect-[3/4] max-h-[500px]">
               {/* Viewfinder Corners */}
               <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-3xl"></div>
               <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-3xl"></div>
               <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-3xl"></div>
               <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-3xl"></div>
               
               <div className="absolute inset-4 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                     <Camera className="w-8 h-8 text-white/40" />
                  </div>
                  <p className="text-white font-serif font-bold text-lg px-8 leading-tight">Align Temple Schedule Board within the frame</p>
               </div>
            </div>

            <div className="mt-12 flex flex-col items-center gap-6">
               <input 
                 type="file" 
                 accept="image/*" 
                 capture="environment" 
                 className="hidden" 
                 ref={fileInputRef}
                 onChange={handleCapture}
               />
               <button 
                 onClick={() => fileInputRef.current?.click()}
                 className="w-20 h-20 rounded-full border-4 border-white/20 p-1 active:scale-90 transition-transform"
               >
                 <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-level-3">
                   <div className="w-16 h-16 rounded-full border-2 border-black/5"></div>
                 </div>
               </button>
               <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">Tap to Capture Schedule</p>
            </div>
          </div>
        )}

        {/* Step 2: Scanning Effect */}
        {step === 2 && (
          <div className="flex-1 relative">
            <img src={capturedImage!} className="w-full h-full object-cover opacity-60 grayscale" alt="" />
            <div className="absolute inset-0 bg-primary/10"></div>
            
            {/* Scanning Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_20px_rgba(255,107,0,0.8)] animate-scan"></div>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-20">
               <div className="w-20 h-20 rounded-3xl bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin" />
               </div>
               <div className="text-center">
                 <h2 className="text-white font-serif font-bold text-2xl tracking-wide">Sacred OCR Scanning...</h2>
                 <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Extracting Rituals & Timings</p>
               </div>
            </div>
          </div>
        )}

        {/* Step 3: Verification */}
        {step === 3 && (
          <div className="flex-1 bg-surface-bright flex flex-col">
             <div className="relative h-48 flex-shrink-0">
                <img src={capturedImage!} className="w-full h-full object-cover" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-bright to-transparent"></div>
                <button 
                  onClick={() => setStep(1)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                >
                  <X className="w-5 h-5" />
                </button>
             </div>

             <div className="flex-1 px-6 pt-2 overflow-y-auto pb-32">
                <div className="flex items-center gap-2 mb-6">
                   <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                      <CheckCircle2 className="w-4 h-4" />
                   </div>
                   <h2 className="text-xl font-serif font-bold text-secondary">Verified 4 Rituals</h2>
                </div>

                <div className="space-y-4">
                   {[
                     { name: 'Suprabhatam', time: '05:30 AM', confidence: '98%' },
                     { name: 'Nijaroopa Darshanam', time: '06:30 AM', confidence: '94%' },
                     { name: 'Sahasra Deepalankara', time: '05:30 PM', confidence: '91%' },
                     { name: 'Ekanta Seva', time: '08:30 PM', confidence: '99%' },
                   ].map((item, i) => (
                     <div key={i} className="p-5 bg-white rounded-[2.2rem] border border-outline/5 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/5">
                              <Sparkles className="w-5 h-5" />
                           </div>
                           <div>
                              <h4 className="font-serif font-bold text-secondary">{item.name}</h4>
                              <p className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest">{item.time}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <span className="text-[9px] font-black text-green-500 bg-green-500/10 px-2 py-1 rounded-md uppercase tracking-tighter">{item.confidence} Match</span>
                        </div>
                     </div>
                   ))}
                </div>

                <div className="mt-8 p-4 bg-primary/5 rounded-2xl border border-primary/10 flex gap-3">
                   <Info className="w-5 h-5 text-primary flex-shrink-0" />
                   <p className="text-[11px] font-medium text-secondary leading-relaxed">
                     We&apos;ve automatically mapped these to your existing catalog. Review and publish to make them live.
                   </p>
                </div>
             </div>

             {/* Bottom Action Bar */}
             <div className="absolute bottom-0 w-full p-8 bg-surface/90 backdrop-blur-xl border-t border-outline/5 z-30">
                <button className="w-full py-4 rounded-full bg-secondary text-on-secondary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-3 active:scale-[0.98] transition-all flex items-center justify-center gap-3">
                   Sync to Platform <ArrowRight className="w-4 h-4" />
                </button>
             </div>
          </div>
        )}

      </main>

      <style jsx global>{`
        @keyframes scan {
          0% { top: 0; opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 3s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
