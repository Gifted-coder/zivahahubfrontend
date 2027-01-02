'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  GraduationCap,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { apiFetch, setAuthToken } from '@/lib/api';
import { getWebDeviceInfo } from '@/lib/device';
import { useApp } from '@/components/AppContext';

const DEFAULT_GOOGLE_CLIENT_ID =
  '420315294253-s6h8o5se5o17r9cekf580h4vcbr8fj4s.apps.googleusercontent.com';

const CREATOR_ROLES = [
  {
    id: 'Digital Creator',
    title: 'Digital Creator',
    desc: 'E-books, UI kits, templates & downloads',
    icon: Sparkles,
  },
  {
    id: 'Educator & Course Builder',
    title: 'Course Educator',
    desc: 'Video courses, cohorts & certificates',
    icon: GraduationCap,
  },
  {
    id: 'Coach & Consultant',
    title: 'Coach & Consultant',
    desc: '1:1 sessions, masterclasses & tickets',
    icon: Briefcase,
  },
  {
    id: 'Community Host',
    title: 'Community Host',
    desc: 'Paid Telegram, WhatsApp & memberships',
    icon: Users,
  },
  {
    id: 'Author & Publisher',
    title: 'Author & Publisher',
    desc: 'Books, physical merch & guides',
    icon: BookOpen,
  },
  {
    id: 'Team Collaborator',
    title: 'Team / Agency',
    desc: 'Manage studios, affiliates & payouts',
    icon: Megaphone,
  },
];

const COUNTRIES: { name: string; currency: 'NGN' | 'USD' | 'GHS' | 'KES' }[] = [
  { name: 'Nigeria', currency: 'NGN' },
  { name: 'Ghana', currency: 'GHS' },
  { name: 'Kenya', currency: 'KES' },
  { name: 'South Africa', currency: 'USD' },
  { name: 'United Kingdom', currency: 'USD' },
  { name: 'United States', currency: 'USD' },
  { name: 'Canada', currency: 'USD' },
];

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, unknown>,
          ) => void;
        };
      };
    };
  }
}

