'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Gift, Share2, Users, Wallet } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface ReferralData {
  code: string;
  referralUrl: string;
  bonusPerCreatorNgn: number;
  referredCount: number;
  totalEarnedNgn: number;
  referred: {
    id: string;
    fullName: string;
    studioName: string;
    handle: string;
    productsCount: number;
    salesCount: number;
    joinedAt: string;
    rewardNgn: number;
  }[];
}

export default function ReferralsPage() {
  const { notify } = useApp();
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<ReferralData>('/workspace/referrals');
      setData(res);
    } catch {
      setData(null);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const shareReferralUrl = data?.code
    ? `${
        typeof window !== 'undefined' &&
        !window.location.hostname.includes('localhost') &&
        !window.location.hostname.includes('127.0.0.1')
          ? window.location.origin
          : 'https://zivanahub.com'
      }/signup?ref=${data.code}`
    : '';

  const copyLink = async () => {
    if (!shareReferralUrl) return;
    await navigator.clipboard.writeText(shareReferralUrl);
    setCopied(true);
    notify('Referral link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Refer &amp; <span className="ed-dash-accent">Earn.</span>
        </h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Invite other creators to launch their studio on ZivanaHub and earn{' '}
          <strong>{formatMoney(data?.bonusPerCreatorNgn || 2500, 'NGN')}</strong> for every creator
          who joins with your link
        </p>
      </div>

      {/* Referral Link Hero Card */}
      <div className="zivana-card p-6 bg-gradient-to-br from-[#F1F5FA] via-white to-[#FDF7F0] space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-9 w-9 rounded-xl bg-[#001F3F] text-white flex items-center justify-center">
            <Gift className="h-4 w-4 text-[#F4A261]" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#001F3F]">Your Personal Referral Link</h2>
            <p className="text-xs text-[#64686F]">
              Share on WhatsApp, X, YouTube, or your newsletter
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={shareReferralUrl || 'Loading...'}
            className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#DCE5F0] font-mono text-xs text-[#001F3F] font-semibold"
          />
          <button
            onClick={copyLink}
            className="h-11 px-5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Referral Link'}
          </button>
          {shareReferralUrl && (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Launch your digital product storefront on ZivanaHub for free using my invite link: ${shareReferralUrl}`,
              )}`}
              target="_blank"
              rel="noreferrer"
              className="h-11 px-4 rounded-xl bg-[#E8EEF5] hover:bg-[#DAE5F2] text-[#001F3F] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Share2 className="h-3.5 w-3.5" /> Share on WhatsApp
            </a>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Users className="h-4 w-4 text-[#001F3F]" /> Referred Creators
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-2">
            {data?.referredCount ?? 0}
          </p>
        </div>
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Gift className="h-4 w-4 text-[#D97736]" /> Bonus Per Creator
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-2">
            {formatMoney(data?.bonusPerCreatorNgn || 2500, 'NGN')}
          </p>
        </div>
        <div className="zivana-card p-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-semibold">
            <Wallet className="h-4 w-4 text-[#0F766E]" /> Total Referral Rewards
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0F766E] mt-2">
            {formatMoney(data?.totalEarnedNgn || 0, 'NGN')}
          </p>
        </div>
      </div>

      {/* Referred Creators Table */}
      <div className="zivana-card p-6 overflow-x-auto">
        <h2 className="text-[15px] font-semibold text-[#16191D] mb-4">Creators You Referred</h2>
        {!data || data.referred.length === 0 ? (
          <div className="text-center py-10 text-xs text-[#64686F]">
            No referred creators yet. Share your link above — anyone who signs up via{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#F2F0EA] text-[#001F3F]">
              ?ref={data?.code}
            </code>{' '}
            will appear here automatically.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                <th className="pb-3 font-semibold">Creator</th>
                <th className="pb-3 font-semibold">Studio</th>
                <th className="pb-3 font-semibold">Products</th>
                <th className="pb-3 font-semibold">Joined</th>
                <th className="pb-3 font-semibold text-right">Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8]">
              {data.referred.map((r) => (
                <tr key={r.id}>
                  <td className="py-3.5 font-semibold text-[#16191D]">{r.fullName}</td>
                  <td className="py-3.5 text-[#4B4F56]">{r.studioName}</td>
                  <td className="py-3.5 font-mono">{r.productsCount}</td>
                  <td className="py-3.5 text-[#64686F]">{r.joinedAt}</td>
                  <td className="py-3.5 text-right font-mono font-bold text-[#0F766E]">
                    +{formatMoney(r.rewardNgn, 'NGN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
