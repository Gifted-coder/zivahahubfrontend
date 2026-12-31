'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, ExternalLink, Heart, Share2, Users, Wallet } from 'lucide-react';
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

  const copyLink = async () => {
    await navigator.clipboard.writeText(supportUrl);
    setCopied(true);
    notify('Fan Support link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Fan Support</h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Share your direct Fan Support link so fans can appreciate your work —{' '}
            <strong>{100 - feePct}%</strong> settles to your balance ({feePct}% platform fee)
          </p>
        </div>
        <Link
          href="/payments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold shadow-sm transition"
        >
          <Wallet className="h-3.5 w-3.5 text-[#F4A261]" />
          Request Payout
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Shareable Fan Support Link Card */}
      <div className="zivana-card p-6 bg-gradient-to-br from-[#F1F5FA] via-white to-[#FDF7F0] space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-[#001F3F] text-white flex items-center justify-center">
            <Heart className="h-4 w-4 text-[#F4A261] fill-[#F4A261]" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#001F3F]">Your Direct Fan Support Link</h2>
            <p className="text-xs text-[#64686F]">
              Add to your Instagram bio, TikTok, X profile, or YouTube descriptions
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={supportUrl}
            className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#DCE5F0] font-mono text-xs text-[#001F3F] font-semibold"
          />
          <button
            onClick={copyLink}
            className="h-11 px-5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <a
            href={`/support/${handle}`}
            target="_blank"
            rel="noreferrer"
            className="h-11 px-4 rounded-xl bg-white border border-[#DCE5F0] hover:border-[#001F3F] text-[#001F3F] text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            Preview <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Support my work directly on ZivanaHub: ${supportUrl}`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="h-11 px-4 rounded-xl bg-[#E8EEF5] hover:bg-[#DAE5F2] text-[#001F3F] text-xs font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" /> WhatsApp
          </a>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Heart className="h-4 w-4 text-[#D97736]" /> Total Support Received
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-2">
            {formatMoney(totalGross, 'NGN')}
          </p>
        </div>
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Wallet className="h-4 w-4 text-[#0F766E]" /> Your Net Earnings ({100 - feePct}%)
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0F766E] mt-2">
            {formatMoney(totalNet, 'NGN')}
          </p>
        </div>
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Users className="h-4 w-4 text-[#001F3F]" /> Supporters
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-2">{tips.length}</p>
        </div>
      </div>

      {/* Supporter Messages Feed */}
      <div className="zivana-card p-6 space-y-4">
        <h2 className="text-[15px] font-semibold text-[#16191D]">Recent Fan Support &amp; Notes</h2>
        {tips.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <Heart className="h-8 w-8 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-bold text-[#16191D]">No Fan Support received yet</p>
            <p className="text-xs text-[#64686F]">
              Share your link above — every tip and appreciation note will appear here instantly.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0EDE5]">
            {tips.map((t) => {
              const note =
                t.metadata?.tipMessage ||
                (t.productTitle.includes(':') ? t.productTitle.split(':').slice(1).join(':').trim() : '');
              const isAnon = t.customerName.toLowerCase().includes('anonymous');
              return (
                <div
                  key={t.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#001F3F]">{t.customerName}</span>
                      {isAnon && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F2F0EA] text-[10px] font-bold text-[#64686F]">
                          Anonymous
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-[#8C9098]">
                        {t.reference} · {t.createdAt}
                      </span>
                    </div>
                    {note ? (
                      <p className="text-xs text-[#4B4F56] italic">{note}</p>
                    ) : (
                      <p className="text-xs text-[#8C9098]">Sent direct Fan Support</p>
                    )}
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-sm font-extrabold font-mono text-[#0F766E]">
                      +{formatMoney(t.netNgn, 'NGN')}
                    </p>
                    <p className="text-[10.5px] font-mono text-[#8C9098]">
                      Gross {formatMoney(t.grossNgn, 'NGN')} · Fee {formatMoney(t.feeNgn, 'NGN')}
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
