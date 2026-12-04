'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { captureEvent } from '@/lib/analytics/posthog-client';

type SignUpStep = 'email' | 'code' | 'password';

const CODE_LENGTH = 6;

export default function SignUpPage() {
  const router = useRouter();
  const [step, setStep] = useState<SignUpStep>('email');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [resendSeconds, setResendSeconds] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  useEffect(() => {
    if (step === 'code') {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  async function sendOtpCode(targetEmail: string) {
    setError('');
    setDevOtpHint('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          fullName: fullName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send verification code.');
        return;
      }
      if (data.devOtpCode) {
        setDevOtpHint(String(data.devOtpCode));
      }
      setDigits(Array(CODE_LENGTH).fill(''));
      setResendSeconds(30);
      setStep('code');
    } catch {
      setError('Network error while sending code.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailContinue(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    await sendOtpCode(email.trim());
  }

  async function verifyCode(fullCode: string) {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: fullCode,
          fullName: fullName.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid or expired verification code.');
        return;
      }
      captureEvent('user_signed_up', {
        method: 'email_otp',
        onboarding_completed: Boolean(data.onboardingCompleted),
      });
      if (!data.onboardingCompleted) {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch {
      setError('Network error while verifying code.');
    } finally {
      setLoading(false);
    }
  }

  function handleDigitChange(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...digits];
      for (let i = 0; i < CODE_LENGTH; i++) {
        next[i] = cleaned[i] || '';
      }
      setDigits(next);
      const lastFilled = Math.min(cleaned.length - 1, CODE_LENGTH - 1);
      inputRefs.current[lastFilled]?.focus();
      if (cleaned.length >= CODE_LENGTH) {
        void verifyCode(next.join('').slice(0, CODE_LENGTH));
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    const joined = next.join('');
    if (joined.length === CODE_LENGTH && next.every(Boolean)) {
      void verifyCode(joined);
    }
  }

  function handleDigitKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleDigitPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(CODE_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    const focusIdx = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
    if (pasted.length === CODE_LENGTH) {
      void verifyCode(pasted);
    }
  }

  async function handlePasswordSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim() || 'Founder',
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
        return;
      }
      if (data.requiresEmailVerification) {
        await sendOtpCode(email.trim());
        return;
      }
      captureEvent('user_signed_up', {
        method: 'password',
        onboarding_completed: false,
      });
      router.push('/onboarding');
      router.refresh();
    } catch {
      setError('Network error while creating your account.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setError('');
    setGoogleLoading(true);
    try {
      const res = await fetch('/api/auth/google', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || 'Google sign-up is not available.');
        return;
      }
      window.location.href = data.url;
    } catch {
      setError('Failed to start Google sign-up.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[360px] flex flex-col items-center">
        <Link href="/" aria-label="FounderFlow Home" className="mb-5 inline-flex">
          <FounderFlowLogo size="lg" showWordmark={false} tone="light" />
        </Link>

        {step === 'code' ? (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-zinc-900 text-center">
              Enter your code
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 text-center">
              We sent a {CODE_LENGTH}-digit code to {email}
            </p>

            {error && (
              <div className="mt-5 w-full rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center">
                {error}
              </div>
            )}

            {devOtpHint && (
              <div className="mt-4 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-600 text-center">
                Local dev code: <span className="font-mono font-semibold text-zinc-900">{devOtpHint}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const code = digits.join('');
                if (code.length === CODE_LENGTH) {
                  void verifyCode(code);
                }
              }}
              className="mt-7 w-full"
            >
              <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={CODE_LENGTH}
                    value={digit}
                    disabled={loading}
                    aria-label={`Digit ${idx + 1}`}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    onPaste={handleDigitPaste}
                    className="h-12 w-11 sm:h-14 sm:w-12 rounded-xl border border-zinc-200 bg-white text-center text-lg font-semibold text-zinc-900 transition-colors focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10 disabled:opacity-60"
                  />
                ))}
              </div>

              {loading && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-zinc-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Verifying code...
                </div>
              )}

              <div className="mt-5 flex items-center justify-between text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setDigits(Array(CODE_LENGTH).fill(''));
                    setStep('email');
                  }}
                  className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Change email
                </button>

                {resendSeconds > 0 ? (
                  <span className="text-zinc-400">Resend in {resendSeconds}s</span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void sendOtpCode(email.trim())}
                    className="font-medium text-zinc-900 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Resend code
                  </button>
                )}
              </div>
            </form>
          </>
        ) : step === 'password' ? (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-zinc-900 text-center">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 text-center">
              Build your 14-phase SaaS growth roadmap
            </p>

            {error && (
              <div className="mt-5 w-full rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handlePasswordSignup} className="mt-7 w-full space-y-3">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                aria-label="Full name"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                aria-label="Work email"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (8+ characters)"
                aria-label="Password"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Create account
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setError('');
                setStep('email');
              }}
              className="mt-4 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Use 6-digit email code instead
            </button>
          </>
        ) : (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-zinc-900 text-center">
              Start with FounderFlow
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 text-center">
              Verify with a 6-digit code — no links needed
            </p>

            {error && (
              <div className="mt-5 w-full rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailContinue} className="mt-7 w-full space-y-3">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name (optional)"
                aria-label="Full name"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                aria-label="Work email"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Continue with email
              </button>
            </form>

            <div className="my-5 flex w-full items-center gap-3">
              <div className="h-px flex-1 bg-zinc-200/80" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">OR</span>
              <div className="h-px flex-1 bg-zinc-200/80" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={googleLoading}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-white py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-50 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlatformBadgeIcon logoKey="google" className="h-4.5 w-4.5" />
              )}
              Continue with Google
            </button>

            <div className="mt-4 flex items-center gap-3 text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('password');
                }}
                className="hover:text-zinc-700 transition-colors cursor-pointer"
              >
                Use password instead
              </button>
              <span>·</span>
              <Link href="/login" className="hover:text-zinc-700 transition-colors">
                Already have an account?
              </Link>
            </div>
          </>
        )}

        <p className="mt-7 text-center text-xs text-zinc-400">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="hover:text-zinc-700 underline underline-offset-2">
            terms of service
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
