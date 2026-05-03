'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, Settings, User, Heart, Bell, Shield, LogOut,
  ChevronRight, Edit3, Sparkles, CalendarCheck, Gift,
  MapPin, Star, Activity, Users
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDevoteeProfile } from '@/app/hooks/useDevoteeProfile';
import { useDevoteeStats } from '@/app/hooks/useDevoteeStats';

export default function ProfilePage() {
  const { user, profile, loading, signOut } = useDevoteeProfile();
  const { stats, loading: statsLoading } = useDevoteeStats();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-[#FDFCFB] items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-brand-maroon/20 border-t-brand-maroon animate-spin"></div>
        <p className="mt-4 text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Loading your journey...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col h-full bg-[#FDFCFB] items-center justify-center px-8">
        <div className="w-20 h-20 bg-brand-saffron/10 rounded-full flex items-center justify-center mb-6">
          <User className="w-10 h-10 text-brand-saffron" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 font-outfit mb-2">Sacred Identity</h2>
        <p className="text-xs font-bold text-gray-400 text-center mb-8 max-w-[240px] leading-relaxed">
          Sign in to manage your profile, bookings, and spiritual journey.
        </p>
        <Link href="/login" className="px-10 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/20 active:scale-95 transition-all">
          Sign In
        </Link>
      </div>
    );
  }

  const initials = (profile?.full_name || user.email || '?')
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">My Profile</h2>
        <Link href="/profile/edit" className="p-2 rounded-xl bg-brand-maroon/5 text-brand-maroon">
           <Edit3 className="w-5 h-5" />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        
        {/* Hero Card */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-maroon via-brand-maroon/90 to-brand-saffron rounded-[2rem] blur-xl opacity-20"></div>
          <div className="relative bg-gradient-to-br from-brand-maroon to-brand-saffron rounded-[2rem] p-6 text-white overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/5 rounded-full"></div>
            
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-black border-2 border-white/30 shadow-xl">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : initials}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black font-outfit leading-tight">
                  {profile?.full_name || 'Sacred Devotee'}
                </h3>
                <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.15em] mt-1">
                  {user.phone || user.email || ''}
                </p>
                {profile?.city && (
                  <div className="flex items-center gap-1 mt-2 text-white/50">
                    <MapPin className="w-3 h-3" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {profile.city}{profile.state ? `, ${profile.state}` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Spiritual badges */}
            {(profile?.gothra || profile?.nakshatra) && (
              <div className="flex gap-2 mt-5 relative z-10">
                {profile.gothra && (
                  <span className="px-3 py-1 rounded-full bg-white/10 text-[9px] font-black uppercase tracking-wider backdrop-blur-sm">
                    🙏 {profile.gothra}
                  </span>
                )}
                {profile.nakshatra && (
                  <span className="px-3 py-1 rounded-full bg-white/10 text-[9px] font-black uppercase tracking-wider backdrop-blur-sm">
                    ⭐ {profile.nakshatra}
                  </span>
                )}
                {profile.rashi && (
                  <span className="px-3 py-1 rounded-full bg-white/10 text-[9px] font-black uppercase tracking-wider backdrop-blur-sm">
                    🌙 {profile.rashi}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Engagement Stats */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          <StatCard value={statsLoading ? '—' : stats.totalBookings} label="Sevas" icon={<CalendarCheck className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : stats.favouriteTemples} label="Faves" icon={<Heart className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : `₹${formatAmount(stats.totalDonated)}`} label="Given" icon={<Gift className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : stats.completedSevas} label="Done" icon={<Star className="w-4 h-4" />} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <Link href="/bookings" className="group">
            <div className="p-5 bg-white rounded-3xl shadow-sm border border-gray-50 hover:border-brand-saffron/30 transition-all active:scale-[0.97]">
              <CalendarCheck className="w-6 h-6 text-brand-saffron mb-3" />
              <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">My Bookings</span>
            </div>
          </Link>
          <Link href="/profile/favourites" className="group">
            <div className="p-5 bg-white rounded-3xl shadow-sm border border-gray-50 hover:border-red-200/50 transition-all active:scale-[0.97]">
              <Heart className="w-6 h-6 text-red-400 mb-3" />
              <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Favourites</span>
            </div>
          </Link>
        </div>

        {/* Menu Sections */}
        <div className="space-y-8">
           
           <div>
              <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-2">Personal</h4>
              <div className="space-y-2">
                 <Link href="/profile/edit"><MenuItem icon={<User />} label="Account Details" /></Link>
                 <Link href="/profile/family"><MenuItem icon={<Users />} label="Family Members" /></Link>
                 <Link href="/onboarding/interests"><MenuItem icon={<Sparkles />} label="Personalize Feed" /></Link>
                 <MenuItem icon={<Shield />} label="Privacy & Security" />
              </div>
           </div>

           <div>
              <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-2">Application</h4>
              <div className="space-y-2">
                 <Link href="/profile/notifications"><MenuItem icon={<Bell />} label="Notifications" /></Link>
                 <MenuItem icon={<Settings />} label="Language" />
              </div>
           </div>

           <button 
             onClick={handleSignOut}
             className="w-full flex items-center justify-between p-5 bg-red-50/50 rounded-3xl group active:scale-[0.98] transition-all"
           >
              <div className="flex items-center gap-4">
                 <div className="p-2.5 rounded-2xl bg-white shadow-sm text-red-500">
                    <LogOut className="w-5 h-5" />
                 </div>
                 <span className="font-black text-red-500 text-sm uppercase tracking-widest">Sign Out</span>
              </div>
           </button>

        </div>
      </main>
    </div>
  );
}

function StatCard({ value, label, icon }: { value: string | number; label: string; icon: React.ReactElement }) {
  return (
    <div className="bg-white p-3 rounded-2xl border border-gray-50 shadow-sm text-center">
      <div className="flex justify-center mb-1.5 text-brand-maroon/40">{icon}</div>
      <span className="block text-lg font-black text-brand-maroon">{value}</span>
      <span className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">{label}</span>
    </div>
  );
}

function MenuItem({ icon, label }: { icon: React.ReactElement, label: string }) {
   return (
      <button className="w-full flex items-center justify-between p-5 bg-white rounded-3xl shadow-sm border border-gray-50 hover:border-brand-saffron/20 group active:scale-[0.98] transition-all">
         <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-2xl bg-gray-50 text-gray-400 group-hover:text-brand-saffron transition-colors">
               {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
            </div>
            <span className="font-black text-gray-700 text-sm uppercase tracking-widest">{label}</span>
         </div>
         <ChevronRight className="w-5 h-5 text-gray-200 group-hover:text-brand-maroon transition-colors" />
      </button>
   );
}

function formatAmount(amount: number): string {
  if (amount >= 100000) return `${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toString();
}
