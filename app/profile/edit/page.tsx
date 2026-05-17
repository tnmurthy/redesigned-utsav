'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Save, Check } from 'lucide-react';
import Link from 'next/link';
import { useDevoteeProfile } from '@/app/hooks/useDevoteeProfile';

const GOTHRA_OPTIONS = ['Bharadwaja', 'Kashyapa', 'Vasishta', 'Vishwamitra', 'Gautama', 'Jamadagni', 'Atri', 'Agastya', 'Angirasa', 'Shandilya'];
const NAKSHATRA_OPTIONS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const RASHI_OPTIONS = ['Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)', 'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'];

export default function ProfileEditPage() {
  const { profile, loading, updateProfile } = useDevoteeProfile();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    gender: '',
    date_of_birth: '',
    preferred_language: 'en',
    city: '',
    state: '',
    country: 'India',
    gothra: '',
    nakshatra: '',
    rashi: '',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        gender: profile.gender || '',
        date_of_birth: profile.date_of_birth || '',
        preferred_language: profile.preferred_language || 'en',
        city: profile.city || '',
        state: profile.state || '',
        country: profile.country || 'India',
        gothra: profile.gothra || '',
        nakshatra: profile.nakshatra || '',
        rashi: profile.rashi || '',
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-[#FDFCFB] items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-brand-maroon/20 border-t-brand-maroon animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/profile" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">Edit Profile</h2>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Basic Info */}
          <section>
            <SectionHeader dot="primary" label="Basic Information" />
            <div className="space-y-4">
              <InputField label="Full Name" name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Your full name" />
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest ml-4">Gender</label>
                <div className="flex gap-3">
                  {[
                    { value: 'M', label: 'Male' },
                    { value: 'F', label: 'Female' },
                    { value: 'O', label: 'Other' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, gender: opt.value })}
                      className={`flex-1 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
                        form.gender === opt.value
                          ? 'bg-secondary text-on-secondary shadow-level-1'
                          : 'bg-surface-bright text-on-surface-variant/60 border border-outline/5 shadow-inner'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <InputField label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} />
            </div>
          </section>

          {/* Location */}
          <section>
            <SectionHeader dot="secondary" label="Location" />
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="City" name="city" value={form.city} onChange={handleChange} placeholder="e.g. Hyderabad" />
                <InputField label="State" name="state" value={form.state} onChange={handleChange} placeholder="e.g. Telangana" />
              </div>
            </div>
          </section>

          {/* Spiritual Details */}
          <section>
            <SectionHeader dot="primary" label="Spiritual Details" />
            <div className="space-y-4">
              <SelectField label="Gothra" name="gothra" value={form.gothra} onChange={handleChange} options={GOTHRA_OPTIONS} placeholder="Select your Gothra" />
              <SelectField label="Nakshatra" name="nakshatra" value={form.nakshatra} onChange={handleChange} options={NAKSHATRA_OPTIONS} placeholder="Select your Nakshatra" />
              <SelectField label="Rashi" name="rashi" value={form.rashi} onChange={handleChange} options={RASHI_OPTIONS} placeholder="Select your Rashi" />
            </div>
          </section>

          {/* Language */}
          <section>
            <SectionHeader dot="secondary" label="Language Preference" />
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'en', label: 'English' },
                { value: 'te', label: 'తెలుగు' },
                { value: 'hi', label: 'हिंदी' },
                { value: 'ta', label: 'தமிழ்' },
                { value: 'kn', label: 'ಕನ್ನಡ' },
              ].map(lang => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => setForm({ ...form, preferred_language: lang.value })}
                  className={`px-4 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                    form.preferred_language === lang.value
                      ? 'bg-primary text-on-primary shadow-level-1'
                      : 'bg-surface-bright text-on-surface-variant/60 border border-outline/5 shadow-inner'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </section>

          <button 
            type="submit" 
            disabled={saving}
            className={`w-full flex items-center justify-center gap-3 p-5 rounded-full font-bold text-sm uppercase tracking-[0.25em] shadow-level-2 active:scale-[0.98] transition-all disabled:opacity-50 ${
              saved 
                ? 'bg-success text-on-success shadow-success/20'
                : 'bg-secondary text-on-secondary shadow-secondary/20'
            }`}
          >
            {saving ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : saved ? (
              <>
                <Check className="w-5 h-5" />
                Saved!
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Profile
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

function SectionHeader({ dot, label }: { dot: 'primary' | 'secondary'; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-6 ml-2">
      <div className={`w-1.5 h-1.5 rounded-full ${dot === 'primary' ? 'bg-primary' : 'bg-secondary'}`}></div>
function SectionHeader({ dot, label }: { dot: 'saffron' | 'maroon' | 'primary' | 'secondary'; label: string }) {
  const colorMap = {
    saffron: 'bg-brand-saffron',
    maroon: 'bg-brand-maroon',
    primary: 'bg-primary',
    secondary: 'bg-secondary',
  };
  return (
    <div className="flex items-center gap-2 mb-6 ml-2">
      <div className={`w-1.5 h-1.5 rounded-full ${colorMap[dot]}`}></div>
      <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">{label}</h4>
    </div>
  );
}

function InputField({ label, name, value, onChange, type = "text", required = false, placeholder = "" }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">{label}</label>
      <input 
        type={type} name={name} value={value} onChange={onChange} required={required} placeholder={placeholder}
        className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm focus:border-brand-saffron outline-none text-sm font-bold text-gray-700 placeholder:text-gray-300 transition-all"
      />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options, placeholder }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">{label}</label>
      <select 
        name={name} value={value} onChange={onChange}
        className="w-full p-5 bg-white rounded-3xl border border-gray-100 shadow-sm focus:border-brand-saffron outline-none text-sm font-bold text-gray-700 appearance-none transition-all"
      >
        <option value="">{placeholder}</option>
        {options.map((opt: string) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}
