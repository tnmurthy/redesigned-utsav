'use client';

import React from 'react';
import { 
  ChevronLeft, Settings, User, Heart, Bell, Shield, LogOut,
  ChevronRight, Edit3, Sparkles, CalendarCheck, Gift,
  MapPin, Star, Users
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
    <div className="flex flex-col h-full bg-surface relative overflow-hidden font-sans">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-4 flex items-center justify-between bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-surface-dim text-on-surface-variant/40">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-serif font-bold text-on-surface text-lg">My Profile</h2>
        <Link href="/profile/edit" className="p-2 rounded-xl bg-secondary/5 text-secondary">
           <Edit3 className="w-5 h-5" />
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-4 pb-28">
        
        {/* Hero Card */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary via-secondary/90 to-primary rounded-[2.5rem] blur-xl opacity-20"></div>
          <div className="relative bg-gradient-to-br from-secondary to-primary rounded-[2.5rem] p-6 text-white overflow-hidden shadow-level-2">
            {/* Decorative elements */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/5 rounded-full"></div>
            
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-serif font-bold border-2 border-white/30 shadow-level-1">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : initials}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-serif font-bold leading-tight">
                  {profile?.full_name || 'Sacred Devotee'}
                </h3>
                <p className="text-[11px] font-semibold text-white/60 uppercase tracking-tight mt-1">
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
                  <span className="px-3 py-1 rounded-full bg-white/10 text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm border border-white/5">
                    🙏 {profile.gothra}
                  </span>
                )}
                {profile.nakshatra && (
                  <span className="px-3 py-1 rounded-full bg-white/10 text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm border border-white/5">
                    ⭐ {profile.nakshatra}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Spiritual Streaks & Karma (New Community & Engagement Feature) */}
        <div className="mb-8 p-6 bg-gradient-to-br from-[#ffb77d]/10 to-primary/5 rounded-[2.5rem] border border-[#ffb77d]/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
             <span className="text-6xl font-serif">🕉️</span>
          </div>
          <div className="flex justify-between items-center mb-4 relative z-10">
             <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#ffb77d]" />
                <h3 className="font-serif font-bold text-lg text-secondary">Spiritual Journey</h3>
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                Level 3 Devotee
             </span>
          </div>
          
          <div className="grid grid-cols-2 gap-4 relative z-10">
             <div className="bg-surface-bright rounded-[1.5rem] p-4 flex flex-col justify-center items-center text-center shadow-sm border border-outline/5">
                <span className="text-3xl font-serif font-black text-secondary mb-1">12</span>
                <span className="text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-widest flex items-center gap-1">Day Streak <span className="text-sm">🔥</span></span>
             </div>
             <div className="bg-surface-bright rounded-[1.5rem] p-4 flex flex-col justify-center items-center text-center shadow-sm border border-outline/5">
                <span className="text-3xl font-serif font-black text-[#ffb77d] mb-1">450</span>
                <span className="text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-widest flex items-center gap-1">Karma Points <span className="text-sm">✨</span></span>
             </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[#ffb77d]/20 flex justify-between items-center relative z-10">
             <span className="text-[10px] font-medium text-secondary/70">50 points away from Level 4</span>
             <Link href="/volunteer" className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-secondary transition-colors">
                Earn Karma &rarr;
             </Link>
          </div>
        </div>

        {/* Engagement Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <StatCard value={statsLoading ? '—' : stats.totalBookings} label="Sevas" icon={<CalendarCheck className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : stats.favouriteTemples} label="Faves" icon={<Heart className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : `₹${formatAmount(stats.totalDonated)}`} label="Given" icon={<Gift className="w-4 h-4" />} />
          <StatCard value={statsLoading ? '—' : stats.completedSevas} label="Done" icon={<Star className="w-4 h-4" />} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <Link href="/bookings" className="group">
            <div className="p-5 bg-surface-bright rounded-[2rem] shadow-level-1 border border-outline/5 hover:border-primary/30 transition-all active:scale-[0.97]">
              <CalendarCheck className="w-6 h-6 text-primary mb-3" />
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">My Bookings</span>
            </div>
          </Link>
          <Link href="/profile/favourites" className="group">
            <div className="p-5 bg-surface-bright rounded-[2rem] shadow-level-1 border border-outline/5 hover:border-secondary/20 transition-all active:scale-[0.97]">
              <Heart className="w-6 h-6 text-secondary mb-3" />
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Favourites</span>
            </div>
          </Link>
        </div>

        {/* Menu Sections */}
        <div className="space-y-8">
           
           <div>
              <h4 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.25em] mb-4 ml-2">Personal</h4>
              <div className="space-y-2">
                 <Link href="/profile/edit"><MenuItem icon={<User />} label="Account Details" /></Link>
                 <Link href="/profile/family"><MenuItem icon={<Users />} label="Family Members" /></Link>
                 <Link href="/onboarding/interests"><MenuItem icon={<Sparkles />} label="Personalize Feed" /></Link>
                 <MenuItem icon={<Shield />} label="Privacy & Security" />
              </div>
           </div>

           <div>
              <h4 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.25em] mb-4 ml-2 flex items-center justify-between pr-2">
                 Application
              </h4>
              <div className="space-y-2">
                 <Link href="/profile/notifications"><MenuItem icon={<Bell />} label="Notifications" /></Link>
                 <div className="flex items-center justify-between p-5 bg-surface-bright rounded-[2rem] shadow-level-1 border border-outline/5 hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="p-2.5 rounded-2xl bg-[#ffb77d]/10 text-[#ffb77d]">
                          <CalendarCheck className="w-5 h-5" />
                       </div>
                       <div>
                          <span className="font-bold text-on-surface text-sm uppercase tracking-widest block">Smart Panchang</span>
                          <span className="text-[9px] text-on-surface-variant/60 font-medium">Daily auspicious alerts</span>
                       </div>
                    </div>
                    {/* Simple toggle switch UI */}
                    <div className="w-10 h-6 bg-primary rounded-full relative shadow-inner cursor-pointer">
                       <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                 </div>
                 <MenuItem icon={<Settings />} label="Language" />
              </div>
           </div>

           <div>
              <h4 className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.25em] mb-4 ml-2 mt-8">Spiritual Engagement</h4>
              <div className="space-y-2">
                 <Link href="/japa"><MenuItem icon={<Sparkles />} label="Digital Japa Counter" /></Link>
                 <Link href="/darshan"><MenuItem icon={<Heart />} label="Virtual Darshan" /></Link>
                 <Link href="/sadhana"><MenuItem icon={<Shield />} label="Micro-Sadhana" /></Link>
                 <Link href="/shorts"><MenuItem icon={<Users />} label="Divine Shorts" /></Link>
                 <Link href="/share"><MenuItem icon={<Gift />} label="Share Milestone" /></Link>
                 <Link href="/admin/pos"><MenuItem icon={<Settings />} label="Admin POS (Demo)" /></Link>
              </div>
           </div>

           <button 
             onClick={handleSignOut}
             className="w-full flex items-center justify-between p-5 bg-secondary/5 rounded-[2.5rem] group active:scale-[0.98] transition-all border border-secondary/5"
           >
              <div className="flex items-center gap-4">
                 <div className="p-2.5 rounded-2xl bg-surface-bright shadow-level-1 text-secondary">
                    <LogOut className="w-5 h-5" />
                 </div>
                 <span className="font-bold text-secondary text-sm uppercase tracking-widest">Sign Out</span>
              </div>
           </button>

        </div>
      </main>
    </div>
  );
}

