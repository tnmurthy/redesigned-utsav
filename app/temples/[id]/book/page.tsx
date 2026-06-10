'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ArrowRight,
  CheckCircle2,
  Clock,
  Ticket
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function SevaApplicationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [applicationId, setApplicationId] = useState('');
  const [temple, setTemple] = useState<any>(null);
  const [sevas, setSevas] = useState<any[]>([]);
  const [selectedSeva, setSelectedSeva] = useState<any>(null);
  const [formData, setFormData] = useState({
    devoteeName: '',
    gothram: '',
    nakshatram: '',
    preferredDate: '',
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: templeData } = await supabase
        .from('temples')
        .select('*')
        .eq('id', id)
        .single();
      setTemple(templeData);

      const { data: sevasData } = await supabase
        .from('sevas')
        .select('*')
        .eq('temple_id', id);
      setSevas(sevasData || []);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleBooking = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        router.push('/login');
        return;
    }

    // In a real app, we'd create an event_slot first or select an existing one
    // For now, we'll simulate the successful booking
    setTimeout(() => {
      setApplicationId(`UTS-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      setStep(4);
      setLoading(false);
    }, 1500);
  };

  if (loading && step !== 4) return (
    <div className="h-full flex items-center justify-center bg-surface">
      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans">
      
      {/* Header */}
      <header className="px-5 h-20 flex items-center justify-between sticky top-0 z-50 bg-surface/90 backdrop-blur-md">
        <Link href={`/temples/${id}`} className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
          <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-[0.3em]">Step {step} of 3</p>
          <h1 className="text-sm font-serif font-bold text-secondary">Seva Application</h1>
        </div>
        <div className="w-10 h-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-4">
        
        {/* Step 1: Select Seva */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-1">
              <h2 className="text-2xl font-serif font-bold text-on-surface leading-tight">Choose your Ritual</h2>
              <p className="text-xs text-on-surface-variant font-medium">Select the seva you wish to perform at {temple?.name}</p>
            </div>
            
            <div className="space-y-4">
              {sevas.map((seva) => (
                <button 
                  key={seva.id}
                  onClick={() => { setSelectedSeva(seva); setStep(2); }}
                  className={`w-full p-5 rounded-[2rem] border text-left transition-all ${selectedSeva?.id === seva.id ? 'bg-primary/5 border-primary shadow-level-1' : 'bg-white border-outline/5 hover:border-primary/20'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-serif font-bold text-secondary text-lg">{seva.name}</h4>
                      <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Daily • 6:00 AM
                      </p>
                    </div>
                    <span className="text-primary font-bold text-lg">₹{Math.round(seva.default_price)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Devotee Details */}
        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-1">
              <h2 className="text-2xl font-serif font-bold text-on-surface leading-tight">Devotee Information</h2>
              <p className="text-xs text-on-surface-variant font-medium">Select family members or enter details for Sankalpam</p>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest ml-1">Select from Family Profile</label>
              <div className="grid grid-cols-1 gap-2">
                 <label className="flex items-center gap-3 p-4 border rounded-2xl bg-white border-outline/5 hover:border-primary/20 cursor-pointer">
                    <input type="checkbox" className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" onChange={(e) => {
                       if (e.target.checked) setFormData({...formData, devoteeName: 'Aditi Sharma', gothram: 'Kashyapa', nakshatram: 'Rohini'});
                       else setFormData({...formData, devoteeName: '', gothram: '', nakshatram: ''});
                    }} />
                    <div>
                       <p className="font-bold text-sm text-gray-900">Aditi Sharma (Spouse)</p>
                       <p className="text-[10px] text-gray-500">Kashyapa • Rohini</p>
                    </div>
                 </label>
                 <label className="flex items-center gap-3 p-4 border rounded-2xl bg-white border-outline/5 hover:border-primary/20 cursor-pointer">
                    <input type="checkbox" className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary" onChange={(e) => {
                       if (e.target.checked) setFormData({...formData, devoteeName: 'Rohan Sharma', gothram: 'Kashyapa', nakshatram: 'Pushya'});
                    }} />
                    <div>
                       <p className="font-bold text-sm text-gray-900">Rohan Sharma (Son)</p>
                       <p className="text-[10px] text-gray-500">Kashyapa • Pushya</p>
                    </div>
                 </label>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="h-px bg-outline/10 flex-1"></div>
              <span className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest">OR ENTER MANUALLY</span>
              <div className="h-px bg-outline/10 flex-1"></div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest ml-1">Full Name</label>
                <input 
                  type="text" 
                  value={formData.devoteeName}
                  onChange={(e) => setFormData({...formData, devoteeName: e.target.value})}
                  placeholder="Name of the person performing ritual"
                  className="w-full p-4 bg-surface-dim/30 border-none rounded-2xl font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest ml-1">Gothram</label>
                  <input 
                    type="text" 
                    value={formData.gothram}
                    onChange={(e) => setFormData({...formData, gothram: e.target.value})}
                    placeholder="e.g. Bharadwaja"
                    className="w-full p-4 bg-surface-dim/30 border-none rounded-2xl font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest ml-1">Nakshatram</label>
                  <input 
                    type="text" 
                    value={formData.nakshatram}
                    onChange={(e) => setFormData({...formData, nakshatram: e.target.value})}
                    placeholder="e.g. Rohini"
                    className="w-full p-4 bg-surface-dim/30 border-none rounded-2xl font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep(3)}
              disabled={!formData.devoteeName}
              className="w-full py-4 rounded-full bg-primary text-on-primary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-2 active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale"
            >
              Next Step <ArrowRight className="w-4 h-4 inline-block ml-2" />
            </button>
          </div>
        )}

        {/* Step 3: Date & Confirm */}
        {step === 3 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-1">
              <h2 className="text-2xl font-serif font-bold text-on-surface leading-tight">Preferred Date</h2>
              <p className="text-xs text-on-surface-variant font-medium">Select when you&apos;d like to perform the ritual</p>
            </div>

            <div className="flex flex-col sm:grid sm:grid-cols-3 gap-3">
              {[0, 1, 2, 3, 4, 5].map((offset) => {
                const d = new Date();
                d.setDate(d.getDate() + offset);
                const isSelected = formData.preferredDate === d.toISOString().split('T')[0];
                return (
                  <button 
                    key={offset}
                    onClick={() => setFormData({...formData, preferredDate: d.toISOString().split('T')[0]})}
                    className={`p-4 rounded-2xl border flex flex-col items-center gap-1 transition-all ${isSelected ? 'bg-secondary text-white border-secondary shadow-level-1' : 'bg-white border-outline/5'}`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-tighter opacity-60">
                      {d.toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="text-lg font-serif font-bold">{d.getDate()}</span>
                    <span className="text-[9px] font-black uppercase tracking-tighter opacity-60">
                      {d.toLocaleString('default', { weekday: 'short' })}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-6 bg-surface-dim/30 rounded-[2rem] border border-outline/5 space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-outline/5">
                 <span className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest">Ritual</span>
                 <span className="font-serif font-bold text-secondary">{selectedSeva?.name}</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black text-on-surface-variant/40 uppercase tracking-widest">Total Amount</span>
                 <span className="text-xl font-serif font-bold text-primary">₹{Math.round(selectedSeva?.default_price)}</span>
              </div>
            </div>

            <button 
              onClick={handleBooking}
              disabled={!formData.preferredDate || loading}
              className="w-full py-4 rounded-full bg-secondary text-on-secondary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-3 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Confirm & Book'}
            </button>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary relative">
               <CheckCircle2 className="w-12 h-12" />
               <div className="absolute inset-0 bg-primary/20 rounded-[2rem] animate-ping opacity-20"></div>
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-on-surface">Application Received</h2>
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed max-w-[240px] mx-auto">
                Your request for {selectedSeva?.name} has been sent to {temple?.name}.
              </p>
            </div>
            
            <div className="w-full p-6 bg-white rounded-[2.5rem] border border-outline/5 shadow-level-2 space-y-4 text-left">
               <div className="flex gap-4 items-center">
                  <div className="w-12 h-12 rounded-xl bg-secondary/5 flex items-center justify-center text-secondary">
                     <Ticket className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-[0.2em]">Application ID</p>
                    <p className="font-bold text-secondary tracking-widest">{applicationId}</p>
                  </div>
               </div>
            </div>

            <Link href="/bookings" className="w-full py-4 rounded-full bg-primary text-on-primary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-1 active:scale-[0.98] transition-all">
              View My Sevas
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
