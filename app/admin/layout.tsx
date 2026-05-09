'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, LogOut, Home } from 'lucide-react';
import Link from 'next/link';
import { useTempleAdmin } from '@/app/hooks/useTempleAdmin';
import AdminSidebar from './components/AdminSidebar';
import TempleSelector from './components/TempleSelector';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, roles, activeTempleId, isAdmin, loading, switchTemple, role } = useTempleAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#FAFAF9]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-brand-maroon/20 border-t-brand-maroon animate-spin mx-auto mb-4"></div>
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Loading Temple Console...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#FAFAF9]">
        <div className="text-center px-8 max-w-xs">
          <div className="w-16 h-16 bg-brand-maroon/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <LogOut className="w-7 h-7 text-brand-maroon" />
          </div>
          <h2 className="text-xl font-black text-gray-900 font-outfit mb-2">Sign In Required</h2>
          <p className="text-xs text-gray-400 font-bold mb-6">You must sign in to access the Temple Management Console.</p>
          <Link href="/login" className="inline-block px-8 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#FAFAF9]">
        <div className="text-center px-8 max-w-xs">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl">🛕</span>
          </div>
          <h2 className="text-xl font-black text-gray-900 font-outfit mb-2">Access Restricted</h2>
          <p className="text-xs text-gray-400 font-bold mb-2">Your account is not linked to any temple as an admin.</p>
          <p className="text-[10px] text-gray-300 font-bold mb-8">Contact your temple's owner to get added as staff, or register your own temple.</p>
          
          <div className="flex flex-col gap-3">
            <Link href="/admin/register" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-maroon text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg active:scale-95 transition-all">
              Register Your Temple
            </Link>
            <Link href="/" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gray-100 rounded-2xl font-black text-[10px] uppercase tracking-[0.15em] text-gray-600 active:scale-95 transition-all">
              <Home className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#FAFAF9] font-inter overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-100 shadow-sm">
        <div className="p-5 border-b border-gray-50">
          <Link href="/admin" className="flex items-center gap-3 mb-5">
            <span className="text-2xl">🛕</span>
            <div>
              <h1 className="text-sm font-black text-gray-900 font-outfit uppercase tracking-wider">Temple Console</h1>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Management CRM</p>
            </div>
          </Link>
          <TempleSelector roles={roles} activeTempleId={activeTempleId} onSwitch={switchTemple} />
        </div>
        <div className="flex-1 overflow-y-auto py-3">
          <AdminSidebar />
        </div>
        <div className="p-4 border-t border-gray-50">
          <Link href="/profile" className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-maroon/10 flex items-center justify-center text-xs font-black text-brand-maroon">
              {user.email?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black text-gray-700 uppercase tracking-wider truncate">{user.email || user.phone}</p>
              <p className="text-[9px] font-bold text-brand-saffron uppercase tracking-widest">{role}</p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl flex flex-col">
            <div className="p-5 flex items-center justify-between border-b border-gray-50">
              <span className="text-sm font-black text-gray-900 font-outfit uppercase tracking-wider">🛕 Temple Console</span>
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-xl bg-gray-50"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5"><TempleSelector roles={roles} activeTempleId={activeTempleId} onSwitch={switchTemple} /></div>
            <div className="flex-1 overflow-y-auto"><AdminSidebar onClose={() => setSidebarOpen(false)} /></div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-gray-100 shadow-sm">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl bg-gray-50">
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div className="text-center">
            <h2 className="text-xs font-black text-gray-900 uppercase tracking-wider font-outfit">🛕 Temple Console</h2>
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{roles.find(r => r.temple_id === activeTempleId)?.temple?.name}</p>
          </div>
          <Link href="/profile" className="w-8 h-8 rounded-full bg-brand-maroon/10 flex items-center justify-center text-xs font-black text-brand-maroon">
            {user.email?.[0]?.toUpperCase() || '?'}
          </Link>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
