'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  GraduationCap,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface VerifiedReceipt {
  verified: boolean;
  reference: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  format: string;
  deliveryType: string;
  studioName: string;
  storeHandle: string;
  grossNgn: number;
  isCourse: boolean;
  isPass?: boolean;
  isCommunity?: boolean;
  fileName: string | null;
  accessUrl: string;
  downloadUrl: string;
  courseUrl: string;
  passUrl?: string;
  createdAt: string;
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref') || '';
  const checkoutId = searchParams.get('checkout_id') || '';

  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reference) {
      setError('Missing payment reference.');
      setLoading(false);
      return;
    }

    const qs = checkoutId ? `?checkout_id=${encodeURIComponent(checkoutId)}` : '';
    apiFetch<VerifiedReceipt>(`/storefront/verify/${encodeURIComponent(reference)}${qs}`)
      .then((res) => setReceipt(res))
      .catch((err: any) => setError(err?.message || 'Could not verify this payment reference.'))
      .finally(() => setLoading(false));
  }, [reference, checkoutId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex flex-col items-center justify-center p-6 text-center gap-3">
        <Loader2 className="h-8 w-8 text-[#001F3F] animate-spin" />
        <p className="text-sm font-semibold text-[#001F3F]">
          Verifying your payment &amp; unlocking instant access...
        </p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-6">
        <div className="zivana-card p-8 max-w-md w-full text-center space-y-4">
          <XCircle className="h-10 w-10 text-[#E76F51] mx-auto" />
          <h1 className="text-xl font-bold text-[#16191D]">Payment Not Verified</h1>
          <p className="text-xs text-[#64686F]">{error}</p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl rounded-[28px] bg-white border border-[#E7E4DA] shadow-xl overflow-hidden">
        {/* Deep Navy Verified Header */}
        <div className="bg-[#001F3F] text-white p-8 text-center space-y-3">
          <div className="h-14 w-14 rounded-2xl bg-[#2A9D8F]/20 border border-[#7AE5D8]/40 text-[#7AE5D8] flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#F4A261]">
            Payment Confirmed · Instant Access Unlocked
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            You&apos;re in, {receipt.customerName.split(' ')[0]}!
          </h1>
          <p className="text-xs text-white/75">
            Receipt emailed to <strong>{receipt.customerEmail}</strong>
          </p>
        </div>

        {/* Receipt Details */}
        <div className="p-7 space-y-6">
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-5 space-y-2.5 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-[#64686F]">Product</span>
              <span className="font-bold text-[#16191D] text-right">{receipt.productTitle}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64686F]">Creator Studio</span>
              <span className="font-semibold text-[#16191D]">{receipt.studioName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64686F]">Amount Paid</span>
              <span className="font-mono font-bold text-[#001F3F]">
                {formatMoney(receipt.grossNgn, 'NGN')}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64686F]">Reference</span>
              <span className="font-mono font-semibold text-[#16191D]">{receipt.reference}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#64686F]">Delivery</span>
              <span className="font-semibold text-[#2A9D8F]">{receipt.deliveryType}</span>
            </div>
          </div>

          {/* Primary Access Actions */}
          <div className="space-y-3">
            {receipt.format === 'Fan Support' || receipt.format === 'Show Love Tip' ? (
              <Link
                href={`/${receipt.storeHandle}`}
                className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition"
              >
                Thank You! Return to {receipt.studioName}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : receipt.isCourse ? (
              <Link
                href={`/learn/${receipt.reference}`}
                className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition"
              >
                <GraduationCap className="h-4 w-4 text-[#F4A261]" />
                Start Course &amp; Track Progress
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : receipt.isPass ? (
              <Link
                href={`/pass/${receipt.reference}`}
                className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition"
              >
                Open QR Ticket / Booking Pass
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <a
                href={receipt.accessUrl}
                className="w-full h-12 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-md transition"
              >
                <Download className="h-4 w-4 text-[#F4A261]" />
                {receipt.isCommunity
                  ? 'Join Private Telegram / Community'
                  : receipt.fileName
                  ? `Download ${receipt.fileName}`
                  : 'Download Your Digital File'}
              </a>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <Link
                href={`/${receipt.storeHandle}`}
                className="flex-1 text-center py-2.5 rounded-full bg-[#F2F0EA] hover:bg-[#E7E4DA] text-xs font-semibold text-[#16191D] transition"
              >
                Back to {receipt.studioName}
              </Link>
              <Link
                href={`/learn/${receipt.reference}`}
                className="flex-1 text-center py-2.5 rounded-full bg-white border border-[#E7E4DA] hover:border-[#001F3F]/40 text-xs font-semibold text-[#001F3F] transition"
              >
                Open Student Portal
              </Link>
            </div>
          </div>

          <p className="text-[11px] text-center text-[#8C9098] inline-flex items-center justify-center gap-1.5 w-full">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2A9D8F]" />
            Verified via Paystack &amp; fulfilled by ZivanaHub
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PaymentVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs text-[#64686F]">
          Loading verification...
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
