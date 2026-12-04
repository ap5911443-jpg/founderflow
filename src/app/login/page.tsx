'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { FounderFlowLogo } from '@/components/brand/FounderFlowLogo';
import { PlatformBadgeIcon } from '@/components/ui/PlatformIcons';
import { captureEvent } from '@/lib/analytics/posthog-client';

type AuthStep = 'email' | 'code' | 'password';

const CODE_LENGTH = 6;

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<AuthStep>('email');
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
    const paramError = new URLSearchParams(window.location.search).get('error');
    if (paramError) {
      setError(paramError);
    }
  }, []);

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
        body: JSON.stringify({ email: targetEmail }),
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
        body: JSON.stringify({ email: email.trim(), code: fullCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid or expired code.');
        return;
      }
      captureEvent('user_logged_in', {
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

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to sign in.');
        return;
      }
      captureEvent('user_logged_in', {
        method: 'password',
        onboarding_completed: Boolean(data.onboardingCompleted),
      });
      if (!data.onboardingCompleted) {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setGoogleLoading(true);
    try {
      const res = await fetch('/api/auth/google', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || 'Google login is not available.');
        return;
      }
      window.location.href = data.url;
    } catch {
      setError('Failed to start Google sign-in.');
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
              Sign in to FounderFlow
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 text-center">
              Sign in with your FounderFlow password
            </p>

            {error && (
              <div className="mt-5 w-full rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handlePasswordLogin} className="mt-7 w-full space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                aria-label="Email address"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none focus:ring-2 focus:ring-zinc-950/10"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Sign in
              </button>
            </form>

            <div className="mt-4 flex w-full items-center justify-between text-xs text-zinc-500">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('email');
                }}
                className="inline-flex items-center gap-1 hover:text-zinc-900 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Use email code
              </button>
              <Link href="/forgot-password" className="hover:text-zinc-900">
                Forgot password?
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-zinc-900 text-center">
              Sign in to FounderFlow
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 text-center">
              Grow and scale your SaaS with clarity
            </p>

            {error && (
              <div className="mt-5 w-full rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleEmailContinue} className="mt-7 w-full space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                aria-label="Email address"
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
              onClick={handleGoogleLogin}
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

            <button
              type="button"
              onClick={() => {
                setError('');
                setStep('password');
              }}
              className="mt-4 text-xs text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
            >
              Sign in with password instead
            </button>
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
