'use client';

import React, { useState } from 'react';
import { Phone, Mail, ArrowRight, ShieldCheck, ChevronLeft, KeyRound } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';

export default function LoginPage() {
  const [step, setStep]         = useState<'request' | 'verify'>('request');
  const [contact, setContact]   = useState('');
  const [otp, setOtp]           = useState('');
  const [isLoading, setLoading] = useState(false);
  const [error, setError]       = useState('');
  const router = useRouter();
  const supabase = createClient();

  const isEmail = contact.includes('@');

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      if (isEmail) {
        const { error } = await supabase.auth.signInWithOtp({ 
          email: contact,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
        });
        if (error) throw error;
      } else {
        const phone = contact.startsWith('+') ? contact : `+91${contact.replace(/\D/g, '')}`;
        const { error } = await supabase.auth.signInWithOtp({ phone });
        if (error) throw error;
      }
      setStep('verify');
    } catch (err: any) {
      setError(err.message || 'Failed to send code');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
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
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setError(error.message);
  };

  return (
    <div className="flex flex-col h-full relative overflow-hidden font-sans"
      style={{ background: 'linear-gradient(160deg, #0e0400 0%, #1a0800 50%, #0a0000 100%)' }}
    >
      {/* ── Ambient glows ─────────────────────────────── */}
      <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(151,68,0,0.25) 0%, transparent 70%)' }} />
      <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(178,43,29,0.18) 0%, transparent 70%)' }} />
      <div className="absolute -bottom-24 left-1/4 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(151,68,0,0.15) 0%, transparent 70%)' }} />

      {/* ── Header ────────────────────────────────────── */}
      <header className="px-6 pt-14 pb-4 flex items-center justify-between z-10">
        <Link href="/"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white/50 border border-white/8 hover:border-white/20 transition-all"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/25">
          TempleUtsav
        </span>
        <div className="w-10" />
      </header>

      {/* ── Brand mark ────────────────────────────────── */}
      <div className="px-8 pt-6 pb-10 z-10 animate-fade-slide-up">
        <div className="w-16 h-16 rounded-[1.4rem] flex items-center justify-center text-3xl mb-6 glow-card">
          🛕
        </div>
        <h1 className="text-[2.4rem] font-serif font-bold leading-none text-white mb-3">
          {step === 'request' ? (
            <>Divine<br /><span style={{ color: '#ffb77d' }}>Access</span></>
          ) : (
            <>Verify<br /><span style={{ color: '#ffb77d' }}>Identity</span></>
          )}
        </h1>
        <p className="text-sm font-medium leading-relaxed max-w-[230px]" style={{ color: 'rgba(255,255,255,0.4)' }}>
          {step === 'request'
            ? 'Enter your mobile number or email to enter the sacred space.'
            : isEmail 
              ? `A magic link has been sent to ${contact}. Please check your email and click the link to verify.` 
              : `A secret code has been whispered to ${contact}.`}
        </p>
      </div>

      {/* ── Form ──────────────────────────────────────── */}
      <main className="flex-1 px-8 z-10 animate-fade-slide-up stagger-1">

        {/* Error banner */}
        {error && (
          <div className="mb-5 px-4 py-3 rounded-2xl flex items-center gap-3 text-xs font-bold animate-fadeIn"
            style={{ background: 'rgba(178,43,29,0.15)', border: '1px solid rgba(178,43,29,0.3)', color: '#fe624e' }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-[#fe624e] flex-shrink-0" />
            {error}
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleSendOTP} className="space-y-4">
            {/* Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Mobile or Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  {isEmail ? <Mail className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                </div>
                <input
                  type="text" required autoFocus
                  placeholder="10-digit mobile or email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full pl-12 pr-5 py-4 rounded-2xl text-sm font-bold outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1.5px solid rgba(151,68,0,0.3)',
                    color: 'white',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(151,68,0,0.8)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(151,68,0,0.1)'; }}
                  onBlur={(e)  => { e.currentTarget.style.borderColor = 'rgba(151,68,0,0.3)'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>

            {/* Submit */}
            <button disabled={isLoading || !contact}
              className="w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.22em] flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #974400 0%, #b22b1d 100%)', color: 'white', boxShadow: '0 8px 32px rgba(151,68,0,0.4)' }}
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>{`Send Secret Code`} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-4 py-2">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
              <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>or</span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
            </div>

            {/* Google */}
            <button type="button" onClick={handleGoogleLogin}
              className="w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.93 10.93 0 0 0 1 12c0 1.77.42 3.44 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            {/* Dev Admin Bypass */}
            <button type="button" onClick={() => {
                if (typeof window !== 'undefined') {
                  localStorage.setItem('adminBypass', 'true');
                  router.push('/admin');
                }
              }}
              className="w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
              style={{ background: 'rgba(255,255,255,0.1)', border: '1.5px dashed rgba(255,255,255,0.3)', color: '#fff' }}
            >
              🚀 DEV: Bypass Login as Admin
            </button>
          </form>

        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            {!isEmail && (
              <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Secret Code
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  <KeyRound className="w-5 h-5" />
                </div>
                <input
                  type="text" required maxLength={6} autoFocus
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-12 pr-5 py-4 rounded-2xl font-black text-xl tracking-[0.5em] outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1.5px solid rgba(151,68,0,0.3)',
                    color: 'white',
                  }}
                  onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(151,68,0,0.8)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(151,68,0,0.1)'; }}
                  onBlur={(e)  => { e.currentTarget.style.borderColor = 'rgba(151,68,0,0.3)'; e.currentTarget.style.boxShadow = 'none'; }}
                />
              </div>
            </div>
            )}

            <button disabled={isLoading || (!isEmail && otp.length !== 6)}
              className="w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.22em] flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, #974400 0%, #b22b1d 100%)', color: 'white', boxShadow: '0 8px 32px rgba(151,68,0,0.4)' }}
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isEmail ? 'Check Email' : 'Verify & Enter'}
            </button>

            <button type="button" onClick={() => { setStep('request'); setOtp(''); setError(''); }}
              className="w-full text-center text-[10px] font-black uppercase tracking-widest py-2 transition-colors"
              style={{ color: 'rgba(255,255,255,0.3)' }}
            >
              ← Change Contact
            </button>
          </form>
        )}
      </main>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="px-8 pb-12 pt-6 z-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
          <ShieldCheck className="w-4 h-4" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Secure · Encrypted · Private</span>
        </div>
        <p className="text-[10px] leading-relaxed max-w-[220px] mx-auto" style={{ color: 'rgba(255,255,255,0.18)' }}>
          By proceeding you agree to our{' '}
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>Privacy Policy</span> and{' '}
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>Terms of Service</span>.
        </p>
      </footer>
    </div>
  );
}
