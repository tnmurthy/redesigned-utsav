'use client';

import React, { useState } from 'react';
import { 
  ChevronLeft, 
  User, 
  MapPin, 
  Map as MapIcon,
  Sparkles,
  ArrowRight,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function DevoteeRegistrationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    city: '',
    state: '',
    interests: [] as string[],
  });
  const supabase = createClient();

  const spiritualInterests = [
    { id: 'darshan', icon: '🙏', label: 'Daily Darshan', sub: 'Virtual temple sightings' },
    { id: 'seva', icon: '🌺', label: 'Seva', sub: 'Voluntary service acts' },
    { id: 'festivals', icon: '🪔', label: 'Festivals', sub: 'Ritual celebrations' },
    { id: 'discourse', icon: '📜', label: 'Discourse', sub: 'Sacred teachings' },
  ];

  const toggleInterest = (id: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(id) 
        ? prev.interests.filter(i => i !== id)
        : [...prev.interests, id]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          full_name: formData.fullName,
          city: formData.city,
          state: formData.state,
          interests: formData.interests,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      router.push('/');
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden font-sans pb-12">
      
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 flex items-center px-5 h-20 bg-surface/90 backdrop-blur-md border-b border-outline/5 shadow-sm">
        <div className="flex items-center justify-between w-full">
          <Link href="/onboarding/join" className="p-2 text-primary hover:bg-primary/5 rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <h1 className="font-serif text-lg font-bold text-secondary italic">Digital Sanctuary</h1>
          <button className="p-2 text-primary hover:bg-primary/5 rounded-full transition-colors">
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="mt-24 px-6 max-w-lg mx-auto w-full space-y-10 overflow-y-auto pb-24">
        
        {/* Hero Section */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-surface-dim/30 rounded-full text-4xl shadow-inner border border-outline/5 relative">
            🪷
            <div className="absolute inset-0 bg-primary/5 rounded-full animate-pulse"></div>
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl font-serif font-bold text-secondary">Join the Sangha</h2>
            <p className="text-xs text-on-surface-variant font-medium max-w-[240px] mx-auto leading-relaxed">
              Welcome to your digital sanctuary. Create your profile to begin your spiritual journey.
            </p>
          </div>
        </section>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] p-8 shadow-level-2 border border-outline/5 relative overflow-hidden space-y-8">
          
          {/* Saffron Gradient Accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16"></div>

          <div className="space-y-6 relative z-10">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <User className="w-3.5 h-3.5" /> Full Name
              </label>
              <input 
                type="text" 
                required
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                placeholder="E.g. Arjun Sharma"
                className="w-full h-14 bg-surface-dim/30 border-none rounded-2xl px-5 font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Location */}
            <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5" /> City
                </label>
                <input 
                  type="text" 
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  placeholder="City"
                  className="w-full h-14 bg-surface-dim/30 border-none rounded-2xl px-5 font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                  <MapIcon className="w-3.5 h-3.5" /> State
                </label>
                <input 
                  type="text" 
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  placeholder="State"
                  className="w-full h-14 bg-surface-dim/30 border-none rounded-2xl px-5 font-medium outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            {/* Interests */}
            <div className="space-y-4 pt-2">
              <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> Spiritual Interests
              </label>
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3">
                {spiritualInterests.map((interest) => (
                  <button 
                    key={interest.id}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    className={`p-4 rounded-2xl border text-left transition-all active:scale-[0.98] ${formData.interests.includes(interest.id) ? 'bg-primary/5 border-primary shadow-sm' : 'bg-surface-dim/30 border-outline/5'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-xl">{interest.icon}</span>
                       {formData.interests.includes(interest.id) && <CheckCircle2 className="w-4 h-4 text-primary" />}
                    </div>
                    <h4 className="font-serif font-bold text-secondary text-sm">{interest.label}</h4>
                    <p className="text-[9px] font-bold text-on-surface-variant/40 uppercase tracking-tighter leading-tight mt-0.5">{interest.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 rounded-full bg-secondary text-on-secondary font-black text-[11px] uppercase tracking-[0.3em] shadow-level-3 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 relative z-10"
          >
            {loading ? 'Initiating...' : 'Begin My Journey'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Asymmetric Footer Grid */}
        <section className="flex flex-col sm:grid sm:grid-cols-2 gap-4 pb-12">
          <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-level-1 group">
             <img src="https://images.unsplash.com/photo-1590731130394-77c8e9c39ac1?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
             <p className="absolute bottom-4 left-4 text-white text-[10px] font-black uppercase tracking-widest">Inner Peace</p>
          </div>
          <div className="space-y-4">
             <div className="relative aspect-square rounded-3xl overflow-hidden shadow-level-1 group">
                <img src="https://images.unsplash.com/photo-1601058497548-f247dfe3398c?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <p className="absolute bottom-4 left-4 text-white text-[10px] font-black uppercase tracking-widest">Community</p>
             </div>
             <div className="p-5 bg-secondary/5 rounded-3xl border border-secondary/10 flex flex-col items-center justify-center text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-secondary" />
                <p className="text-[9px] font-black text-secondary uppercase tracking-[0.2em] leading-tight">Secure & Private Sanctuary</p>
             </div>
          </div>
        </section>
      </main>
    </div>
  );
}
