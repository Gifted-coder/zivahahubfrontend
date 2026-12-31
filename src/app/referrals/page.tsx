'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Gift, Share2 } from 'lucide-react';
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
    <div className="w-full space-y-8">
      {/* Header Row */}
      <div className="pb-5 border-b border-[#E7E4DA]">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Refer &amp; <span className="ed-dash-accent">Earn.</span>
        </h1>
        <p className="text-[13.5px] text-[#475569] mt-1">
          Invite other creators to launch on ZivanaHub and earn{' '}
          <strong className="text-[#0B1628]">
            {formatMoney(data?.bonusPerCreatorNgn || 2500, 'NGN')}
          </strong>{' '}
          for every creator who joins with your link.
        </p>
      </div>

      {/* Flat 3-Column Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EFECE4]">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Referred Creators
          </p>
          <p className="text-2xl font-bold font-mono text-[#0B1628] mt-1">
            {data?.referredCount ?? 0}
          </p>
          <p className="text-xs text-[#475569] mt-0.5">Active studios invited</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Bonus Per Creator
          </p>
          <p className="text-2xl font-bold font-mono text-[#0B1628] mt-1">
            {formatMoney(data?.bonusPerCreatorNgn || 2500, 'NGN')}
          </p>
          <p className="text-xs text-[#475569] mt-0.5">Credited per qualified signup</p>
        </div>

        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Referral Rewards
          </p>
          <p className="text-2xl font-bold font-mono text-[#0D9488] mt-1">
            {formatMoney(data?.totalEarnedNgn || 0, 'NGN')}
          </p>
          <p className="text-xs text-[#475569] mt-0.5">Settled to your payout balance</p>
        </div>
      </div>

      {/* Clean Personal Referral Link Card */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0B1628]">Your Personal Referral Link</h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Share on WhatsApp, X, YouTube, or your newsletter to track signups automatically.
            </p>
          </div>
          {data?.code && (
            <span className="px-2.5 py-1 rounded-md bg-[#F2F0EA] border border-[#E5E2D9] font-mono text-xs font-bold text-[#0B1628]">
              Code: {data.code}
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={shareReferralUrl || 'Loading...'}
            className="flex-1 h-10 px-3.5 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-xs text-[#0B1628] font-medium focus:outline-none"
          />
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={copyLink}
              className="h-10 px-4 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Referral Link'}
            </button>
            {shareReferralUrl && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Launch your digital product storefront on ZivanaHub for free using my invite link: ${shareReferralUrl}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="h-10 px-3.5 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#D8D4C8] text-[#0B1628] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="h-3.5 w-3.5" /> WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* High-Contrast Referred Creators Table */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1628]">Creators You Referred</h2>
          <span className="text-xs font-medium text-[#64748B]">
            {data?.referred.length || 0} total
          </span>
        </div>

        {!data || data.referred.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-2">
            <Gift className="h-5 w-5 text-[#64748B] mx-auto" />
            <p className="text-sm font-bold text-[#0B1628]">No referred creators yet</p>
            <p className="text-xs text-[#475569] max-w-md mx-auto">
              Share your link above — anyone who signs up via{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#F2F0EA] font-mono text-[#0B1628]">
                ?ref={data?.code || 'CODE'}
              </code>{' '}
              will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#ECE9E0] bg-[#FAF9F6] text-[#475569] uppercase tracking-wider text-[11px] font-bold">
                  <th className="py-3.5 pl-6 pr-3">Creator</th>
                  <th className="py-3.5 px-3">Studio</th>
                  <th className="py-3.5 px-3">Products</th>
                  <th className="py-3.5 px-3">Joined</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5]">
                {data.referred.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F6] transition">
                    <td className="py-4 pl-6 pr-3 text-[13.5px] font-bold text-[#0B1628]">
                      {r.fullName}
                    </td>
                    <td className="py-4 px-3 text-[13px] font-medium text-[#334155]">
                      {r.studioName}
                    </td>
                    <td className="py-4 px-3 font-mono text-[13px] font-semibold text-[#0B1628]">
                      {r.productsCount}
                    </td>
                    <td className="py-4 px-3 font-mono text-[12.5px] text-[#475569]">
                      {r.joinedAt}
                    </td>
                    <td className="py-4 pl-3 pr-6 text-right font-mono text-[13.5px] font-bold text-[#0D9488]">
                      +{formatMoney(r.rewardNgn, 'NGN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
