'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { notify } = useApp();

  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const token = new URLSearchParams(window.location.search).get('token');
    if (token) {
      setResetToken(token);
      setStep('reset');
    }
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await apiFetch<{ ok: boolean; message: string; resetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setStatusMsg(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
        setStep('reset');
      } else {
        setStep('reset');
      }
      notify('Password reset instructions ready');
    } catch (err: any) {
      notify(err?.message || 'Could not process reset request');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      notify('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: resetToken, newPassword }),
      });
      setStep('done');
      notify('Password updated! You can now sign in.');
    } catch (err: any) {
      notify(err?.message || 'Reset failed — link may have expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ed min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F3] text-[#141D38]">
      {/* Left Editorial Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#061326] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <img
          src="/images/hero-creator-studio.jpg"
          alt="ZivanaHub creator studio"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(165deg, rgba(6, 19, 38, 0.94) 0%, rgba(0, 31, 63, 0.88) 55%, rgba(6, 19, 38, 0.96) 100%)',
          }}
        />

        <Link href="/" className="relative z-10 flex items-center gap-2.5 w-fit">
          <img
            src="/images/zivanahub-icon.png"
            alt="ZivanaHub"
            className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/20 shadow-sm"
          />
          <div className="leading-tight">
            <span className="block text-[17px] font-extrabold tracking-tight text-white">
              Zivana<span className="text-[#5EEAD4]">Hub</span>
            </span>
            <span className="block text-[9.5px] font-extrabold tracking-[0.14em] text-[#F5C542] uppercase">
              Creator Studio
            </span>
          </div>
        </Link>

        <div className="relative z-10 space-y-5 my-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#F5C542]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
            Account Recovery
          </span>
          <h2 className="ed-serif text-3xl xl:text-[36px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white">
            Get back into your{' '}
            <span className="italic text-[#F5C542]">storefront safely.</span>
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-sm">
            Your products, customer list, and pending T+1 bank payouts stay untouched and
            protected while you reset your password.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/75 border-t border-white/10 pt-5">
          <ShieldCheck className="h-4 w-4 text-[#5EEAD4] shrink-0" />
          <span>30-minute signed recovery token &middot; bcrypt encrypted</span>
        </div>
      </aside>

      {/* Right Warm-Paper Recovery Card */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525D73] hover:text-[#141D38] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
          <p className="text-xs text-[#525D73]">
            Need a new studio?{' '}
            <Link href="/signup" className="font-extrabold text-[#0D9488] hover:underline">
              Create free account &rarr;
            </Link>
          </p>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="rounded-3xl bg-white border border-[#E6DEC8] shadow-[0_18px_46px_rgba(20,29,56,0.07)] p-7 sm:p-9 space-y-6">
            {step === 'request' && (
              <>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10.5px] font-extrabold uppercase tracking-[0.12em] mb-3">
                    Password Reset
                  </span>
                  <h1 className="ed-serif text-3xl font-extrabold tracking-tight text-[#141D38]">
                    Forgot your <span className="italic text-[#0D9488]">password?</span>
                  </h1>
                  <p className="text-sm text-[#525D73] mt-1.5">
                    Enter your studio email address and we&apos;ll verify your account so you can
                    set a fresh password.
                  </p>
                </div>

                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm text-[#141D38] focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Checking account...' : 'Continue to Reset Password'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}

            {step === 'reset' && (
              <>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10.5px] font-extrabold uppercase tracking-[0.12em] mb-3">
                    Step 2 of 2
                  </span>
                  <h1 className="ed-serif text-3xl font-extrabold tracking-tight text-[#141D38]">
                    Set a new <span className="italic text-[#0D9488]">password.</span>
                  </h1>
                  {statusMsg && (
                    <p className="text-xs text-[#0F766E] font-semibold mt-1.5">{statusMsg}</p>
                  )}
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  {!resetToken && (
                    <div>
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Reset token
                      </label>
                      <input
                        type="text"
                        required
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        placeholder="Paste token from your email"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-xs font-mono focus:outline-none focus:border-[#001F3F]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      New password
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E768A] hover:text-[#141D38] cursor-pointer"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      Confirm new password
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your new password"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {loading ? 'Updating password...' : 'Update Password'}
                  </button>
                </form>
              </>
            )}

            {step === 'done' && (
              <div className="text-center space-y-4 py-2">
                <div className="h-14 w-14 rounded-full bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h1 className="ed-serif text-3xl font-extrabold text-[#141D38]">
                  Password updated.
                </h1>
                <p className="text-sm text-[#525D73]">
                  Your ZivanaHub password has been reset securely. Sign in now with your new
                  credentials.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  Go to Sign In <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-[11px] text-center text-[#6E768A]">
          Part of the{' '}
          <a
            href="https://zivanahq.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#0D9488] hover:underline"
          >
            Zivana Ecosystem
          </a>{' '}
          &middot; Built by Kingmind Technologies Ltd
        </p>
      </main>
    </div>
  );
}
