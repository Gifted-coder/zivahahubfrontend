'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Heart,
  MessageCircleHeart,
  Share2,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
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
    typeof window !== 'undefined' &&
    !window.location.hostname.includes('localhost') &&
    !window.location.hostname.includes('127.0.0.1')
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
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
            <Heart className="h-3.5 w-3.5 fill-[#0D9488]" /> Show Love &amp; Direct Tips
          </span>
          <h1 className="text-[26px] font-extrabold tracking-tight text-[#0B1628] mt-0.5">
            Fan Support
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Share your direct Fan Support link so fans can appreciate your work —{' '}
            <strong className="text-[#0B1628]">{100 - feePct}%</strong> settles straight to your
            balance ({feePct}% platform fee).
          </p>
        </div>

        <Link
          href="/payments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold shadow-sm transition self-start sm:self-auto"
        >
          <Wallet className="h-3.5 w-3.5 text-[#5EEAD4]" />
          Request Payout
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Dark-Navy Editorial Hero Share Card */}
      <div className="relative rounded-3xl bg-[#0B1628] text-white p-6 sm:p-8 overflow-hidden shadow-[0_20px_50px_-24px_rgba(11,22,40,0.55)]">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #14B8A6 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #F59E0B 0%, transparent 70%)' }}
        />

        <div className="relative space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Heart className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-white">Your Direct Fan Support Link</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Pin this in your Instagram bio, TikTok, X profile, WhatsApp Status, or YouTube
                  descriptions.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/35 text-[#5EEAD4] text-[11px] font-bold">
              <Sparkles className="h-3 w-3" /> Keep {100 - feePct}% of every tip
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="flex-1 h-12 px-4 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between gap-3 min-w-0">
              <span className="font-mono text-xs sm:text-sm text-white truncate">{supportUrl}</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#5EEAD4] shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" /> Live
              </span>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={copyLink}
                className="h-12 px-5 rounded-2xl bg-[#14B8A6] hover:bg-[#2DD4BF] text-[#051336] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
              <a
                href={`/support/${handle}`}
                target="_blank"
                rel="noreferrer"
                className="h-12 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                Preview <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Support my work directly on ZivanaHub: ${supportUrl}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="h-12 px-4 rounded-2xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/35 text-[#86EFAC] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="zivana-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Total Support Received</span>
            <span className="h-8 w-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
              <Heart className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">
            {formatMoney(totalGross, 'NGN')}
          </p>
          <p className="text-[11px] text-[#94A3B8]">Gross appreciation volume</p>
        </div>

        <div className="zivana-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">
              Your Net Earnings ({100 - feePct}%)
            </span>
            <span className="h-8 w-8 rounded-xl bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0D9488]">
            {formatMoney(totalNet, 'NGN')}
          </p>
          <p className="text-[11px] text-[#94A3B8]">Settled to your payout balance</p>
        </div>

        <div className="zivana-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Total Supporters</span>
            <span className="h-8 w-8 rounded-xl bg-[#E0E7FF] text-[#3730A3] flex items-center justify-center">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">{tips.length}</p>
          <p className="text-[11px] text-[#94A3B8]">Verified tip transactions</p>
        </div>

        <div className="zivana-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Average Tip</span>
            <span className="h-8 w-8 rounded-xl bg-[#FCE7F3] text-[#9D174D] flex items-center justify-center">
              <MessageCircleHeart className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">
            {formatMoney(avgTip, 'NGN')}
          </p>
          <p className="text-[11px] text-[#94A3B8]">Per supporter contribution</p>
        </div>
      </div>

      {/* Supporter Messages Feed */}
      <div className="zivana-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0B1628]">Recent Fan Support &amp; Notes</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Every tip and personal appreciation note from your audience appears here immediately.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#F3EFE6] text-[11px] font-bold text-[#0B1628]">
            {tips.length} {tips.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {tips.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] text-center py-14 px-6 space-y-3">
            <span className="h-12 w-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] mx-auto flex items-center justify-center">
              <Heart className="h-5 w-5" />
            </span>
            <p className="text-sm font-extrabold text-[#0B1628]">No Fan Support received yet</p>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
              Share your link above on Instagram, X, or WhatsApp — every tip and appreciation note
              will appear here instantly.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tips.map((t) => {
              const note =
                t.metadata?.tipMessage ||
                (t.productTitle.includes(':')
                  ? t.productTitle.split(':').slice(1).join(':').trim()
                  : '');
              const isAnon = t.customerName.toLowerCase().includes('anonymous');
              const initials = t.customerName
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase();

              return (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] hover:border-[#D6D1C2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#0B1628] text-[#5EEAD4] text-xs font-extrabold flex items-center justify-center shrink-0">
                      {initials || 'FS'}
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-[#0B1628]">
                          {t.customerName}
                        </span>
                        {isAnon && (
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E2D9] text-[10px] font-bold text-[#64748B]">
                            Anonymous
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-[#94A3B8]">
                          {t.reference} &middot; {t.createdAt}
                        </span>
                      </div>
                      {note ? (
                        <p className="text-xs sm:text-[13px] text-[#334155] bg-white border border-[#ECE9E0] rounded-xl px-3.5 py-2 italic">
                          &ldquo;{note}&rdquo;
                        </p>
                      ) : (
                        <p className="text-xs text-[#64748B]">Sent direct Fan Support</p>
                      )}
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 pl-13 sm:pl-0">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0D9488] text-sm font-extrabold font-mono">
                      +{formatMoney(t.netNgn, 'NGN')}
                    </span>
                    <p className="text-[11px] font-mono text-[#94A3B8] mt-1">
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
