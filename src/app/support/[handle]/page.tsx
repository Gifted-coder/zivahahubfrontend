'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Check, Copy, Heart, Lock, Share2 } from 'lucide-react';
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

export default function DedicatedFanSupportPage() {
  const params = useParams<{ handle: string }>();
  const handle = params?.handle || 'kemi';

  const [info, setInfo] = useState<CreatorSupportInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState(2500);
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
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-xl font-extrabold text-[#001F3F]">Creator Not Found</h1>
          <p className="text-xs text-[#64686F]">{error}</p>
          <Link
            href="/"
            className="inline-block px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
          >
            Back to ZivanaHub
          </Link>
        </div>
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs text-[#64686F]">
        Loading Fan Support page...
      </div>
    );
  }

  const logoUrl = resolveAssetUrl(info.creator.storeLogoUrl);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href={`/${handle}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525D73] hover:text-[#001F3F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Visit Storefront
          </Link>
          <button
            type="button"
            onClick={copyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#DFDCD1] text-xs font-bold text-[#001F3F] cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#0F766E]" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? 'Link Copied!' : 'Share Link'}
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-[#E5E2D9] shadow-xl p-6 sm:p-7 space-y-5">
          {/* Creator Header */}
          <div className="text-center space-y-2.5">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={info.creator.studioName}
                className="h-16 w-16 rounded-2xl object-cover mx-auto border border-[#E5E2D9]"
              />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-[#001F3F] text-white font-extrabold text-xl flex items-center justify-center mx-auto">
                {info.creator.studioName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF1E8] text-[#D97736] text-[11px] font-bold">
                <Heart className="h-3 w-3 fill-[#D97736]" /> Fan Support
              </span>
              <h1 className="text-xl font-extrabold text-[#001F3F] mt-2">
                Support {info.creator.studioName}
              </h1>
              <p className="text-xs text-[#64686F] mt-1">
                {info.creator.storeBio || `Send direct appreciation to ${info.creator.fullName}.`}
              </p>
            </div>
          </div>

          {sentRef ? (
            <div className="rounded-2xl bg-[#E6F8F5] border border-[#B5E8DF] p-5 text-center space-y-2">
              <Check className="h-8 w-8 text-[#0F766E] mx-auto" />
              <p className="text-sm font-extrabold text-[#0F766E]">Thank you for your support!</p>
              <p className="text-xs text-[#4B5563]">
                Reference <strong className="font-mono">{sentRef}</strong> has been recorded.
              </p>
              <Link
                href={`/${handle}`}
                className="inline-block mt-2 px-5 py-2 rounded-full bg-[#001F3F] text-white text-xs font-bold"
              >
                Explore {info.creator.studioName}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#001F3F] mb-2">
                  Choose an amount (NGN)
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2.5">
                  {[1000, 2500, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt)}
                      className={`h-9 rounded-xl text-xs font-extrabold font-mono border cursor-pointer transition ${
                        amount === amt
                          ? 'bg-[#001F3F] text-white border-[#001F3F]'
                          : 'bg-[#FAF8F3] text-[#141D38] border-[#DFDCD1] hover:border-[#001F3F]'
                      }`}
                    >
                      ₦{amt.toLocaleString()}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={200}
                  required
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] font-mono text-sm font-bold focus:outline-none focus:border-[#001F3F]"
                />
              </div>

              <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] cursor-pointer">
                <span className="text-xs font-bold text-[#141D38]">Send anonymously</span>
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="h-4 w-4 accent-[#001F3F] cursor-pointer"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!anonymous && (
                  <div>
                    <label className="block text-xs font-bold text-[#141D38] mb-1">Your name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Chidi Obi"
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs"
                    />
                  </div>
                )}
                <div className={anonymous ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-bold text-[#141D38] mb-1">
                    Email {anonymous && <span className="font-normal text-[#8C9098]">(Optional)</span>}
                  </label>
                  <input
                    type="email"
                    required={!anonymous}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="chidi@email.com"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#141D38] mb-1">
                  Message for {info.creator.fullName}{' '}
                  <span className="font-normal text-[#8C9098]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Love your work, keep shipping!"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
              >
                <Heart className="h-4 w-4 text-[#F5C542] fill-[#F5C542]" />
                {submitting
                  ? 'Opening Paystack...'
                  : `Send ₦${Number(amount || 0).toLocaleString()} Fan Support`}
              </button>

              <p className="text-[11px] text-center text-[#8C9098] inline-flex items-center justify-center gap-1 w-full">
                <Lock className="h-3 w-3" /> Secured by Paystack · Powered by ZivanaHub
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
