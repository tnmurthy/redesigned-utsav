'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, MapPin, Phone, Globe, ChevronRight, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';

export default function RegisterTemplePage() {
  const { user, refetch } = useTempleAdmin();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '', city: '', state: '', address: '',
    phone: '', website: '', primary_deity: '',
    is_verified: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      // 1. Create the Temple
      const { data: temple, error: tErr } = await supabase.from('temples').insert({
        ...form,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).select().single();

      if (tErr) throw tErr;

      // 2. Assign the user as OWNER
      const { error: aErr } = await supabase.from('temple_admins').insert({
        user_id: user.id,
        temple_id: temple.id,
        role: 'OWNER',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (aErr) throw aErr;

      setStep(3);
      setTimeout(async () => {
        await refetch();
        router.push('/admin');
      }, 2000);
    } catch (err: any) {
      alert('Registration failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-white rounded-[40px] shadow-2xl shadow-brand-maroon/5 p-8 lg:p-12">
        
        {step === 1 && (
          <div className="text-center">
            <div className="w-20 h-20 bg-brand-maroon/5 rounded-full flex items-center justify-center mx-auto mb-8">
              <Building2 className="w-10 h-10 text-brand-maroon" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 font-outfit mb-4">Register Your Temple</h1>
            <p className="text-sm text-gray-400 font-bold mb-10 leading-relaxed px-4">
              Join the Sacred Marketplace. Manage your sevas, events, and bookings with a premium digital dashboard.
            </p>
            <button onClick={() => setStep(2)} 
              className="w-full py-5 bg-brand-maroon text-white rounded-3xl font-black text-xs uppercase tracking-[0.25em] shadow-xl shadow-brand-maroon/20 active:scale-95 transition-all flex items-center justify-center gap-2">
              Start Registration <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="mb-6">
              <h2 className="text-xl font-black text-gray-900 font-outfit">Temple Profile</h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Basic information for your digital presence</p>
            </div>

            <div className="space-y-4">
              <InputField icon={<Building2 />} placeholder="Temple Name" value={form.name} onChange={v => setForm({...form, name: v})} required />
              <div className="grid grid-cols-2 gap-4">
                <InputField icon={<MapPin />} placeholder="City" value={form.city} onChange={v => setForm({...form, city: v})} required />
                <InputField icon={<MapPin />} placeholder="State" value={form.state} onChange={v => setForm({...form, state: v})} required />
              </div>
              <InputField icon={<MapPin />} placeholder="Full Address" value={form.address} onChange={v => setForm({...form, address: v})} required />
              <InputField icon={<span className="text-xs">🙏</span>} placeholder="Primary Deity" value={form.primary_deity} onChange={v => setForm({...form, primary_deity: v})} required />
              <div className="grid grid-cols-2 gap-4">
                <InputField icon={<Phone />} placeholder="Phone Number" value={form.phone} onChange={v => setForm({...form, phone: v})} />
                <InputField icon={<Globe />} placeholder="Website (Optional)" value={form.website} onChange={v => setForm({...form, website: v})} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-5 bg-brand-maroon text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 mt-8">
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : 'Register Temple'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 font-outfit mb-4">Successful!</h1>
            <p className="text-sm text-gray-400 font-bold mb-2">Your temple has been registered.</p>
            <p className="text-[10px] text-brand-saffron font-black uppercase tracking-widest animate-pulse">Redirecting to dashboard...</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InputField({ icon, placeholder, value, onChange, required }: { icon: any, placeholder: string, value: string, onChange: (v: string) => void, required?: boolean }) {
  return (
    <div className="relative">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5 flex items-center justify-center">
        {icon}
      </div>
      <input 
        placeholder={placeholder} 
        value={value} 
        onChange={e => onChange(e.target.value)}
        required={required}
        className="w-full pl-14 pr-6 py-4 bg-gray-50 rounded-2xl text-xs font-bold text-gray-700 placeholder:text-gray-300 outline-none focus:ring-2 focus:ring-brand-maroon/10 transition-all"
      />
    </div>
  );
}
