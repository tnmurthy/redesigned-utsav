'use client';

import React, { useState } from 'react';
import { Phone, Mail, ArrowRight, ShieldCheck, ChevronLeft, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const isEmail = contact.includes('@');
      const payload = isEmail ? { email: contact } : { phone: contact };
      
      const res = await fetch('http://localhost:8000/api/auth/otp/send/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to send OTP');
      
      setStep('verify');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const isEmail = contact.includes('@');
      const payload = isEmail 
        ? { email: contact, code: otp } 
        : { phone: contact, code: otp };
      
      const res = await fetch('http://localhost:8000/api/auth/otp/verify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Verification failed');
      
      // Store token in localStorage for now
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      router.push('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-brand-maroon/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 -right-32 w-80 h-80 bg-brand-saffron/10 rounded-full blur-[100px]"></div>

      {/* Header */}
      <header className="px-6 pt-10 pb-6 z-10 flex items-center justify-between">
        <Link href="/" className="p-3 rounded-2xl bg-gray-50 text-gray-400 hover:text-brand-maroon transition-colors shadow-sm">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <span className="text-sm font-black text-gray-400 uppercase tracking-[0.3em]">TempleUtsav</span>
        <div className="w-12"></div>
      </header>

      <main className="flex-1 px-8 pt-6 z-10">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 mb-3 tracking-tight font-outfit">
            {step === 'request' ? 'Divine Access' : 'Verify Identity'}
          </h1>
          <p className="text-gray-400 font-medium text-sm leading-relaxed max-w-[240px]">
            {step === 'request' 
              ? 'Enter your mobile or email to step into the sacred space.' 
              : `A secret code has been whispered to ${contact}.`}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-500 text-xs font-bold flex items-center gap-3 animate-shake">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
            {error}
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleSendOTP} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Contact Method</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-brand-saffron transition-colors">
                  {contact.includes('@') ? <Mail className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                </div>
                <input 
                  type="text"
                  required
                  placeholder="Mobile or Email"
                  className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-transparent rounded-3xl text-sm font-bold text-gray-800 placeholder-gray-300 focus:bg-white focus:border-brand-saffron/30 focus:ring-4 focus:ring-brand-saffron/5 transition-all outline-none"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
            </div>

            <button 
              disabled={isLoading || !contact}
              className="w-full py-5 rounded-3xl bg-brand-maroon text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/30 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all flex items-center justify-center gap-3"
            >
              {isLoading ? 'Invoking...' : 'Request Secret Code'}
              {!isLoading && <ArrowRight className="w-5 h-5" />}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-8">
             <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Secret Code</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-brand-saffron transition-colors">
                  <KeyRound className="w-5 h-5" />
                </div>
                <input 
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-digit code"
                  className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-transparent rounded-3xl text-2xl font-black text-gray-800 tracking-[0.5em] placeholder-gray-300 placeholder:tracking-normal focus:bg-white focus:border-brand-saffron/30 focus:ring-4 focus:ring-brand-saffron/5 transition-all outline-none"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <button 
                disabled={isLoading || otp.length !== 6}
                className="w-full py-5 rounded-3xl bg-brand-saffron text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-saffron/30 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all"
              >
                {isLoading ? 'Verifying...' : 'Verify & Enter'}
              </button>
              
              <button 
                type="button"
                onClick={() => setStep('request')}
                className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-brand-maroon transition-colors"
              >
                Change Contact Detail
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="px-8 pb-12 z-10 text-center">
        <div className="flex items-center justify-center gap-3 text-gray-300 mb-6">
          <ShieldCheck className="w-5 h-5" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Secure Divine Access</span>
        </div>
        <p className="text-[10px] text-gray-400 leading-relaxed max-w-[200px] mx-auto uppercase tracking-tighter font-bold">
          By proceeding, you agree to the <span className="text-gray-600">Privacy Policy</span> and <span className="text-gray-600">Terms of Service</span>.
        </p>
      </footer>
    </div>
  );
}
