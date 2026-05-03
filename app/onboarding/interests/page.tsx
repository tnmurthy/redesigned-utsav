'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Check,
  Zap,
  Calendar,
  Heart,
  Users,
  BookOpen,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const INTEREST_CATEGORIES = [
  { id: 'daily_seva', label: 'Daily Seva', icon: <Zap /> },
  { id: 'festivals', label: 'Festivals & Utsavs', icon: <Sparkles /> },
  { id: 'annadanam', label: 'Annadanam', icon: <Heart /> },
  { id: 'rituals', label: 'Eclipse Rituals', icon: <Calendar /> },
  { id: 'pravachana', label: 'Pravachana', icon: <BookOpen /> },
  { id: 'youth', label: 'Youth Programs', icon: <Users /> },
  { id: 'meditation', label: 'Meditation', icon: <Zap /> },
  { id: 'volunteering', label: 'Volunteering', icon: <Users /> },
];

export default function InterestsPage() {
  const router = useRouter();
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Pre-select interests if they exist
      if (parsedUser.profile?.interests) {
        setSelectedInterests(parsedUser.profile.interests);
      }
    }
  }, []);

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id) 
        : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      // In a real app, we'd call the backend API
      // Since we don't have a specific PATCH endpoint for profile interests yet,
      // I'll simulate the save and update local storage.
      
      const updatedUser = {
        ...user,
        profile: {
          ...user.profile,
          interests: selectedInterests
        }
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Simulate API call delay
      await new Promise(r => setTimeout(r, 1000));
      
      router.push('/profile');
    } catch (error) {
      console.error('Error saving interests:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-brand-saffron/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-5%] left-[-5%] w-80 h-80 bg-brand-maroon/5 rounded-full blur-3xl"></div>

      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center bg-transparent z-10">
        <Link href="/profile" className="p-3 rounded-2xl bg-white shadow-sm border border-gray-100 text-gray-400 active:scale-95 transition-all">
           <ChevronLeft className="w-5 h-5" />
        </Link>
      </header>

      <main className="flex-1 px-6 pt-4 z-10 flex flex-col">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-gray-900 font-outfit leading-tight mb-3">
            What are you <span className="text-brand-maroon">interested</span> in?
          </h1>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-tighter">
            Select your preferences to personalize your temple feed and notifications.
          </p>
        </div>

        {/* Interests Grid */}
        <div className="flex-1 overflow-y-auto pb-10">
          <div className="flex flex-wrap gap-3">
            {INTEREST_CATEGORIES.map((cat) => {
              const isSelected = selectedInterests.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => toggleInterest(cat.id)}
                  className={`flex items-center gap-3 px-6 py-4 rounded-[2rem] border-2 transition-all duration-300 active:scale-95 ${
                    isSelected 
                      ? 'bg-green-50 border-green-200 text-green-700 shadow-sm shadow-green-100' 
                      : 'bg-white border-gray-100 text-gray-600 hover:border-brand-saffron/30'
                  }`}
                >
                  <div className={`p-1.5 rounded-full ${isSelected ? 'bg-green-500 text-white' : 'bg-gray-50 text-gray-400'}`}>
                    {isSelected ? <Check className="w-3.5 h-3.5" /> : React.cloneElement(cat.icon as React.ReactElement<any>, { className: 'w-3.5 h-3.5' })}
                  </div>
                  <span className="font-black text-xs uppercase tracking-widest">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pb-10 pt-4 bg-gradient-to-t from-[#FDFCFB] via-[#FDFCFB] to-transparent">
          <button 
            onClick={handleSave}
            disabled={loading}
            className={`w-full py-5 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
              selectedInterests.length > 0
                ? 'bg-brand-maroon text-white shadow-brand-maroon/30'
                : 'bg-gray-200 text-gray-400 shadow-none'
            }`}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <span>Save Preferences</span>
                <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
          <p className="text-[10px] text-center font-black text-gray-300 uppercase tracking-tighter mt-4">
            You can change these anytime in your profile settings.
          </p>
        </div>
      </main>
    </div>
  );
}
