'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Heart,
  Lock,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, resolveAssetUrl } from '@/lib/api';

interface CreatorSupportInfo {
  creator: {
    fullName: string;
    studioName: string;
    storeBio?: string;
    storeLogoUrl?: string | null;
    handle: string;
  };
}

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000, 25000];

export default function DedicatedFanSupportPage() {
  const params = useParams<{ handle: string }>();
  const handle = params?.handle || 'kemi';

  const [info, setInfo] = useState<CreatorSupportInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [amountInput, setAmountInput] = useState('5000');
  const amount = Number(amountInput) || 0;
  const [anonymous, setAnonymous] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentRef, setSentRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<CreatorSupportInfo>(`/storefront/${encodeURIComponent(handle)}`)
      .then((res) => setInfo(res))
      .catch(() => setError(`Creator "${handle}" not found.`));
  }, [handle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        mode: 'paystack_redirect' | 'instant_verified';
        reference: string;
        authorizationUrl?: string;
      }>(`/storefront/${encodeURIComponent(handle)}/tip`, {
        method: 'POST',
        body: JSON.stringify({
          amountNgn: amount,
          supporterName: anonymous ? 'Anonymous Fan' : name || 'Anonymous Fan',
          supporterEmail: email,
          anonymous,
          message,
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      setSentRef(res.reference);
    } catch (err: any) {
      alert(err?.message || 'Could not process Fan Support payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyShareLink = async () => {
    if (typeof window === 'undefined') return;
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-2xl bg-white border border-[#E7E4DA] p-8 space-y-4">
          <h1 className="ed-serif text-2xl font-extrabold text-[#0B1628]">Creator not found</h1>
          <p className="text-sm text-[#475569]">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B1628] text-white text-xs font-bold"
          >
            Back to ZivanaHub
          </Link>
        </div>
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center text-sm text-[#475569]">
        Loading Fan Support page...
      </div>
    );
  }

  const logoUrl = resolveAssetUrl(info.creator.storeLogoUrl);

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1628] flex flex-col">
      {/* Clean Minimal Topbar */}
      <header className="sticky top-0 z-20 bg-[#FAF8F3]/90 backdrop-blur-md border-b border-[#E7E4DA]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/images/zivanahub-icon.png"
              alt="ZivanaHub"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <span className="text-sm font-extrabold tracking-tight text-[#0B1628]">
              Zivana<span className="text-[#0D9488]">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/${handle}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DFDCD1] hover:border-[#0B1628] text-xs font-semibold text-[#0B1628] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Visit Storefront
            </Link>
            <button
              type="button"
              onClick={copyShareLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DFDCD1] hover:border-[#0B1628] text-xs font-semibold text-[#0B1628] cursor-pointer transition"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#0D9488]" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              {copied ? 'Copied' : 'Share'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Craft Editorial Support Layout */}
      <main className="flex-1 flex items-center py-10 sm:py-16 px-5 sm:px-8">
        <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Creator Story & Trust */}
          <div className="lg:col-span-5 space-y-6 lg:pt-2">
            <div className="flex items-center gap-4">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={info.creator.studioName}
                  className="h-16 w-16 rounded-2xl object-cover border border-[#E5E2D9] shrink-0"
                />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-[#0B1628] text-white font-extrabold text-2xl flex items-center justify-center shrink-0">
                  {info.creator.studioName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                  <BadgeCheck className="h-4 w-4" /> Verified ZivanaHub Creator
                </div>
                <p className="text-sm font-bold text-[#0B1628] mt-0.5">{info.creator.fullName}</p>
                <p className="text-xs font-mono text-[#64748B]">zivanahub.com/{handle}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="ed-serif text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
                Support{' '}
                <span className="ed-dash-accent">{info.creator.studioName}.</span>
              </h1>
              <p className="text-[15px] text-[#334155] leading-relaxed">
                {info.creator.storeBio ||
                  `Send direct appreciation to ${info.creator.fullName} to help keep their work, guides, and community thriving.`}
              </p>
            </div>

            {/* Clean Reassurance List */}
            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Direct Creator Support
              </p>
              <ul className="space-y-2.5 text-[13px] text-[#1E293B]">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Goes directly to {info.creator.studioName}&apos;s payout balance</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Pay with Card, Bank Transfer, or USSD via Paystack</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Optional personal note delivered straight to the creator</span>
                </li>
              </ul>
            </div>

            <Link
              href={`/${handle}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1628] hover:text-[#0D9488] transition"
            >
              Browse {info.creator.studioName}&apos;s digital products{' '}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Right Column: Clean Tip Checkout Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 sm:p-8 shadow-[0_14px_38px_-24px_rgba(11,22,40,0.2)]">
              {sentRef ? (
                <div className="py-8 text-center space-y-4">
                  <span className="h-12 w-12 rounded-2xl bg-[#E6F8F5] text-[#0D9488] inline-flex items-center justify-center mx-auto">
                    <Check className="h-6 w-6" />
                  </span>
                  <div className="space-y-1.5">
                    <h2 className="ed-serif text-2xl font-extrabold text-[#0B1628]">
                      Thank you for your support!
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Your appreciation for <strong className="text-[#0B1628]">{info.creator.studioName}</strong>{' '}
                      has been recorded under reference{' '}
                      <strong className="font-mono text-[#0B1628]">{sentRef}</strong>.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href={`/${handle}`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B1628] text-white text-xs font-bold"
                    >
                      Explore {info.creator.studioName} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setSentRef(null);
                        setMessage('');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-[#DFDCD1] text-xs font-bold text-[#0B1628] cursor-pointer"
                    >
                      Send another tip
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="pb-4 border-b border-[#F0EDE5] flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[#0B1628]">Send Fan Support</h2>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Choose a preset or enter any custom amount in NGN
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F2F0EA] text-xs font-bold text-[#0B1628]">
                      <Heart className="h-3.5 w-3.5 text-[#0D9488]" /> Fan Support
                    </span>
                  </div>

                  {/* Preset Amount Selector */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setAmountInput(String(amt))}
                          className={`h-10 rounded-xl text-xs font-bold font-mono border cursor-pointer transition ${
                            amount === amt
                              ? 'bg-[#0B1628] text-white border-[#0B1628]'
                              : 'bg-[#FAF9F6] text-[#0B1628] border-[#DFDCD1] hover:border-[#0B1628]'
                          }`}
                        >
                          ₦{amt.toLocaleString()}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#64748B] mb-1.5">
                        Or enter a custom amount (min ₦200)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-[#475569]">
                          ₦
                        </span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={200}
                          required
                          value={amountInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setAmountInput('');
                              return;
                            }
                            setAmountInput(raw.replace(/^0+(?=\d)/, ''));
                          }}
                          placeholder="Enter custom amount"
                          className="w-full h-12 pl-9 pr-16 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-base font-bold text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#64748B]">
                          NGN
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Anonymous Switch */}
                  <label className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] cursor-pointer">
                    <div>
                      <span className="text-xs font-bold text-[#0B1628] block">
                        Send anonymously
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        Hide your name from the creator&apos;s supporter feed
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={(e) => setAnonymous(e.target.checked)}
                      className="h-4 w-4 accent-[#0B1628] cursor-pointer"
                    />
                  </label>

                  {/* Supporter Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {!anonymous && (
                      <div>
                        <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                          Your name
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Chidi Obi"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
                        />
                      </div>
                    )}
                    <div className={anonymous ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                        Email address{' '}
                        {anonymous && (
                          <span className="font-normal text-[#64748B]">(Optional)</span>
                        )}
                      </label>
                      <input
                        type="email"
                        required={!anonymous}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="chidi@email.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                      Message for {info.creator.fullName}{' '}
                      <span className="font-normal text-[#64748B]">(Optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Love your work, keep shipping!"
                      className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                  >
                    <Heart className="h-4 w-4 text-[#5EEAD4]" />
                    {submitting
                      ? 'Opening Paystack...'
                      : `Send ₦${Number(amount || 0).toLocaleString()} Fan Support`}
                    {!submitting && <ArrowRight className="h-4 w-4" />}
                  </button>

                  <div className="pt-1 flex items-center justify-center gap-4 text-[11.5px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3 text-[#0D9488]" /> Secured by Paystack
                    </span>
                    <span>&middot;</span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3 text-[#0D9488]" /> Powered by ZivanaHub
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
