'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Shield, CheckCircle2, ArrowRight, Smartphone } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

type ClaimPreview = {
  id: string;
  temple_name: string;
  event_title: string;
  slot_date: string;
  status: string;
  masked_phone: string;
};

type Step = 'loading' | 'not_found' | 'phone' | 'otp' | 'claimed';

export default function ClaimBookingPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [step, setStep] = useState<Step>('loading');
  const [preview, setPreview] = useState<ClaimPreview | null>(null);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/bookings/${id}/claim/`);
        if (!res.ok) { setStep('not_found'); return; }
        const data: ClaimPreview = await res.json();
        setPreview(data);
        setStep('phone');
      } catch {
        setStep('not_found');
      }
    };
    if (id) fetchPreview();
  }, [id]);

  const handleSendOtp = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/otp/send/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || 'Could not send OTP. Check the phone number and try again.');
        return;
      }
      setStep('otp');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${id}/claim/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || 'Could not verify OTP. Please try again.');
        return;
      }
      if (data.access) localStorage.setItem('djangoAccessToken', data.access);
      if (data.refresh) localStorage.setItem('djangoRefreshToken', data.refresh);
      setStep('claimed');
      setTimeout(() => router.push('/bookings'), 2000);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'loading') {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-surface">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (step === 'not_found') {
    return (
      <div className="flex flex-col h-[100dvh] bg-surface items-center justify-center p-6 text-center">
        <h1 className="text-xl font-serif font-bold text-on-surface mb-2">Booking not found</h1>
        <p className="text-on-surface-variant/70 text-sm max-w-[280px]">
          This receipt link is invalid or has already been claimed.
        </p>
      </div>
    );
  }

  if (step === 'claimed') {
    return (
      <div className="flex flex-col h-[100dvh] bg-surface items-center justify-center p-6 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-on-surface mb-2">Booking Claimed!</h1>
        <p className="text-on-surface-variant/70 text-sm max-w-[280px]">
          Your counter booking has been securely linked to your phone number.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-surface relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

      <header className="px-6 pt-12 pb-4 flex items-center justify-center relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🕉️</span>
          <h1 className="font-serif font-black text-xl tracking-widest text-primary uppercase">Utsav</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 pt-6 pb-24 relative z-10 flex flex-col">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-serif font-bold text-on-surface mb-2">Digital Receipt</h2>
          <p className="text-on-surface-variant/70 text-sm">
            Please review your temple counter booking below.
          </p>
        </div>

        {preview && (
          <div className="bg-surface-bright rounded-[2rem] p-6 shadow-level-2 border border-outline/5 mb-8 relative overflow-hidden">
            <div className="absolute -bottom-6 -right-6 text-8xl opacity-5 pointer-events-none">🪔</div>

            <div className="border-b border-outline/5 pb-4 mb-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/50 block mb-1">
                Booking ID
              </span>
              <span className="font-bold text-on-surface">{preview.id}</span>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40 block mb-1">Event</span>
                <p className="font-serif font-bold text-lg text-secondary">{preview.event_title}</p>
                <p className="text-sm font-medium text-on-surface-variant/80">{preview.temple_name}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40 block mb-1">Schedule</span>
                <p className="font-medium text-on-surface flex items-center gap-2">
                  📅 {new Date(preview.slot_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40 block mb-1">Booking phone on file</span>
                <p className="font-medium text-on-surface">{preview.masked_phone}</p>
              </div>
            </div>
          </div>
        )}

        {step === 'phone' && (
          <div className="space-y-3 mb-8">
            <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 block">
              Confirm your phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91XXXXXXXXXX"
              className="w-full h-12 rounded-xl border border-outline/10 bg-surface px-4 text-sm font-bold text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        )}

        {step === 'otp' && (
          <div className="space-y-3 mb-8">
            <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 block">
              Enter the 6-digit code sent to {phone}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="000000"
              className="w-full h-12 rounded-xl border border-outline/10 bg-surface px-4 text-center text-lg font-bold tracking-[0.5em] text-on-surface outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        )}

        {error && (
          <p className="text-xs font-semibold text-red-500 bg-red-500/5 px-3 py-2 rounded-xl mb-6">{error}</p>
        )}

        <div className="bg-secondary/5 rounded-2xl p-4 flex items-start gap-4 mb-auto border border-secondary/10">
          <Shield className="w-6 h-6 text-secondary flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-secondary mb-1">Why claim this booking?</h4>
            <p className="text-[11px] font-medium text-on-surface-variant/70 leading-relaxed">
              Claiming securely links this receipt to your phone number. You&apos;ll get live updates and a fast-track QR code for temple entry.
            </p>
          </div>
        </div>
      </main>

      <div className="bg-surface/90 backdrop-blur-xl border-t border-outline/5 p-6 pb-safe relative z-20">
        <button
          onClick={step === 'phone' ? handleSendOtp : handleClaim}
          disabled={submitting || (step === 'phone' ? !phone : code.length !== 6)}
          className="w-full h-14 bg-primary text-on-primary rounded-full font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-level-2 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : step === 'phone' ? (
            <>
              <Smartphone className="w-4 h-4" />
              Send OTP
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          ) : (
            <>
              <Smartphone className="w-4 h-4" />
              Claim & Secure Booking
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>
        <p className="text-[9px] text-center font-medium text-on-surface-variant/40 mt-4 uppercase tracking-widest">
          Secured by Utsav Digital Identity
        </p>
      </div>
    </div>
  );
}
