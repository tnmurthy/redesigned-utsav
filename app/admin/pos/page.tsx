'use client';

import React, { useState } from 'react';
import { Phone, Search, CheckCircle2, MessageSquare, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function TempleAdminPOS() {
  const [phone, setPhone] = useState('');
  const [selectedSeva, setSelectedSeva] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const sevas = [
    { id: 'S1', name: 'Special Darshan', price: '₹300' },
    { id: 'S2', name: 'Archana', price: '₹150' },
    { id: 'S3', name: 'Annadanam', price: '₹1001' },
  ];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !selectedSeva) return;
    
    setLoading(true);
    // Simulate backend API call that triggers the WhatsApp webhook
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      
      // Reset after showing success
      setTimeout(() => {
        setSuccess(false);
        setPhone('');
        setSelectedSeva('');
      }, 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-surface font-sans flex flex-col md:flex-row">
      
      {/* Sidebar / Header */}
      <div className="bg-surface-bright border-b md:border-b-0 md:border-r border-outline/10 p-6 md:w-80 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-8">
             <Link href="/" className="p-2 hover:bg-black/5 rounded-full transition-colors"><ChevronLeft className="w-5 h-5"/></Link>
             <span className="text-2xl">🕉️</span>
             <h1 className="font-serif font-black text-xl tracking-widest text-primary uppercase">Utsav POS</h1>
          </div>
          <h2 className="font-bold text-on-surface mb-2">Temple Counter</h2>
          <p className="text-sm text-on-surface-variant/70">Sri Kashi Vishwanath Desk 3</p>
        </div>
        
        <div className="hidden md:block">
          <div className="bg-green-500/10 text-green-700 p-4 rounded-xl text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            WhatsApp API Online
          </div>
        </div>
      </div>

      {/* Main Booking Area */}
      <div className="flex-1 p-6 md:p-12 flex flex-col justify-center max-w-2xl mx-auto w-full">
        
        {success ? (
          <div className="bg-green-500/10 border border-green-500/20 rounded-3xl p-8 text-center animate-fadeIn">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
              <MessageSquare className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-green-800 mb-2">Receipt Sent!</h2>
            <p className="text-green-700/80 font-medium">
              A digital receipt and app-claim link has been sent via WhatsApp to {phone}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleBook} className="space-y-8 animate-fadeIn">
            
            <div>
              <h2 className="text-3xl font-serif font-bold text-on-surface mb-6">New Booking</h2>
              
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant/50 mb-2">
                Devotee Phone Number
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-on-surface-variant">
                  <Phone className="w-5 h-5" />
                  <span className="font-bold border-r border-outline/20 pr-2">+91</span>
                </div>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter 10-digit number"
                  maxLength={10}
                  className="w-full h-14 bg-surface-bright rounded-2xl pl-24 pr-4 text-lg font-medium border border-outline/10 focus:outline-none focus:border-primary/50 transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant/50 mb-3">
                Select Seva
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sevas.map(seva => (
                  <div 
                    key={seva.id}
                    onClick={() => setSelectedSeva(seva.id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedSeva === seva.id 
                        ? 'border-primary bg-primary/5' 
                        : 'border-outline/5 bg-surface-bright hover:border-outline/20'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-on-surface">{seva.name}</span>
                      {selectedSeva === seva.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
                    </div>
                    <span className="text-sm font-medium text-on-surface-variant">{seva.price}</span>
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading || !phone || !selectedSeva}
              className="w-full h-16 rounded-2xl bg-primary text-on-primary font-black text-sm uppercase tracking-widest shadow-level-2 active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Book & Send WhatsApp Receipt'
              )}
            </button>
            
          </form>
        )}

      </div>
    </div>
  );
}