export function GoogleAuthButton({ label = 'continue_with' }: { label?: 'signin_with' | 'signup_with' | 'continue_with' }) {
  const router = useRouter();
  const { notify } = useApp();
  const btnContainerRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  // Pending Google ID token for 2FA or first-time onboarding
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState('');
  const [needs2fa, setNeeds2fa] = useState(false);
  const [totpCode, setTotpCode] = useState('');

  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [role, setRole] = useState('Digital Creator');
  const [storeHandle, setStoreHandle] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [currency, setCurrency] = useState<'NGN' | 'USD' | 'GHS' | 'KES'>('NGN');

  const clientId =
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID;

  const submitGoogleToken = async (
    idToken: string,
    extra: Record<string, unknown> = {},
  ) => {
    setBusy(true);
    try {
      const res = await apiFetch<{
        token?: string;
        requires2fa?: boolean;
        needsOnboarding?: boolean;
        email?: string;
        suggestedHandle?: string;
        googleProfile?: {
          email?: string;
          fullName?: string;
          picture?: string;
        };
      }>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken, device: getWebDeviceInfo(), ...extra }),
      });

      if (res.requires2fa) {
        setPendingToken(idToken);
        setPendingEmail(res.email || res.googleProfile?.email || '');
        setNeeds2fa(true);
        setTotpCode('');
        notify('Enter your 6-digit authenticator code to finish signing in');
        return;
      }

      if (res.needsOnboarding) {
        setPendingToken(idToken);
        const gName = res.googleProfile?.fullName || '';
        const gEmail = res.googleProfile?.email || res.email || '';
        setPendingEmail(gName || gEmail);
        const rawHandle = (
          res.suggestedHandle ||
          gName ||
          gEmail.split('@')[0] ||
          ''
        )
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/(^-|-$)/g, '');
        setStoreHandle(rawHandle);
        setNeedsOnboarding(true);
        return;
      }

      if (res.token) {
        setAuthToken(res.token);
        setNeedsOnboarding(false);
        setNeeds2fa(false);
        notify('Signed in with Google');
        const nextParam =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('next')
            : null;
        router.push(
          nextParam && nextParam.startsWith('/') ? nextParam : '/dashboard',
        );
      }
    } catch (err: any) {
      notify(err?.message || 'Google sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!clientId || typeof window === 'undefined') return;

    const initButton = () => {
      if (!window.google?.accounts?.id || !btnContainerRef.current) return;
      btnContainerRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            submitGoogleToken(response.credential);
          }
        },
      });
      window.google.accounts.id.renderButton(btnContainerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: label,
        shape: 'rectangular',
        width: btnContainerRef.current.offsetWidth || 340,
      });
    };

    if (window.google?.accounts?.id) {
      initButton();
      return;
    }

    const existingScript = document.getElementById('google-gsi-client');
    if (existingScript) {
      existingScript.addEventListener('load', initButton);
      return () => existingScript.removeEventListener('load', initButton);
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    document.head.appendChild(script);
  }, [clientId, label]);

  const handle2faSubmit = () => {
    if (!pendingToken || totpCode.length !== 6) return;
    submitGoogleToken(pendingToken, { totpCode });
  };

  const handleOnboardingSubmit = () => {
    if (!pendingToken || storeHandle.trim().length < 2) return;
    submitGoogleToken(pendingToken, {
      completeOnboarding: true,
      role,
      storeHandle: storeHandle.trim(),
      country,
      currency,
    });
  };

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E6DEC8]" />
        <span className="mx-3 text-[11px] font-bold uppercase tracking-wider text-[#6E768A]">
          Or continue with
        </span>
        <div className="flex-grow border-t border-[#E6DEC8]" />
      </div>

      <div
        ref={btnContainerRef}
        className={`w-full min-h-[44px] flex items-center justify-center ${
          busy ? 'opacity-60 pointer-events-none' : ''
        }`}
      />

      {/* Google 2FA Modal */}
      {needs2fa && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E6DEC8] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#141D38]">
                Two-Factor Verification
              </h3>
              <button
                type="button"
                onClick={() => setNeeds2fa(false)}
                className="h-8 w-8 rounded-full bg-[#FAF8F3] flex items-center justify-center text-[#525D73] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#525D73]">
              Enter the 6-digit authenticator code for{' '}
              <strong className="text-[#141D38]">{pendingEmail}</strong>.
            </p>
            <div className="space-y-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                value={totpCode}
                onChange={(e) =>
                  setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handle2faSubmit();
                  }
                }}
                placeholder="000000"
                className="w-full h-12 px-4 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] font-mono text-xl font-extrabold tracking-[0.35em] text-center text-[#141D38]"
              />
              <button
                type="button"
                onClick={handle2faSubmit}
                disabled={busy || totpCode.length !== 6}
                className="w-full h-11 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4 text-[#5EEAD4]" />
                {busy ? 'Verifying...' : 'Verify & Sign In'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* First-Time Google Onboarding Modal */}
      {needsOnboarding && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E6DEC8] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#141D38]">
                  Complete Your Studio Setup
                </h3>
                <p className="text-xs text-[#525D73]">
                  {pendingEmail
                    ? `Welcome, ${pendingEmail}! Pick your role & storefront link.`
                    : 'Pick your creator role & claim your storefront link.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNeedsOnboarding(false)}
                className="h-8 w-8 rounded-full bg-[#FAF8F3] flex items-center justify-center text-[#525D73] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-[#141D38] mb-2">
                  Choose Your Role
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CREATOR_ROLES.map((item) => {
                    const Icon = item.icon;
                    const active = role === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        className={`relative text-left rounded-xl p-3 border transition cursor-pointer flex items-start gap-2.5 ${
                          active
                            ? 'bg-[#F0F7F6] border-[#001F3F] ring-1 ring-[#001F3F]'
                            : 'bg-[#FAF8F3] border-[#E2D9C6] hover:border-[#001F3F]/40'
                        }`}
                      >
                        <span
                          className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#001F3F] text-white'
                              : 'bg-white text-[#001F3F] border border-[#E6DEC8]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 pr-4">
                          <p className="text-xs font-extrabold text-[#141D38] leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#525D73] leading-tight mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                        {active && (
                          <span className="absolute top-2.5 right-2.5 h-4 w-4 rounded-full bg-[#0D9488] text-white flex items-center justify-center">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#141D38] mb-1">
                  Storefront Handle
                </label>
                <div className="flex items-center rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] overflow-hidden h-10 focus-within:border-[#001F3F] focus-within:bg-white transition">
                  <input
                    type="text"
                    required
                    value={storeHandle}
                    onChange={(e) =>
                      setStoreHandle(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, ''),
                      )
                    }
                    placeholder="your-handle"
                    className="flex-1 bg-transparent px-3 text-xs font-mono font-bold text-[#141D38] focus:outline-none min-w-0"
                  />
                  <span className="px-3 text-xs font-mono text-[#6E768A] bg-[#F3EFE6] h-full flex items-center border-l border-[#E2D9C6] shrink-0">
                    .zivanahub.com
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#141D38] mb-1">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCountry(next);
                      const found = COUNTRIES.find((c) => c.name === next);
                      if (found) setCurrency(found.currency);
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-xs font-semibold text-[#141D38]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#141D38] mb-1">
                    Payout Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) =>
                      setCurrency(e.target.value as 'NGN' | 'USD' | 'GHS' | 'KES')
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] text-xs font-semibold text-[#141D38]"
                  >
                    <option value="NGN">NGN (₦)</option>
                    <option value="USD">USD ($)</option>
                    <option value="GHS">GHS (₵)</option>
                    <option value="KES">KES (KSh)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOnboardingSubmit}
                disabled={busy || storeHandle.trim().length < 2}
                className="w-full h-11 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Creating Studio...' : 'Launch My Studio'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
