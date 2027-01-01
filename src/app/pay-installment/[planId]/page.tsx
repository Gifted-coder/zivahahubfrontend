'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, CreditCard, Lock } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface PlanDetail {
  id: string;
  studioName: string;
  storeHandle: string;
  productTitle: string;
  customerName: string;
  customerEmail: string;
  totalAmountNgn: number;
  totalInstallments: number;
  paidInstallments: number;
  amountPerInstallmentNgn: number;
  remainingCount: number;
  remainingAmountNgn: number;
  interval: string;
  status: string;
  nextDueAt: string | null;
}

export default function PayInstallmentPage() {
  const params = useParams();
  const planId = String(params?.planId || '');
  const [plan, setPlan] = useState<PlanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<PlanDetail>(
        `/storefront/installments/${encodeURIComponent(planId)}`,
      );
      setPlan(res);
    } catch {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  }, [planId]);

  useEffect(() => {
    if (planId) load();
  }, [planId, load]);

  const handlePayNext = async () => {
    if (!plan) return;
    setPaying(true);
    setMessage('');
    try {
      const res = await apiFetch<{
        mode?: string;
        authorizationUrl?: string;
        paidInstallments?: number;
        totalInstallments?: number;
      }>(`/storefront/installments/${encodeURIComponent(plan.id)}/pay`, {
        method: 'POST',
      });
      if (res.mode === 'paystack_redirect' && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      setMessage(
        `Instalment ${res.paidInstallments} of ${res.totalInstallments} confirmed!`,
      );
      load();
    } catch (err: any) {
      setMessage(err?.message || 'Could not process instalment payment.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6 text-sm text-[#64748B]">
        Loading instalment plan...
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-white border border-[#E6DEC8] p-8 text-center space-y-3">
          <h1 className="text-xl font-extrabold text-[#141D38]">Instalment plan not found</h1>
          <p className="text-xs text-[#64748B]">
            Check the payment link from your receipt email or contact the creator.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
          >
            Back to ZivanaHub
          </Link>
        </div>
      </div>
    );
  }

  const pct = Math.min(
    100,
    Math.round((plan.paidInstallments / Math.max(1, plan.totalInstallments)) * 100),
  );
  const completed = plan.status === 'completed' || plan.remainingCount <= 0;

  return (
    <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center px-4 py-12 text-[#141D38]">
      <div className="w-full max-w-md rounded-3xl bg-white border border-[#E6DEC8] shadow-xl p-7 sm:p-8 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10.5px] font-extrabold uppercase tracking-wider mb-3">
            <CreditCard className="h-3.5 w-3.5" /> Split Payment Plan
          </span>
          <h1 className="ed-serif text-2xl font-extrabold text-[#141D38]">
            {plan.productTitle}
          </h1>
          <p className="text-xs text-[#525D73] mt-1">
            Sold by <strong className="text-[#141D38]">{plan.studioName}</strong> · For{' '}
            {plan.customerName}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="rounded-2xl bg-[#FAF8F3] border border-[#E6DEC8] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>
              {plan.paidInstallments} of {plan.totalInstallments} instalments paid
            </span>
            <span className="font-mono text-[#0F766E]">{pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#E6DEC8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0D9488] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
            <span>Total: {formatMoney(plan.totalAmountNgn, 'NGN')}</span>
            <span>Remaining: {formatMoney(plan.remainingAmountNgn, 'NGN')}</span>
          </div>
        </div>

        {message && (
          <div className="rounded-xl bg-[#E6F8F5] border border-[#99F6E4] px-4 py-2.5 text-xs font-bold text-[#0F766E]">
            {message}
          </div>
        )}

        {completed ? (
          <div className="rounded-2xl bg-[#E6F8F5] border border-[#99F6E4] p-5 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#0D9488] mx-auto" />
            <p className="text-sm font-extrabold text-[#0F766E]">Fully Paid!</p>
            <p className="text-xs text-[#475569]">
              All {plan.totalInstallments} instalments are complete. Thank you for supporting{' '}
              {plan.studioName}.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handlePayNext}
              disabled={paying}
              className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {paying
                ? 'Opening Paystack...'
                : `Pay Instalment ${plan.paidInstallments + 1} (${formatMoney(plan.amountPerInstallmentNgn, 'NGN')})`}
              {!paying && <ArrowRight className="h-4 w-4" />}
            </button>
            <p className="text-[11px] text-center text-[#64748B] inline-flex items-center justify-center gap-1 w-full">
              <Lock className="h-3 w-3 text-[#0D9488]" /> Secured by Paystack · Instant receipt
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
