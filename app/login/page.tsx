'use client';

import React, { useState } from 'react';
import { Phone, Mail, ArrowRight, ShieldCheck, ChevronLeft, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function LoginPage() {
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const supabase = createClient();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const isEmail = contact.includes('@');
      if (isEmail) {
        const { error } = await supabase.auth.signInWithOtp({ email: contact });
        if (error) throw error;
      } else {
        const phone = contact.startsWith('+') ? contact : `+91${contact.replace(/\D/g, '')}`;
        const { error } = await supabase.auth.signInWithOtp({ phone });
        if (error) throw error;
      }
      setStep('verify');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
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
      if (isEmail) {
        const { error } = await supabase.auth.verifyOtp({ email: contact, token: otp, type: 'email' });
        if (error) throw error;
      } else {
        const phone = contact.startsWith('+') ? contact : `+91${contact.replace(/\D/g, '')}`;
        const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: 'sms' });
        if (error) throw error;
      }
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    });
    if (error) setError(error.message);
  };

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      <div className="absolute -top-20 -left-20 w-64 h-64 bg-brand-maroon/5 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 -right-32 w-80 h-80 bg-brand-saffron/10 rounded-full blur-[100px]"></div>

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
            {step === 'request' ? 'Enter your mobile or email to step into the sacred space.' : `A secret code has been whispered to ${contact}.`}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-500 text-xs font-bold flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>{error}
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
                <input type="text" required placeholder="Mobile or Email"
                  className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-transparent rounded-3xl text-sm font-bold text-gray-800 placeholder-gray-300 focus:bg-white focus:border-brand-saffron/30 focus:ring-4 focus:ring-brand-saffron/5 transition-all outline-none"
                  value={contact} onChange={(e) => setContact(e.target.value)} />
              </div>
            </div>
            <button disabled={isLoading || !contact}
              className="w-full py-5 rounded-3xl bg-brand-maroon text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-maroon/30 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-3">
              {isLoading ? 'Invoking...' : 'Request Secret Code'}
              {!isLoading && <ArrowRight className="w-5 h-5" />}
            </button>

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px bg-gray-100"></div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-gray-100"></div>
            </div>

            <button type="button" onClick={handleGoogleLogin}
              className="w-full py-4 rounded-3xl bg-white border border-gray-200 text-gray-700 font-black text-xs uppercase tracking-[0.15em] shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3">
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.93 10.93 0 0 0 1 12c0 1.77.42 3.44 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Continue with Google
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
                <input type="text" required maxLength={6} placeholder="6-digit code"
                  className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-transparent rounded-3xl text-2xl font-black text-gray-800 tracking-[0.5em] placeholder-gray-300 placeholder:tracking-normal focus:bg-white focus:border-brand-saffron/30 transition-all outline-none"
                  value={otp} onChange={(e) => setOtp(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <button disabled={isLoading || otp.length !== 6}
                className="w-full py-5 rounded-3xl bg-brand-saffron text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-brand-saffron/30 active:scale-95 disabled:opacity-50 transition-all">
                {isLoading ? 'Verifying...' : 'Verify & Enter'}
              </button>
              <button type="button" onClick={() => setStep('request')} className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-brand-maroon transition-colors">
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
