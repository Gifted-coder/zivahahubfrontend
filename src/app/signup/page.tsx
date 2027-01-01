'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe2,
  GraduationCap,
  Layers,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, setAuthToken } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { GoogleAuthButton } from '@/components/GoogleAuthButton';

const ROLES = [
  {
    id: 'Digital Creator',
    title: 'Digital Creator',
    desc: 'Sell e-books, UI kits, templates, presets & downloads',
    icon: Layers,
  },
  {
    id: 'Course Educator',
    title: 'Course Educator',
    desc: 'Host video lessons, cohorts & verified certificates',
    icon: GraduationCap,
  },
  {
    id: 'Coach & Consultant',
    title: 'Coach & Consultant',
    desc: 'Offer 1:1 paid bookings, playbooks & mentorship',
    icon: Briefcase,
  },
  {
    id: 'Community Host',
    title: 'Community Host',
    desc: 'Automate paid Telegram & WhatsApp memberships',
    icon: Users,
  },
  {
    id: 'Affiliate Marketer',
    title: 'Affiliate Partner',
    desc: 'Promote top creator products and earn commissions',
    icon: Megaphone,
  },
];

const PRODUCT_FORMATS = [
  'Ebooks & Guides',
  'UI Kits & Templates',
  'Online Courses',
  'Telegram / WhatsApp Group',
  '1:1 Bookings',
  'Event Tickets',
  'Bundles',
];

const STAGES = [
  {
    id: 'ready',
    title: 'Ready to launch today',
    desc: 'I already have files, a course, or a community ready to publish.',
  },
  {
    id: 'building',
    title: 'Crafting my first offer',
    desc: 'I have an idea and want ZivanaHub’s launchpad to guide me.',
  },
  {
    id: 'migrating',
    title: 'Migrating from Selar, Nestuge, or Gumroad',
    desc: 'I want lower fees, cleaner analytics, and better automations.',
  },
];

const REFERRALS = [
  'X / Twitter',
  'Instagram',
  'TikTok',
  'YouTube',
  'Friend / Creator',
  'Google Search',
];

const COUNTRIES: Array<{ name: string; defaultCurrency: CurrencyCode }> = [
  { name: 'Nigeria', defaultCurrency: 'NGN' },
  { name: 'Ghana', defaultCurrency: 'GHS' },
  { name: 'Kenya', defaultCurrency: 'KES' },
  { name: 'South Africa', defaultCurrency: 'USD' },
  { name: 'United Kingdom', defaultCurrency: 'USD' },
  { name: 'United States', defaultCurrency: 'USD' },
  { name: 'Canada', defaultCurrency: 'USD' },
  { name: 'Other / International', defaultCurrency: 'USD' },
];

