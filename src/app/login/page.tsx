'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { apiFetch, setAuthToken } from '@/lib/api';
import { getWebDeviceInfo } from '@/lib/device';
import { useApp } from '@/components/AppContext';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';

export default function LoginPage() {
  const router = useRouter();
  const { notify } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [needs2fa, setNeeds2fa] = useState(false);
  const [totpCode, setTotpCode] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ token?: string; requires2fa?: boolean }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          ...(needs2fa ? { totpCode } : {}),
          device: getWebDeviceInfo(),
        }),
      });
      if (res.requires2fa) {
        setNeeds2fa(true);
        setTotpCode('');
        notify('Enter the 6-digit code from your authenticator app');
        return;
      }
      if (res.token) setAuthToken(res.token);
      notify('Signed in to ZivanaHub Studio');
      const nextParam =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      router.push(nextParam && nextParam.startsWith('/') ? nextParam : '/dashboard');
    } catch (err: any) {
      notify(err?.message || (needs2fa ? 'Invalid 6-digit authenticator code' : 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ed min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F3] text-[#141D38]">
      {/* ── Left Cinematic Editorial Panel (Matches Homepage Hero) ──────── */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#061326] text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <img
          src="/images/hero-creator-studio.jpg"
          alt="ZivanaHub creator studio"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(165deg, rgba(6, 19, 38, 0.94) 0%, rgba(0, 31, 63, 0.86) 55%, rgba(6, 19, 38, 0.95) 100%)',
          }}
        />

        {/* Brand */}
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

        {/* Headline + Taped Polaroid Preview */}
        <div className="relative z-10 space-y-7 my-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#F5C542] mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
              Creator Command Center
            </span>
            <h2 className="ed-serif text-3xl xl:text-[36px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white">
              Welcome back to your{' '}
              <span className="italic text-[#F5C542]">storefront &amp; payouts.</span>
            </h2>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Track live checkouts, deliver courses and Telegram invites automatically, and settle
              straight to your bank on T+1.
            </p>
          </div>

          {/* Tilted Taped Polaroid Card */}
          <div className="ed-polaroid max-w-[340px]" style={{ transform: 'rotate(-1.2deg)' }}>
            <div className="ed-tape" />
            <div className="rounded-xl bg-[#001F3F] text-white p-4 border border-[#0B335C]">
              <div className="flex items-center justify-between text-[10.5px] text-white/70 mb-2">
                <span className="font-mono">zivanahub.com/kemi</span>
                <span className="px-2 py-0.5 rounded-full bg-[#14B8A6]/25 text-[#5EEAD4] font-bold">
                  Live Store
                </span>
              </div>
              <p className="text-[11px] text-white/70">Cleared Balance (NGN)</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold font-mono text-white">₦191,900.00</span>
                <span className="text-[11px] font-bold text-[#5EEAD4]">+21.6%</span>
              </div>
            </div>
            <div className="ed-polaroid-cap">
              <span className="ed-hand">auto-payouts &middot; zero wahala</span>
              <span className="ed-polaroid-pill">T+1 SETTLED</span>
            </div>
          </div>
        </div>

        {/* Trust Footer */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-white/75 border-t border-white/10 pt-5">
          <ShieldCheck className="h-4 w-4 text-[#5EEAD4] shrink-0" />
          <span>Secured webhook verification &amp; encrypted instant fulfilment</span>
        </div>
      </aside>

      {/* ── Right Warm-Paper Sign-In Form ───────────────────────────────── */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525D73] hover:text-[#141D38] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <p className="text-xs text-[#525D73]">
            New to ZivanaHub?{' '}
            <Link href="/signup" className="font-extrabold text-[#0D9488] hover:underline">
              Create free studio &rarr;
            </Link>
          </p>
        </div>

        <div className="w-full max-w-md mx-auto my-10">
          <div className="rounded-3xl bg-white border border-[#E6DEC8] shadow-[0_18px_46px_rgba(20,29,56,0.07)] p-7 sm:p-9 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10.5px] font-extrabold uppercase tracking-[0.12em] mb-3">
                Creator Sign In
              </span>
              <h1 className="ed-serif text-3xl font-extrabold tracking-tight text-[#141D38]">
                Sign in to your <span className="italic text-[#0D9488]">studio.</span>
              </h1>
              <p className="text-sm text-[#525D73] mt-1.5">
                Enter your credentials to open your ZivanaHub dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {needs2fa ? (
                <>
                  <div className="rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] p-4 space-y-1">
                    <p className="text-xs font-extrabold text-[#141D38]">
                      Two-Factor Authentication Required
                    </p>
                    <p className="text-xs text-[#525D73]">
                      Open Google Authenticator, Authy, or iPhone Passwords and enter the 6-digit
                      code for <strong className="text-[#141D38]">{email}</strong>.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      6-Digit Authenticator Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      autoFocus
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full h-12 px-4 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] font-mono text-xl font-extrabold tracking-[0.35em] text-center text-[#141D38] focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || totpCode.length !== 6}
                    className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer mt-2 disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" />
                    {loading ? 'Verifying...' : 'Verify & Sign In'}
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNeeds2fa(false);
                      setTotpCode('');
                    }}
                    className="w-full text-center text-xs font-bold text-[#525D73] hover:text-[#141D38] cursor-pointer pt-1"
                  >
                    &larr; Use a different account
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm text-[#141D38] focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-extrabold text-[#141D38]">Password</label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-bold text-[#0D9488] hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm text-[#141D38] focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E768A] hover:text-[#141D38] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer mt-2 disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4 text-[#F5C542]" />
                    {loading ? 'Signing in...' : 'Sign in to Studio'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </form>

            {!needs2fa && <GoogleAuthButton label="signin_with" />}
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
