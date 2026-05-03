'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  Settings, 
  User, 
  Heart, 
  Bell, 
  Shield, 
  LogOut,
  ChevronRight,
  Plus
} from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#FDFCFB] relative overflow-hidden font-inter">
      
      {/* Header */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <Link href="/" className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <ChevronLeft className="w-5 h-5" />
        </Link>
        <h2 className="font-black text-gray-900 text-base font-outfit">My Profile</h2>
        <button className="p-2 rounded-xl bg-gray-50 text-gray-400">
           <Settings className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-6 pb-24">
        
        {/* User Card */}
        <div className="flex flex-col items-center mb-10">
           <div className="relative mb-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-maroon to-brand-saffron p-1 shadow-xl">
                 <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                    <User className="w-12 h-12 text-brand-maroon" />
                 </div>
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-lg border border-gray-100 text-brand-saffron">
                 <Plus className="w-4 h-4" />
              </button>
           </div>
           <h3 className="text-xl font-black text-gray-900 font-outfit">{user?.full_name || 'Sacred Devotee'}</h3>
           <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mt-1">{user?.phone || user?.email || '+91 98XXX XXXXX'}</p>
        </div>

        {/* Quick Stats */}
        <div className="flex gap-4 mb-10">
           <div className="flex-1 bg-white p-4 rounded-3xl border border-gray-50 shadow-sm text-center">
              <span className="block text-lg font-black text-brand-maroon">12</span>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Sevas</span>
           </div>
           <div className="flex-1 bg-white p-4 rounded-3xl border border-gray-50 shadow-sm text-center">
              <span className="block text-lg font-black text-brand-maroon">4</span>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Favorites</span>
           </div>
           <div className="flex-1 bg-white p-4 rounded-3xl border border-gray-50 shadow-sm text-center">
              <span className="block text-lg font-black text-brand-maroon">₹5k</span>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Donated</span>
           </div>
        </div>

        {/* Menu Sections */}
        <div className="space-y-8">
           
           <div>
              <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-2">Personal</h4>
              <div className="space-y-2">
                 <MenuItem icon={<User />} label="Account Details" />
                 <Link href="/profile/family">
                    <MenuItem icon={<Heart />} label="Family Members" />
                 </Link>
                 <MenuItem icon={<Shield />} label="Privacy & Security" />
              </div>
           </div>

           <div>
              <h4 className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-4 ml-2">Application</h4>
              <div className="space-y-2">
                 <MenuItem icon={<Bell />} label="Notifications" />
                 <MenuItem icon={<Settings />} label="Language" />
              </div>
           </div>

           <button className="w-full flex items-center justify-between p-5 bg-red-50/50 rounded-3xl group active:scale-[0.98] transition-all">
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
