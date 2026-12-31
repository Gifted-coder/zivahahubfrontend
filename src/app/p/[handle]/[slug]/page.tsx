'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, formatMoney, resolveAssetUrl } from '@/lib/api';

interface SalesPageData {
  currency: CurrencyCode;
  paystackLive: boolean;
  creator: {
    fullName: string;
    studioName: string;
    handle: string;
    storeLogoUrl?: string | null;
    passFeeToCustomer?: boolean;
  };
  product: {
    id: string;
    title: string;
    slug: string;
    format: string;
    category: string;
    priceNgn: number;
    price: number;
    salesCount: number;
    deliveryType: string;
    description: string;
    coverUrl: string | null;
  };
  salesPage: {
    headline: string;
    subheadline: string;
    ctaLabel: string;
    guaranteeText: string;
    countdownEndsAt: string | null;
    benefits: string[];
    testimonials: { name: string; role: string; quote: string }[];
    faqs: { q: string; a: string }[];
  };
}

export default function PublicSalesFunnelPage() {
  const params = useParams<{ handle: string; slug: string }>();
  const handle = params?.handle || 'kemi';
  const slug = params?.slug || '';

  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [data, setData] = useState<SalesPageData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [timeLeft, setTimeLeft] = useState<string | null>(null);

  // Checkout Modal State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    if (!slug) return;
    try {
      setError(null);
      const res = await apiFetch<SalesPageData>(
        `/storefront/${encodeURIComponent(handle)}/sales-page/${encodeURIComponent(slug)}?currency=${currency}`,
      );
      setData(res);
    } catch {
      setError('This sales page could not be found.');
    }
  }, [handle, slug, currency]);

  useEffect(() => {
    load();
  }, [load]);

  // Live Countdown Timer
  useEffect(() => {
    const end = data?.salesPage?.countdownEndsAt;
    if (!end) {
      setTimeLeft(null);
      return;
    }
    const tick = () => {
      const diff = new Date(end).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Offer ending soon');
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${d}d : ${String(h).padStart(2, '0')}h : ${String(m).padStart(2, '0')}m : ${String(s).padStart(2, '0')}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data?.salesPage?.countdownEndsAt]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setPaying(true);
    try {
      const res = await apiFetch<{
        mode: string;
        reference: string;
        authorizationUrl?: string;
        accessUrl?: string;
      }>(`/storefront/${encodeURIComponent(handle)}/checkout`, {
        method: 'POST',
        body: JSON.stringify({
          productId: data.product.id,
          customerName: buyerName,
          customerEmail: buyerEmail,
          currency,
          couponCode: couponCode.trim() || undefined,
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      window.location.href = `/payment/verify?reference=${encodeURIComponent(res.reference)}`;
    } catch (err: any) {
      alert(err?.message || 'Checkout failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="text-xl font-extrabold text-[#001F3F]">Sales Page Not Found</h1>
          <p className="text-xs text-[#64686F]">{error}</p>
          <Link
            href={`/${handle}`}
            className="inline-block px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
          >
            Visit Storefront
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs text-[#64686F]">
        Loading sales page...
      </div>
    );
  }

  const coverUrl = resolveAssetUrl(data.product.coverUrl);
  const feeAmt = data.creator.passFeeToCustomer
    ? Number((data.product.price * 0.05).toFixed(2))
    : 0;
  const totalDue = Number((data.product.price + feeAmt).toFixed(2));

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D]">
      {/* Optional Live Countdown Urgency Bar */}
      {timeLeft && (
        <div className="bg-[#D97736] text-white py-2.5 px-4 text-center text-xs font-extrabold flex items-center justify-center gap-2">
          <Clock className="h-3.5 w-3.5" />
          <span>Special launch pricing ends in:</span>
          <span className="font-mono bg-black/20 px-2.5 py-0.5 rounded-full">{timeLeft}</span>
        </div>
      )}

      {/* Minimal Top Bar */}
      <header className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href={`/${handle}`} className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-xl bg-[#001F3F] text-white font-extrabold text-xs flex items-center justify-center">
            {data.creator.studioName.slice(0, 1).toUpperCase()}
          </span>
          <span className="text-sm font-extrabold text-[#001F3F]">{data.creator.studioName}</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="h-9 px-3 rounded-full bg-white border border-[#DFDCD1] text-xs font-bold text-[#001F3F] cursor-pointer"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>
                {CURRENCIES[c].flag} {c}
              </option>
            ))}
          </select>
          <button
            onClick={() => setCheckoutOpen(true)}
            className="px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-extrabold cursor-pointer"
          >
            Buy · {formatMoney(data.product.price, currency)}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[#D97736]" />
            {data.product.format} · {data.product.deliveryType}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#001F3F] leading-[1.1]">
            {data.salesPage.headline}
          </h1>
          <p className="text-sm sm:text-base text-[#525D73] leading-relaxed">
            {data.salesPage.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => setCheckoutOpen(true)}
              className="h-13 px-8 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-extrabold inline-flex items-center gap-2 shadow-lg cursor-pointer transition"
            >
              {data.salesPage.ctaLabel} — {formatMoney(data.product.price, currency)}
              <ArrowRight className="h-4 w-4" />
            </button>
            <span className="text-xs text-[#64686F] font-semibold">
              {data.product.salesCount}+ verified buyers
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-white border border-[#E5E2D9] p-4 shadow-xl">
            {coverUrl ? (
              <img
                src={coverUrl}
                alt={data.product.title}
                className="w-full aspect-[4/3] object-cover rounded-2xl"
              />
            ) : (
              <div className="w-full aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#001F3F] to-[#133B66] flex flex-col items-center justify-center p-6 text-center text-white">
                <p className="text-xs font-mono uppercase tracking-widest text-[#7AE5D8]">
                  {data.product.format}
                </p>
                <p className="text-xl font-extrabold mt-2">{data.product.title}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* What You'll Get */}
      <section className="bg-white border-y border-[#E7E4DA] py-16 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#001F3F]">
            Everything included when you join today
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.salesPage.benefits.map((b, i) => (
              <div
                key={i}
                className="rounded-2xl bg-[#F7F6F2] border border-[#E5E2D9] p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="h-5 w-5 text-[#0F766E] shrink-0 mt-0.5" />
                <p className="text-sm font-semibold text-[#16191D]">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-5xl mx-auto py-16 px-5 sm:px-8 space-y-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#001F3F]">
          What verified buyers are saying
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.salesPage.testimonials.map((t, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white border border-[#E5E2D9] p-6 space-y-3 shadow-xs"
            >
              <div className="flex gap-1 text-[#D97736]">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="h-4 w-4 fill-[#D97736]" />
                ))}
              </div>
              <p className="text-sm text-[#16191D] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-xs font-bold text-[#001F3F]">
                {t.name} <span className="font-normal text-[#64686F]">· {t.role}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white border-t border-[#E7E4DA] py-16 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl font-extrabold text-center text-[#001F3F]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {data.salesPage.faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[#E5E2D9] bg-[#F7F6F2] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-bold text-[#001F3F] cursor-pointer"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-[#525D73] leading-relaxed">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Guarantee + Final CTA */}
          <div className="mt-10 rounded-3xl bg-[#001F3F] text-white p-8 text-center space-y-4 shadow-xl">
            <ShieldCheck className="h-10 w-10 text-[#F4A261] mx-auto" />
            <p className="text-sm font-semibold text-slate-200 max-w-lg mx-auto">
              {data.salesPage.guaranteeText}
            </p>
            <button
              onClick={() => setCheckoutOpen(true)}
              className="px-8 py-3.5 rounded-full bg-[#D97736] hover:bg-[#B85F24] text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              {data.salesPage.ctaLabel} · {formatMoney(data.product.price, currency)}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCheckoutOpen(false)}
        >
          <form
            onSubmit={handleCheckout}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white border border-[#E5E2D9] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#001F3F]">Complete your order</h3>
                <p className="text-xs text-[#64686F] mt-0.5">{data.product.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="h-8 w-8 rounded-full bg-[#F7F6F2] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#001F3F] mb-1">Full name</label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="e.g. Amara Okafor"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F7F6F2] border border-[#DFDCD1] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#001F3F] mb-1">
                Email address (for instant delivery)
              </label>
              <input
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="amara@email.com"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F7F6F2] border border-[#DFDCD1] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#001F3F] mb-1">
                Promo code <span className="font-normal text-[#8C9098]">(Optional)</span>
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. LAUNCH20"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F7F6F2] border border-[#DFDCD1] font-mono text-xs uppercase"
              />
            </div>

            <div className="rounded-xl bg-[#F7F6F2] p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64686F]">Product price</span>
                <span className="font-mono font-bold text-[#001F3F]">
                  {formatMoney(data.product.price, currency)}
                </span>
              </div>
              {feeAmt > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#64686F]">Transaction fee (5%)</span>
                  <span className="font-mono font-semibold text-[#001F3F]">
                    +{formatMoney(feeAmt, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-[#E5E2D9] text-sm font-extrabold text-[#001F3F]">
                <span>Total due</span>
                <span className="font-mono">{formatMoney(totalDue, currency)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={paying}
              className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-[#F4A261]" />
              {paying ? 'Opening Checkout...' : `Pay ${formatMoney(totalDue, currency)}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