export default function SignupPage() {
  const router = useRouter();
  const { setCurrency, notify } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [workspaceRole, setWorkspaceRole] = useState<'creator' | 'collaborator' | 'customer'>(
    'creator',
  );
  const [storeHandle, setStoreHandle] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('NGN');
  const [role, setRole] = useState('Digital Creator');
  const [formats, setFormats] = useState<string[]>(['Ebooks & Guides', 'Online Courses']);
  const [stage, setStage] = useState('ready');
  const [referral, setReferral] = useState('Friend / Creator');

  // Pre-fill handle & referral from URL params (?handle=...&ref=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref && ref.trim()) {
      setReferral(`ref:${ref.trim().toLowerCase()}`);
    }
    const handleParam = params.get('handle');
    if (handleParam && handleParam.trim()) {
      setStoreHandle(handleParam.trim().toLowerCase());
    }
  }, []);

  const [handleStatus, setHandleStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken' | 'reserved'
  >('idle');
  const [handleSuggestion, setHandleSuggestion] = useState<string | null>(null);

  const computedHandle =
    (storeHandle || fullName || 'your-studio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'your-studio';

  useEffect(() => {
    const raw = (storeHandle || fullName).trim();
    if (!raw || computedHandle.length < 2) {
      setHandleStatus('idle');
      setHandleSuggestion(null);
      return;
    }
    let cancelled = false;
    setHandleStatus('checking');
    const timer = setTimeout(() => {
      apiFetch<{
        available: boolean;
        reason?: 'taken' | 'reserved' | 'too_short';
        suggestion?: string;
      }>(`/auth/check-handle?handle=${encodeURIComponent(computedHandle)}`)
        .then((res) => {
          if (cancelled) return;
          if (res.available) {
            setHandleStatus('available');
            setHandleSuggestion(null);
          } else {
            setHandleStatus(res.reason === 'reserved' ? 'reserved' : 'taken');
            setHandleSuggestion(res.suggestion || null);
          }
        })
        .catch(() => {
          if (!cancelled) setHandleStatus('idle');
        });
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [storeHandle, fullName, computedHandle]);

  const initials = (fullName || 'ZH')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const toggleFormat = (item: string) => {
    setFormats((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const hasMinLen = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const canProceedStep1 =
    fullName.trim().length >= 2 &&
    email.includes('@') &&
    hasMinLen &&
    hasLetter &&
    hasNumber &&
    passwordsMatch &&
    agreedTerms &&
    handleStatus !== 'taken' &&
    handleStatus !== 'reserved' &&
    handleStatus !== 'checking';

  const submitRegistration = async (destination?: 'dashboard' | 'storefront' | 'library') => {
    setSubmitting(true);
    try {
      const effectiveRole =
        workspaceRole === 'customer'
          ? 'Customer'
          : workspaceRole === 'collaborator'
          ? 'Team Collaborator'
          : role;
      const res = await apiFetch<{ token?: string }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          password,
          studioName: `${fullName.trim().split(' ')[0]}'s Studio`,
          storeHandle: computedHandle,
          country,
          currency: selectedCurrency,
          role: effectiveRole,
          productFormats: formats,
          stage,
          referral,
        }),
      });
      if (res.token) setAuthToken(res.token);
      setCurrency(selectedCurrency);
      if (destination === 'library' || workspaceRole === 'customer') {
        notify(`Welcome, ${fullName.trim().split(' ')[0]}! Opening your Buyer Library.`);
        router.push(`/library?email=${encodeURIComponent(email.trim().toLowerCase())}`);
      } else if (destination === 'storefront') {
        notify(`Welcome, ${fullName.trim().split(' ')[0]}! Customize your storefront anytime.`);
        router.push('/storefront');
      } else {
        notify(`Welcome to ZivanaHub, ${fullName.trim().split(' ')[0]}!`);
        router.push('/dashboard');
      }
    } catch {
      notify('Could not create account — check email or database connection');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitRegistration('storefront');
  };

  return (
    <div className="ed min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F3] text-[#141D38]">
      {/* ── Left Deep-Navy Editorial + Taped Polaroid Live Studio Pass ──── */}
      <aside className="lg:col-span-5 bg-[#061326] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(65% 65% at 85% 15%, rgba(20, 184, 166, 0.24) 0%, transparent 65%), radial-gradient(50% 50% at 15% 85%, rgba(245, 184, 46, 0.16) 0%, transparent 60%), #061326',
          }}
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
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
          <span className="text-[11px] font-mono text-[#5EEAD4] px-3 py-1 rounded-full bg-white/10 border border-white/15 font-bold">
            Step {step} of 3
          </span>
        </div>

        {/* Live Dynamic Polaroid Studio Pass */}
        <div className="relative z-10 my-10 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#F5C542]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
              Live Studio Preview
            </span>
            <h2 className="ed-serif mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight leading-[1.1] text-white">
              Your creator storefront,{' '}
              <span className="italic text-[#F5C542]">ready in minutes.</span>
            </h2>
          </div>

          {/* Taped Polaroid Card */}
          <div className="ed-polaroid" style={{ transform: 'rotate(0.8deg)' }}>
            <div className="ed-tape" />
            <div className="rounded-xl bg-[#001F3F] text-white p-5 border border-[#0B335C] space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#F5B82E] to-[#D97736] text-[#001F3F] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initials || 'ZH'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm truncate">
                      {fullName.trim() || 'Your Creator Studio'}
                    </p>
                    <p className="text-[11px] text-white/70 truncate">{role}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-mono font-bold shrink-0">
                  {CURRENCIES[selectedCurrency].flag} {selectedCurrency}
                </span>
              </div>

              <div className="rounded-xl bg-[#061326]/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs font-mono">
                <span className="text-white/90 truncate">{computedHandle}.zivanahub.com</span>
                <span
                  className={`text-[10px] font-sans font-extrabold ml-2 shrink-0 ${
                    handleStatus === 'taken' || handleStatus === 'reserved'
                      ? 'text-[#FCA5A5]'
                      : handleStatus === 'checking'
                        ? 'text-white/60'
                        : 'text-[#5EEAD4]'
                  }`}
                >
                  {handleStatus === 'checking'
                    ? 'Checking...'
                    : handleStatus === 'taken'
                      ? 'Taken'
                      : handleStatus === 'reserved'
                        ? 'Reserved'
                        : 'Available'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(formats.length ? formats : ['Digital Products']).slice(0, 4).map((f) => (
                  <span
                    key={f}
                    className="px-2.5 py-1 rounded-full bg-white/10 text-[10.5px] font-semibold text-white/85"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div className="ed-polaroid-cap">
              <span className="ed-hand">live in 5 mins &middot; ₦0/mo</span>
              <span className="ed-polaroid-pill">MULTI-CURRENCY</span>
            </div>
          </div>
        </div>

        {/* Bottom Trust Footer */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75 border-t border-white/10 pt-5">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" /> T+1 bank payouts
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-4 w-4 text-[#F5C542]" /> NGN · USD · GHS · KES
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-[#5EEAD4]" /> Free to start
          </span>
        </div>
      </aside>

      {/* ── Right Warm-Paper 3-Step Onboarding Form ─────────────────────── */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525D73] hover:text-[#141D38] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <p className="text-xs text-[#525D73]">
            Already have a studio?{' '}
            <Link href="/login" className="font-extrabold text-[#0D9488] hover:underline">
              Sign in &rarr;
            </Link>
          </p>
        </div>

        <div className="w-full max-w-xl mx-auto my-8">
          {/* Craft Progress Rail */}
          <div className="flex items-center gap-2.5 mb-7">
            {[
              { n: 1, label: 'Account' },
              { n: 2, label: 'Your Studio' },
              { n: 3, label: 'Launch Plan' },
            ].map((s) => (
              <div key={s.n} className="flex-1">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    step >= s.n ? 'bg-[#0D9488]' : 'bg-[#E6DEC8]'
                  }`}
                />
                <p
                  className={`mt-1.5 text-[11px] font-extrabold ${
                    step >= s.n ? 'text-[#141D38]' : 'text-[#8C9098]'
                  }`}
                >
                  0{s.n} &middot; {s.label}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-white border border-[#E6DEC8] shadow-[0_18px_46px_rgba(20,29,56,0.06)] p-6 sm:p-8 space-y-5">
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <h1 className="ed-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141D38]">
                    Create your <span className="italic text-[#0D9488]">ZivanaHub</span> studio.
                  </h1>
                  <p className="text-sm text-[#525D73] mt-1">
                    Claim your storefront link and start selling globally in minutes.
                  </p>
                </div>
                <GoogleAuthButton label="signup_with" />
              </div>
            )}
            <form onSubmit={handleFinish} className="space-y-6">
              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Full name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Kemi Adebayo"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Email address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Claim your storefront handle
                      </label>
                      <div className="flex items-center h-11 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] focus-within:border-[#001F3F] focus-within:bg-white overflow-hidden transition">
                        <input
                          type="text"
                          value={storeHandle}
                          onChange={(e) => setStoreHandle(e.target.value)}
                          placeholder={computedHandle}
                          className="flex-1 h-full px-3 text-sm font-mono font-semibold text-[#141D38] bg-transparent focus:outline-none min-w-0"
                        />
                        <span className="px-3 text-xs font-mono text-[#6E768A] bg-[#F3EFE6] h-full flex items-center border-l border-[#E2D9C6] shrink-0">
                          .zivanahub.com
                        </span>
                      </div>
                      {(handleStatus === 'taken' || handleStatus === 'reserved') && (
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#B91C1C]">
                          <span>
                            {handleStatus === 'reserved'
                              ? `"${computedHandle}" is reserved.`
                              : `"${computedHandle}" is already taken.`}
                          </span>
                          {handleSuggestion && (
                            <button
                              type="button"
                              onClick={() => setStoreHandle(handleSuggestion)}
                              className="font-mono font-bold text-[#001F3F] hover:underline cursor-pointer"
                            >
                              Use {handleSuggestion}
                            </button>
                          )}
                        </div>
                      )}
                      {handleStatus === 'available' ? (
                        <p className="mt-1 text-[11px] font-bold text-[#0F766E]">
                          ✓ {computedHandle}.zivanahub.com is available{' '}
                          <span className="font-normal text-[#6E768A]">
                            (zivanahub.com/{computedHandle} also works)
                          </span>
                        </p>
                      ) : (
                        handleStatus !== 'taken' &&
                        handleStatus !== 'reserved' && (
                          <p className="mt-1 text-[11px] text-[#6E768A]">
                            Both <span className="font-mono">{computedHandle}.zivanahub.com</span> and{' '}
                            <span className="font-mono">zivanahub.com/{computedHandle}</span> work automatically.
                          </p>
                        )
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Country
                      </label>
                      <select
                        value={country}
                        onChange={(e) => {
                          const next = e.target.value;
                          setCountry(next);
                          const match = COUNTRIES.find((c) => c.name === next);
                          if (match) setSelectedCurrency(match.defaultCurrency);
                        }}
                        className="w-full h-11 px-3 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm font-bold text-[#141D38] focus:outline-none focus:border-[#001F3F]"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                        Payout currency
                      </label>
                      <select
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
                        className="w-full h-11 px-3 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm font-bold text-[#141D38] focus:outline-none focus:border-[#001F3F]"
                      >
                        {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                          <option key={c} value={c}>
                            {CURRENCIES[c].flag} {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      Password <span className="text-[#E11D48]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password"
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E768A] hover:text-[#141D38] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Live Password Requirements Checklist */}
                    <div className="mt-2.5 rounded-xl bg-[#F4F2EC] border border-[#E7E4DA] px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
                      {[
                        { label: 'At least 8 characters', ok: hasMinLen },
                        { label: 'Contains a letter', ok: hasLetter },
                        { label: 'Contains a number', ok: hasNumber },
                      ].map((rule) => (
                        <div
                          key={rule.label}
                          className={`inline-flex items-center gap-2 font-medium transition ${
                            rule.ok ? 'text-[#0F766E]' : 'text-[#64686F]'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              rule.ok ? 'text-[#0F766E]' : 'text-[#B8B4A8]'
                            }`}
                          />
                          <span>{rule.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                      Confirm Password <span className="text-[#E11D48]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-sm focus:outline-none focus:border-[#001F3F] focus:bg-white transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E768A] hover:text-[#141D38] cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {confirmPassword.length > 0 && (
                      <p
                        className={`mt-1 text-[11px] font-bold ${
                          passwordsMatch ? 'text-[#0F766E]' : 'text-[#DC2626]'
                        }`}
                      >
                        {passwordsMatch ? '✓ Passwords match' : 'Passwords do not match'}
                      </p>
                    )}
                  </div>

                  <label className="flex items-start gap-2.5 pt-1 cursor-pointer text-xs text-[#525D73]">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#001F3F] cursor-pointer"
                    />
                    <span>
                      I agree to ZivanaHub&apos;s{' '}
                      <Link href="/terms" className="font-bold text-[#001F3F] underline">
                        Terms &amp; Conditions
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" className="font-bold text-[#001F3F] underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={!canProceedStep1}
                      onClick={() => setStep(2)}
                      className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] disabled:opacity-45 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                    >
                      Continue to Role Selection
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h1 className="ed-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141D38]">
                      How will you use <span className="italic text-[#0D9488]">ZivanaHub?</span>
                    </h1>
                    <p className="text-sm text-[#525D73] mt-1">
                      Choose your workspace role — you can always switch or upgrade later.
                    </p>
                  </div>

                  {/* 3-Card Workspace Role Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        {
                          id: 'creator' as const,
                          title: "I'm a Creator",
                          desc: 'Publish digital products, courses, bookings & collect verified payouts.',
                        },
                        {
                          id: 'collaborator' as const,
                          title: 'Team Collaborator',
                          desc: 'Join an existing ZivanaHub studio as admin, support, or editor.',
                        },
                        {
                          id: 'customer' as const,
                          title: "I'm a Customer",
                          desc: 'Access purchased ebooks, courses, QR passes & downloads.',
                        },
                      ]
                    ).map((opt) => {
                      const active = workspaceRole === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setWorkspaceRole(opt.id)}
                          className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                            active
                              ? 'bg-[#001F3F] text-white border-[#001F3F] shadow-md'
                              : 'bg-[#FAF8F3] text-[#141D38] border-[#E6DEC8] hover:border-[#0D9488]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-extrabold">{opt.title}</span>
                            {active && <Check className="h-4 w-4 text-[#5EEAD4] shrink-0" />}
                          </div>
                          <p
                            className={`text-[11px] leading-snug ${
                              active ? 'text-white/75' : 'text-[#525D73]'
                            }`}
                          >
                            {opt.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {workspaceRole === 'creator' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ROLES.map((item) => {
                          const Icon = item.icon;
                          const active = role === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setRole(item.id)}
                              className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                                active
                                  ? 'bg-[#001F3F] text-white border-[#001F3F] shadow-md'
                                  : 'bg-[#FAF8F3] text-[#141D38] border-[#E6DEC8] hover:border-[#0D9488]'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span
                                  className={`h-7 w-7 rounded-lg flex items-center justify-center ${
                                    active ? 'bg-white/15 text-[#F5C542]' : 'bg-white text-[#001F3F]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                {active && <Check className="h-3.5 w-3.5 text-[#5EEAD4]" />}
                              </div>
                              <p className="text-xs font-extrabold">{item.title}</p>
                              <p
                                className={`text-[11px] mt-0.5 leading-snug ${
                                  active ? 'text-white/75' : 'text-[#525D73]'
                                }`}
                              >
                                {item.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      <div>
                        <p className="text-xs font-extrabold text-[#141D38] mb-2">
                          What do you want to sell first? (Select all that apply)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {PRODUCT_FORMATS.map((f) => {
                            const active = formats.includes(f);
                            return (
                              <button
                                key={f}
                                type="button"
                                onClick={() => toggleFormat(f)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                                  active
                                    ? 'bg-[#E6F8F5] text-[#0F766E] border-[#0D9488]'
                                    : 'bg-[#FAF8F3] text-[#525D73] border-[#E6DEC8] hover:text-[#141D38]'
                                }`}
                              >
                                {active ? '✓ ' : '+ '}
                                {f}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="h-11 px-5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-xs font-bold text-[#525D73] hover:text-[#141D38] cursor-pointer"
                    >
                      Back
                    </button>
                    {workspaceRole === 'creator' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="flex-1 h-11 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                          Continue to Store Setup
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => submitRegistration('dashboard')}
                          className="h-11 px-4 rounded-xl bg-white border border-[#E2D9C6] hover:border-[#001F3F] text-xs font-bold text-[#001F3F] cursor-pointer disabled:opacity-50"
                        >
                          Skip
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          submitRegistration(
                            workspaceRole === 'customer' ? 'library' : 'dashboard',
                          )
                        }
                        className="flex-1 h-11 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                      >
                        {submitting
                          ? 'Setting up account...'
                          : workspaceRole === 'customer'
                          ? 'Continue as Customer'
                          : 'Continue as Collaborator'}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h1 className="ed-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141D38]">
                      Where are you in your <span className="italic text-[#0D9488]">launch?</span>
                    </h1>
                    <p className="text-sm text-[#525D73] mt-1">
                      One final step — then your ZivanaHub dashboard opens immediately.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {STAGES.map((item) => {
                      const active = stage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setStage(item.id)}
                          className={`w-full text-left p-4 rounded-2xl border flex items-start justify-between gap-3 transition cursor-pointer ${
                            active
                              ? 'bg-[#FAF8F3] border-[#001F3F] ring-2 ring-[#001F3F]/10'
                              : 'bg-white border-[#E6DEC8] hover:border-[#0D9488]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-extrabold text-[#141D38]">{item.title}</p>
                            <p className="text-xs text-[#525D73] mt-0.5">{item.desc}</p>
                          </div>
                          <span
                            className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                              active
                                ? 'bg-[#0D9488] border-[#0D9488] text-white'
                                : 'border-[#CFCBC0]'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <p className="text-xs font-extrabold text-[#141D38] mb-2">
                      How did you hear about ZivanaHub? (Optional)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {REFERRALS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setReferral(r)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                            referral === r
                              ? 'bg-[#001F3F] text-white border-[#001F3F]'
                              : 'bg-[#FAF8F3] text-[#525D73] border-[#E6DEC8]'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="h-12 px-5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-xs font-bold text-[#525D73] hover:text-[#141D38] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 h-12 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4 text-[#F5C542]" />
                      {submitting ? 'Creating your studio...' : 'Set Up My Storefront'}
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitRegistration('dashboard')}
                      className="h-12 px-4 rounded-xl bg-white border border-[#E2D9C6] hover:border-[#001F3F] text-xs font-bold text-[#001F3F] cursor-pointer disabled:opacity-50"
                    >
                      Skip to Dashboard
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        <p className="text-[11px] text-center text-[#6E768A]">
          By creating an account, you agree to ZivanaHub’s Terms of Service and Privacy Policy.
        </p>
      </main>
    </div>
  );
}