function StatCard({ value, label, icon }: { value: string | number; label: string; icon: React.ReactElement }) {
  return (
    <div className="bg-surface-bright p-3 rounded-2xl border border-outline/5 shadow-level-1 text-center">
      <div className="flex justify-center mb-1.5 text-secondary/30">{icon}</div>
      <span className="block text-lg font-serif font-bold text-secondary">{value}</span>
      <span className="text-[8px] font-bold text-on-surface-variant/60 uppercase tracking-tighter">{label}</span>
    </div>
  );
}

function MenuItem({ icon, label }: { icon: React.ReactElement, label: string }) {
   return (
      <button className="w-full flex items-center justify-between p-5 bg-surface-bright rounded-[2rem] shadow-level-1 border border-outline/5 hover:border-primary/20 group active:scale-[0.98] transition-all">
         <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-2xl bg-surface-dim text-on-surface-variant/40 group-hover:text-primary transition-colors">
               {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5' })}
            </div>
            <span className="font-bold text-on-surface text-sm uppercase tracking-widest">{label}</span>
         </div>
         <ChevronRight className="w-5 h-5 text-on-surface-variant/20 group-hover:text-secondary transition-colors" />
      </button>
   );
}

function formatAmount(amount: number): string {
  if (amount >= 100000) return `${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(1)}k`;
  return amount.toString();
}
