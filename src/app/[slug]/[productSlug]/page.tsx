'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  Lock,
  Share2,
  Star,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, estimateGatewayFee, formatMoney, resolveAssetUrl } from '@/lib/api';

interface ProductPageData {
  currency: CurrencyCode;
  activePaymentGateway?: 'paystack' | 'bachs';
  passGatewayFeeToBuyer?: boolean;
  creator: {
    fullName: string;
    studioName: string;
    storeBio?: string;
    storeLogoUrl?: string | null;
    handle: string;
  };
  product: {
    id: string;
    title: string;
    slug: string;
    format: string;
    category: string;
    priceNgn: number;
    listingCurrency?: CurrencyCode;
    listingPrice?: number;
    price: number;
    salesCount: number;
    deliveryType: string;
    description: string;
    coverUrl: string | null;
    pwyw: boolean;
    preOrder: boolean;
    launchDate: string | null;
    allowInstallments?: boolean;
    maxInstallments?: number;
    installmentInterval?: string;
    ratingAvg: number | null;
    reviewCount: number;
    waitlistCount: number;
  };
  reviews: {
    id: string;
    buyerName: string;
    rating: number;
    comment: string;
    verified: boolean;
    createdAt: string;
  }[];
}

function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= Math.round(value) ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#CBD5E1]'
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string; productSlug: string }>();
  const handle = params?.slug || '';
  const productSlug = params?.productSlug || '';

  const [data, setData] = useState<ProductPageData | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  // Checkout
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [selectedInstallments, setSelectedInstallments] = useState<number>(1);
  const [questionText, setQuestionText] = useState('');
  const [questionEmail, setQuestionEmail] = useState('');
  const [askingQ, setAskingQ] = useState(false);
  const [questionSentMsg, setQuestionSentMsg] = useState<string | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [buying, setBuying] = useState(false);
  const [accessUrl, setAccessUrl] = useState<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);

  // Waitlist
  const [wlName, setWlName] = useState('');
  const [wlEmail, setWlEmail] = useState('');
  const [wlDone, setWlDone] = useState(false);
  const [wlBusy, setWlBusy] = useState(false);

  // Review
  const [rvEmail, setRvEmail] = useState('');
  const [rvRef, setRvRef] = useState('');
  const [rvRating, setRvRating] = useState(5);
  const [rvComment, setRvComment] = useState('');
  const [rvBusy, setRvBusy] = useState(false);
  const [rvMsg, setRvMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const qs = selectedCurrency ? `?currency=${encodeURIComponent(selectedCurrency)}` : '';
      const res = await apiFetch<ProductPageData>(
        `/storefront/${encodeURIComponent(handle)}/product/${encodeURIComponent(productSlug)}${qs}`,
      );
      setData(res);
      setCustomAmount(String(res.product.priceNgn));
    } catch {
      setNotFound(true);
    }
  }, [handle, productSlug, selectedCurrency]);

  useEffect(() => {
    if (handle && productSlug) load();
  }, [handle, productSlug, load]);

  useEffect(() => {
    if (!handle || !data?.product?.id) return;
    apiFetch(`/storefront/${encodeURIComponent(handle)}/view`, {
      method: 'POST',
      body: JSON.stringify({
        productId: data.product.id,
        path: `/${handle}/${data.product.slug}`,
      }),
    }).catch(() => {});
  }, [handle, data?.product?.id, data?.product?.slug]);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setBuying(true);
    try {
      const amount = Number(customAmount);
      const res = await apiFetch<{
        mode?: string;
        reference?: string;
        authorizationUrl?: string;
        accessUrl?: string;
      }>(`/storefront/${encodeURIComponent(handle)}/checkout`, {
        method: 'POST',
        body: JSON.stringify({
          productId: data.product.id,
          customerName: buyerName,
          customerEmail: buyerEmail,
          currency: activeCurrency,
          ...(data.product.format?.toLowerCase().includes('physical')
            ? { shippingAddress: shippingAddress.trim(), buyerPhone: buyerPhone.trim() }
            : {}),
          ...(data.product.allowInstallments && selectedInstallments >= 2
            ? { installments: selectedInstallments }
            : {}),
          ...(data.product.pwyw && Number.isFinite(amount) ? { customAmountNgn: amount } : {}),
        }),
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      setOrderRef(res.reference || null);
      setAccessUrl(res.accessUrl || null);
    } catch (err: any) {
      alert(err?.message || 'Checkout failed. Please try again.');
    } finally {
      setBuying(false);
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim() || questionText.trim().length < 4) return;
    setAskingQ(true);
    setQuestionSentMsg(null);
    try {
      const res = await apiFetch<{ message?: string }>(
        `/storefront/${encodeURIComponent(handle)}/products/${encodeURIComponent(productSlug)}/question`,
        {
          method: 'POST',
          body: JSON.stringify({
            question: questionText.trim(),
            buyerEmail: questionEmail.trim() || undefined,
          }),
        },
      );
      setQuestionText('');
      setQuestionSentMsg(res.message || 'Question sent to creator!');
    } catch (err: any) {
      setQuestionSentMsg(err?.message || 'Could not send question.');
    } finally {
      setAskingQ(false);
    }
  };

  const handleWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setWlBusy(true);
    try {
      await apiFetch(`/storefront/${encodeURIComponent(handle)}/waitlist`, {
        method: 'POST',
        body: JSON.stringify({ productId: data.product.id, name: wlName, email: wlEmail }),
      });
      setWlDone(true);
      load();
    } catch (err: any) {
      alert(err?.message || 'Could not join the waitlist.');
    } finally {
      setWlBusy(false);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setRvBusy(true);
    setRvMsg(null);
    try {
      await apiFetch(`/storefront/${encodeURIComponent(handle)}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          productId: data.product.id,
          saleReference: rvRef,
          buyerEmail: rvEmail,
          rating: rvRating,
          comment: rvComment,
        }),
      });
      setRvMsg({ ok: true, text: 'Thanks! Your verified review is now live.' });
      setRvComment('');
      load();
    } catch (err: any) {
      setRvMsg({ ok: false, text: err?.message || 'Could not submit review.' });
    } finally {
      setRvBusy(false);
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-white border border-[#E7E4DA] p-8 text-center space-y-4">
          <h1 className="ed-serif text-2xl font-extrabold text-[#0B1628]">Product not found</h1>
          <p className="text-sm text-[#475569]">
            This product link may have moved or isn&apos;t published yet.
          </p>
          <Link
            href={handle ? `/${handle}` : '/'}
            className="inline-flex px-5 py-2.5 rounded-xl bg-[#0B1628] text-white text-xs font-bold"
          >
            Visit storefront
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center text-sm text-[#475569]">
        Loading product...
      </div>
    );
  }

  const { product, creator, reviews } = data;
  const activeCurrency: CurrencyCode = selectedCurrency || data.currency || product.listingCurrency || 'NGN';
  const cover = resolveAssetUrl(product.coverUrl);
  const minAmount = product.priceNgn;
  const unitPrice = product.price ?? product.priceNgn;
  const priceLabel = product.priceNgn <= 0 ? 'Free' : formatMoney(unitPrice, activeCurrency);
  const effectiveGw: 'paystack' | 'bachs' =
    data.activePaymentGateway === 'bachs' || activeCurrency !== 'NGN' ? 'bachs' : 'paystack';
  const dueBaseAmount =
    product.allowInstallments && selectedInstallments >= 2
      ? Number((unitPrice / selectedInstallments).toFixed(2))
      : unitPrice;
  const { gatewayFee: processingFeeAmt, totalDue } =
    data.passGatewayFeeToBuyer !== false && dueBaseAmount > 0
      ? estimateGatewayFee(dueBaseAmount, activeCurrency, effectiveGw)
      : { gatewayFee: 0, totalDue: dueBaseAmount };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1628]">
      <header className="sticky top-0 z-20 bg-[#FAF8F3]/90 backdrop-blur-md border-b border-[#E7E4DA]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-3">
          <Link
            href={`/${handle}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B1628]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {creator.studioName}
          </Link>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-[#DFDCD1] text-xs font-bold text-[#0B1628]">
              <span>{CURRENCIES[activeCurrency]?.flag}</span>
              <select
                value={activeCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
                aria-label="Product currency"
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#DFDCD1] hover:border-[#0B1628] text-xs font-semibold cursor-pointer transition"
            >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#0D9488]" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copied ? 'Link copied' : 'Share'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: product story */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0B1628] border border-[#E7E4DA] flex items-center justify-center">
              {cover ? (
                <img src={cover} alt={product.title} className="h-full w-full object-cover" />
              ) : (
                <span className="ed-serif text-5xl font-extrabold text-white/90">
                  {product.title.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-md bg-[#F2F0EA] border border-[#E5E2D9]">
                  {product.format}
                </span>
                {product.preOrder && (
                  <span className="px-2.5 py-1 rounded-md bg-[#FEF3C7] text-[#B45309]">
                    Upcoming{product.launchDate ? ` · ${product.launchDate}` : ''}
                  </span>
                )}
                {product.pwyw && (
                  <span className="px-2.5 py-1 rounded-md bg-[#E6F8F5] text-[#0D9488]">
                    Pay what you want
                  </span>
                )}
              </div>

              <h1 className="ed-serif text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
                {product.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-sm text-[#475569]">
                {product.ratingAvg !== null ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Stars value={product.ratingAvg} />
                    <strong className="text-[#0B1628]">{product.ratingAvg}</strong>
                    <span>({product.reviewCount} verified)</span>
                  </span>
                ) : (
                  <span>No reviews yet</span>
                )}
                <span>&middot;</span>
                <span>{product.salesCount} sold</span>
              </div>

              {/* Rich long-form product description (headings, bold, bullet points) */}
              <div className="space-y-3 text-[15px] text-[#334155] leading-relaxed pt-1">
                {(product.description || '')
                  .split(/\n{2,}/)
                  .map((block, bIdx) => {
                    const lines = block
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean);
                    if (lines.length === 0) return null;

                    const isBulletBlock = lines.every((l) => /^([-•*]|\d+\.)\s+/.test(l));
                    if (isBulletBlock) {
                      return (
                        <ul key={bIdx} className="list-disc pl-5 space-y-1.5 text-[14.5px] text-[#334155]">
                          {lines.map((l, lIdx) => (
                            <li key={lIdx}>{l.replace(/^([-•*]|\d+\.)\s+/, '')}</li>
                          ))}
                        </ul>
                      );
                    }

                    if (lines.length === 1 && lines[0] === '---') {
                      return <hr key={bIdx} className="border-[#E7E4DA] my-2" />;
                    }

                    if (lines.length === 1 && (/^#{1,3}\s+/.test(lines[0]) || /^Step\s+\d+[:.-]/i.test(lines[0]) || (lines[0].length < 52 && !lines[0].endsWith('.')))) {
                      return (
                        <h3 key={bIdx} className="text-[16px] font-extrabold text-[#0B1628] pt-2">
                          {lines[0].replace(/^#{1,3}\s+/, '')}
                        </h3>
                      );
                    }

                    return (
                      <p key={bIdx} className="whitespace-pre-line">
                        {block}
                      </p>
                    );
                  })}
              </div>

              {/* Questions about this product? + Lost download link */}
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E7E4DA] p-5 space-y-3 mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#0B1628]">
                    Questions about this product?
                  </p>
                  <Link
                    href="/library"
                    className="text-xs font-bold text-[#0D9488] hover:underline"
                  >
                    Lost your download link?
                  </Link>
                </div>
                <form onSubmit={handleAskQuestion} className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      minLength={4}
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="Ask about format, file size, access, or refund policy..."
                      className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#DFDCD1] text-xs text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                    />
                    <button
                      type="submit"
                      disabled={askingQ || questionText.trim().length < 4}
                      className="h-10 px-4 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {askingQ ? 'Sending...' : 'Ask'}
                    </button>
                  </div>
                  <input
                    type="email"
                    value={questionEmail}
                    onChange={(e) => setQuestionEmail(e.target.value)}
                    placeholder="Your email so the creator can reply (optional)"
                    className="w-full h-9 px-3.5 rounded-xl bg-white border border-[#DFDCD1] text-xs text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                  />
                </form>
                {questionSentMsg && (
                  <p className="text-xs font-bold text-[#0F766E]">{questionSentMsg}</p>
                )}
                <p className="text-[11px] text-[#64748B]">
                  Instant email delivery &middot; Link recovery available anytime in My Purchases.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-5 flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#0B1628] text-white font-bold flex items-center justify-center shrink-0">
                {creator.studioName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold inline-flex items-center gap-1.5">
                  {creator.studioName} <BadgeCheck className="h-4 w-4 text-[#0D9488]" />
                </p>
                <p className="text-xs text-[#475569]">by {creator.fullName}</p>
              </div>
              <Link
                href={`/${handle}`}
                className="ml-auto text-xs font-bold hover:text-[#0D9488] inline-flex items-center gap-1"
              >
                Storefront <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: buy / waitlist */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-5 shadow-[0_14px_38px_-24px_rgba(11,22,40,0.2)]">
              {accessUrl || orderRef ? (
                <div className="text-center space-y-3 py-4">
                  <span className="h-12 w-12 rounded-2xl bg-[#E6F8F5] text-[#0D9488] inline-flex items-center justify-center">
                    <Check className="h-6 w-6" />
                  </span>
                  <h2 className="ed-serif text-xl font-extrabold">You&apos;re in.</h2>
                  {orderRef && (
                    <p className="text-xs text-[#475569]">
                      Order reference <strong className="font-mono text-[#0B1628]">{orderRef}</strong>
                    </p>
                  )}
                  {accessUrl && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <a
                        href={accessUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B1628] text-white text-xs font-bold"
                      >
                        Download PDF <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`${accessUrl}${accessUrl.includes('?') ? '&' : '?'}inline=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white border border-[#DFDCD1] hover:border-[#0B1628] text-[#0B1628] text-xs font-bold"
                      >
                        Read Online →
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleBuy} className="space-y-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      {product.pwyw ? 'Minimum price' : 'Price'}
                    </p>
                    <p className="text-3xl font-extrabold font-mono mt-0.5">{priceLabel}</p>
                  </div>

                  {product.pwyw && (
                    <div>
                      <label className="block text-xs font-bold mb-1.5">
                        Choose your amount (min {formatMoney(minAmount, 'NGN')})
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-[#475569]">
                          ₦
                        </span>
                        <input
                          type="number"
                          min={minAmount}
                          required
                          value={customAmount}
                          onChange={(e) => setCustomAmount(e.target.value)}
                          className="w-full h-11 pl-8 pr-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-sm font-bold focus:outline-none focus:border-[#0B1628]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <input
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                    />
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="Email for your receipt & access"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                    />
                    {product.format?.toLowerCase().includes('physical') && (
                      <>
                        <input
                          type="tel"
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="Phone number for courier delivery"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                        />
                        <textarea
                          rows={2}
                          required
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="Full delivery address (Street, City, State)"
                          className="w-full p-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                        />
                      </>
                    )}
                    {product.allowInstallments && product.priceNgn > 0 && (
                      <div className="rounded-xl bg-[#F0F7F6] border border-[#CBEAD9] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                            Payment Plan
                          </span>
                          <span className="text-[11px] font-bold text-[#0F766E]">
                            Pay as you go
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedInstallments(1)}
                            className={`px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                              selectedInstallments === 1
                                ? 'bg-[#001F3F] text-white border-[#001F3F]'
                                : 'bg-white text-[#141D38] border-[#DFDCD1]'
                            }`}
                          >
                            Pay in Full
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedInstallments(Math.min(product.maxInstallments || 3, 3))
                            }
                            className={`px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                              selectedInstallments >= 2
                                ? 'bg-[#001F3F] text-white border-[#001F3F]'
                                : 'bg-white text-[#141D38] border-[#DFDCD1]'
                            }`}
                          >
                            Split in Instalments
                          </button>
                        </div>
                        {selectedInstallments >= 2 && (
                          <div className="space-y-1.5 pt-1">
                            <label className="block text-[11px] font-semibold text-[#141D38]">
                              Number of {product.installmentInterval || 'monthly'} instalments:
                            </label>
                            <select
                              value={selectedInstallments}
                              onChange={(e) => setSelectedInstallments(Number(e.target.value))}
                              className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#CBEAD9] text-xs font-bold text-[#0B1628]"
                            >
                              {Array.from(
                                { length: Math.max(1, (product.maxInstallments || 3) - 1) },
                                (_, i) => i + 2,
                              ).map((n) => (
                                <option key={n} value={n}>
                                  {n} instalments · ₦{Math.ceil(product.priceNgn / n).toLocaleString()} each
                                </option>
                              ))}
                            </select>
                            <p className="text-[11px] text-[#0F766E] font-semibold">
                              Due today: ₦{Math.ceil(product.priceNgn / selectedInstallments).toLocaleString()} (1 of {selectedInstallments})
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {dueBaseAmount > 0 && (
                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] p-3.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-[#64748B]">
                        <span>
                          {selectedInstallments >= 2
                            ? `Instalment 1 of ${selectedInstallments}`
                            : 'Item price'}
                        </span>
                        <span className="font-mono font-semibold text-[#0B1628]">
                          {formatMoney(dueBaseAmount, activeCurrency)}
                        </span>
                      </div>
                      {processingFeeAmt > 0 && (
                        <div className="flex items-center justify-between text-[#64748B]">
                          <span>Processing fee</span>
                          <span className="font-mono font-semibold text-[#0B1628]">
                            +{formatMoney(processingFeeAmt, activeCurrency)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-1.5 border-t border-[#E7E4DA] text-sm">
                        <span className="font-bold text-[#0B1628]">Total due</span>
                        <span className="font-mono font-extrabold text-[#0B1628]">
                          {formatMoney(totalDue, activeCurrency)}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={buying}
                    className="w-full h-12 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                  >
                    {buying
                      ? 'Processing...'
                      : product.preOrder
                        ? `Pre-order · ${formatMoney(totalDue, activeCurrency)}`
                        : product.priceNgn <= 0
                          ? 'Get it free'
                          : selectedInstallments >= 2
                            ? `Pay Instalment 1 (${formatMoney(totalDue, activeCurrency)})`
                            : `Buy now · ${formatMoney(totalDue, activeCurrency)}`}
                    {!buying && <ArrowRight className="h-4 w-4" />}
                  </button>

                  <p className="text-[11.5px] text-center text-[#64748B] inline-flex items-center justify-center gap-1 w-full">
                    <Lock className="h-3 w-3 text-[#0D9488]" /> Secured by{' '}
                    {data.activePaymentGateway === 'bachs' ? 'Bachs' : 'Paystack'} &middot; Instant
                    delivery
                  </p>
                </form>
              )}
            </div>

            {product.preOrder && (
              <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#B45309]" />
                  <h3 className="text-sm font-bold">Not ready to pre-order?</h3>
                </div>
                {wlDone ? (
                  <p className="text-sm text-[#0D9488] font-semibold">
                    You&apos;re on the waitlist — we&apos;ll email you at launch.
                  </p>
                ) : (
                  <form onSubmit={handleWaitlist} className="space-y-2.5">
                    <p className="text-xs text-[#475569]">
                      Join {product.waitlistCount > 0 ? `${product.waitlistCount} others on` : ''} the
                      waitlist and get notified first.
                    </p>
                    <input
                      required
                      value={wlName}
                      onChange={(e) => setWlName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                    />
                    <input
                      type="email"
                      required
                      value={wlEmail}
                      onChange={(e) => setWlEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
                    />
                    <button
                      type="submit"
                      disabled={wlBusy}
                      className="w-full h-10 rounded-xl border border-[#D8D4C8] hover:border-[#0B1628] bg-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
                    >
                      {wlBusy ? 'Joining...' : 'Join the waitlist'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-3 pb-4 border-b border-[#E7E4DA]">
            <div>
              <h2 className="ed-serif text-2xl font-extrabold">
                Verified <span className="ed-dash-accent">reviews.</span>
              </h2>
              <p className="text-xs text-[#475569] mt-1">
                Only buyers with a paid order can leave a rating.
              </p>
            </div>
            {product.ratingAvg !== null && (
              <div className="text-right">
                <p className="text-2xl font-extrabold font-mono">{product.ratingAvg}</p>
                <Stars value={product.ratingAvg} size="h-3.5 w-3.5" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {reviews.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-[#DFDCD2] p-8 text-center text-sm text-[#475569]">
                  No reviews yet. Be the first verified buyer to share feedback.
                </div>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{r.buyerName}</span>
                        {r.verified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488]">
                            <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-[#64748B]">{r.createdAt}</span>
                    </div>
                    <Stars value={r.rating} size="h-3.5 w-3.5" />
                    {r.comment && <p className="text-sm text-[#334155] leading-relaxed">{r.comment}</p>}
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReview}
              className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-3"
            >
              <h3 className="text-sm font-bold">Leave a review</h3>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRvRating(n)}
                    className="cursor-pointer"
                    aria-label={`${n} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        n <= rvRating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#CBD5E1]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                type="email"
                required
                value={rvEmail}
                onChange={(e) => setRvEmail(e.target.value)}
                placeholder="Email used at checkout"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
              />
              <input
                required
                value={rvRef}
                onChange={(e) => setRvRef(e.target.value)}
                placeholder="Order reference (e.g. ZVH-123456)"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628]"
              />
              <textarea
                rows={3}
                value={rvComment}
                onChange={(e) => setRvComment(e.target.value)}
                placeholder="What did you think? (optional)"
                className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] resize-none"
              />
              {rvMsg && (
                <p
                  className={`text-xs font-semibold ${
                    rvMsg.ok ? 'text-[#0D9488]' : 'text-[#DC2626]'
                  }`}
                >
                  {rvMsg.text}
                </p>
              )}
              <button
                type="submit"
                disabled={rvBusy}
                className="w-full h-10 rounded-xl bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold cursor-pointer transition disabled:opacity-60"
              >
                {rvBusy ? 'Submitting...' : 'Submit verified review'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
