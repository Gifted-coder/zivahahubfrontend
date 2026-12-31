'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, ExternalLink, Heart, Share2, Wallet } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface SaleRow {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  format: string;
  grossNgn: number;
  feeNgn: number;
  netNgn: number;
  createdAt: string;
  metadata?: { tipMessage?: string } | null;
}

export default function FanSupportDashboardPage() {
  const { notify } = useApp();
  const [tips, setTips] = useState<SaleRow[]>([]);
  const [handle, setHandle] = useState('kemi');
  const [feePct, setFeePct] = useState<number>(5);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const [salesRes, meRes, planRes] = await Promise.all([
        apiFetch<{ items: SaleRow[] }>('/sales'),
        apiFetch<{ storeSlug?: string }>('/auth/me'),
        apiFetch<{ fanSupportFeePercent?: number }>('/plans/me').catch(() => ({
          fanSupportFeePercent: 5,
        })),
      ]);
      const onlyTips = (salesRes.items || []).filter(
        (s) => s.format === 'Fan Support' || s.format === 'Show Love Tip',
      );
      setTips(onlyTips);
      if (meRes?.storeSlug) {
        setHandle(meRes.storeSlug.split('/').pop() || 'kemi');
      }
      if (typeof planRes?.fanSupportFeePercent === 'number') {
        setFeePct(planRes.fanSupportFeePercent);
      }
    } catch {
      setTips([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const supportUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/support/${handle}`
      : `https://zivanahub.com/support/${handle}`;

  const totalGross = tips.reduce((s, t) => s + t.grossNgn, 0);
  const totalNet = tips.reduce((s, t) => s + t.netNgn, 0);
  const avgTip = tips.length > 0 ? Math.round(totalGross / tips.length) : 0;

  const copyLink = async () => {
    await navigator.clipboard.writeText(supportUrl);
    setCopied(true);
    notify('Fan Support link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Fan <span className="ed-dash-accent">Support.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-1">
            Share your direct tip link so supporters can appreciate your work —{' '}
            <strong className="text-[#16191D]">{100 - feePct}%</strong> settles to your balance (
            {feePct}% fee).
          </p>
        </div>

        <Link
          href="/payments"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold transition self-start sm:self-auto"
        >
          <Wallet className="h-3.5 w-3.5" />
          Request Payout
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Flat 4-Column Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFECE4]">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Total Support Received
          </p>
          <p className="text-2xl font-bold font-mono text-[#16191D] mt-1">
            {formatMoney(totalGross, 'NGN')}
          </p>
          <p className="text-xs text-[#64686F] mt-0.5">Gross appreciation volume</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Your Net Earnings ({100 - feePct}%)
          </p>
          <p className="text-2xl font-bold font-mono text-[#0D9488] mt-1">
            {formatMoney(totalNet, 'NGN')}
          </p>
          <p className="text-xs text-[#64686F] mt-0.5">Settled to payout balance</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Supporters
          </p>
          <p className="text-2xl font-bold font-mono text-[#16191D] mt-1">{tips.length}</p>
          <p className="text-xs text-[#64686F] mt-0.5">Verified tip payments</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Average Tip
          </p>
          <p className="text-2xl font-bold font-mono text-[#16191D] mt-1">
            {formatMoney(avgTip, 'NGN')}
          </p>
          <p className="text-xs text-[#64686F] mt-0.5">Per supporter contribution</p>
        </div>
      </div>

      {/* Clean Shareable Link Card */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#16191D]">Direct Fan Support Link</h2>
            <p className="text-xs text-[#64686F] mt-0.5">
              Add to your Instagram bio, TikTok, X profile, WhatsApp Status, or YouTube description.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D9488]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" /> Active
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={supportUrl}
            className="flex-1 h-10 px-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5E2D9] font-mono text-xs text-[#16191D] focus:outline-none"
          />
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={copyLink}
              className="h-10 px-4 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <a
              href={`/support/${handle}`}
              target="_blank"
              rel="noreferrer"
              className="h-10 px-3.5 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#D8D4C8] text-[#16191D] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              Preview <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Support my work directly on ZivanaHub: ${supportUrl}`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="h-10 px-3.5 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#D8D4C8] text-[#16191D] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <Share2 className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Supporter Feed Table */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#16191D]">Recent Fan Support &amp; Notes</h2>
          <span className="text-xs text-[#8C9098]">
            {tips.length} {tips.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {tips.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-2">
            <Heart className="h-5 w-5 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-semibold text-[#16191D]">No Fan Support received yet</p>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Share your link above — every tip and appreciation note will appear here instantly.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F2EFE8]">
            {tips.map((t) => {
              const note =
                t.metadata?.tipMessage ||
                (t.productTitle.includes(':')
                  ? t.productTitle.split(':').slice(1).join(':').trim()
                  : '');
              const isAnon = t.customerName.toLowerCase().includes('anonymous');
              return (
                <div
                  key={t.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F6] transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-[#16191D]">{t.customerName}</span>
                      {isAnon && (
                        <span className="px-2 py-0.5 rounded-md bg-[#F2F0EA] text-[10.5px] font-medium text-[#64686F]">
                          Anonymous
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-[#8C9098]">
                        {t.reference} &middot; {t.createdAt}
                      </span>
                    </div>
                    {note ? (
                      <p className="text-xs text-[#475569] italic">&ldquo;{note}&rdquo;</p>
                    ) : (
                      <p className="text-xs text-[#8C9098]">Direct Fan Support</p>
                    )}
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-sm font-bold font-mono text-[#0D9488]">
                      +{formatMoney(t.netNgn, 'NGN')}
                    </p>
                    <p className="text-[11px] font-mono text-[#8C9098]">
                      Gross {formatMoney(t.grossNgn, 'NGN')} &middot; Fee {formatMoney(t.feeNgn, 'NGN')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
