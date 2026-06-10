'use client';

import React, { useState } from 'react';
import { ChevronLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function AddFamilyMemberPage() {
  const router = useRouter();
  const supabase = createClient();
  const [formData, setFormData] = useState({
    first_name: '', middle_name: '', last_name: '',
    relationship: 'other', date_of_birth: '',
    thithi: '', gothra: '', nakshatra: '', rashi: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const fullName = [formData.first_name, formData.middle_name, formData.last_name].filter(Boolean).join(' ');
      const { error } = await supabase.from('family_members').insert({ user_id: user.id, ...formData, full_name: fullName || formData.first_name });
      if (error) throw error;
      router.push('/profile/family');
    } catch (error: any) {
      alert('Error: ' + error.message);
    } finally { setLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile/family" className="p-2 rounded-xl bg-gray-50 text-gray-400"><ChevronLeft className="w-5 h-5" /></Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">Add Family Member</h2>
        <div className="w-10"></div>
      </header>
      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        <form onSubmit={handleSubmit} className="space-y-8">
          <section>
            <div className="flex items-center gap-2 mb-6 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-saffron"></div><h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Basic Information</h4></div>
            <div className="space-y-4">
              <Field label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} required placeholder="Enter first name" />
              <Field label="Middle Name" name="middle_name" value={formData.middle_name} onChange={handleChange} placeholder="Optional" />
              <Field label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Optional" />
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Relationship</label>
                <select name="relationship" value={formData.relationship} onChange={handleChange} className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm focus:border-brand-saffron outline-none text-sm font-bold text-gray-700 appearance-none">
                  <option value="spouse">Spouse</option><option value="child">Child</option><option value="parent">Parent</option><option value="sibling">Sibling</option><option value="other">Other</option>
                </select>
              </div>
            </div>
          </section>
          <section>
            <div className="flex items-center gap-2 mb-6 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-maroon"></div><h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Spiritual Details</h4></div>
            <div className="space-y-4">
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                <Field label="Gothra" name="gothra" value={formData.gothra} onChange={handleChange} placeholder="e.g. Bharadwaja" />
                <Field label="Thithi" name="thithi" value={formData.thithi} onChange={handleChange} placeholder="e.g. Ekadashi" />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4">
                <Field label="Nakshatra" name="nakshatra" value={formData.nakshatra} onChange={handleChange} placeholder="e.g. Rohini" />
                <Field label="Rashi" name="rashi" value={formData.rashi} onChange={handleChange} placeholder="e.g. Mesha" />
              </div>
            </div>
          </section>
          <section>
            <div className="flex items-center gap-2 mb-6 ml-2"><div className="w-1.5 h-1.5 rounded-full bg-brand-saffron"></div><h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Birthday</h4></div>
            <Field label="Date of Birth" name="date_of_birth" type="date" value={formData.date_of_birth} onChange={handleChange} />
          </section>
          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-3 p-5 bg-brand-maroon text-white rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/20 active:scale-[0.98] transition-all disabled:opacity-50">
            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <><Save className="w-5 h-5" />Save Family Member</>}
          </button>
        </form>
      </main>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required = false, placeholder = "" }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">{label}</label>
      <input type={type} name={name} value={value} onChange={onChange} required={required} placeholder={placeholder}
        className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm focus:border-brand-saffron outline-none text-sm font-bold text-gray-700 placeholder:text-gray-300 transition-all" />
    </div>
  );
}
