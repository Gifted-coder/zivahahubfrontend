'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, Gift, Share2, X } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface ReferralData {
  code: string;
  creatorName?: string;
  studioName?: string;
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

interface PromoPoster {
  id: string;
  label: string;
  bg: string;
  textColor: string;
  accentBg: string;
  accentText: string;
  headline: string;
  subline: string;
  caption: (url: string) => string;
}

const PROMO_POSTERS: PromoPoster[] = [
  {
    id: 'opening-soon',
    label: 'Opening soon',
    bg: '#FDE2D2',
    textColor: '#3B1D0E',
    accentBg: '#001F3F',
    accentText: '#FFFFFF',
    headline: 'My online store\nis opening soon.',
    subline: 'Opening soon',
    caption: (url) =>
      `I've got the store. Now to decide what goes in it.\n\nWhat would you buy from me? Tell me in the comments.\n\nAnd if you've been putting yours off, open it with me: ${url}\n\nI earn a reward when you join on ZivanaHub.`,
  },
  {
    id: 'day-one',
    label: 'Day one',
    bg: '#FAD7E5',
    textColor: '#4A0E2E',
    accentBg: '#BE123C',
    accentText: '#FFFFFF',
    headline: 'DAY 1\nof selling my own work.',
    subline: "Who's starting with me?",
    caption: (url) =>
      `Day 1 of turning my knowledge into digital products on ZivanaHub.\n\nWho else is launching their store this month?\n\nStart yours free here: ${url}`,
  },
  {
    id: 'offline',
    label: "While you're offline",
    bg: '#0B1628',
    textColor: '#FFFFFF',
    accentBg: '#0D9488',
    accentText: '#FFFFFF',
    headline: "Keep selling even\nwhen you're offline.",
    subline: 'Instant checkout & delivery 24/7',
    caption: (url) =>
      `Your digital products should keep earning even while you sleep.\n\nI run my store, courses, and payouts on ZivanaHub.\n\nLaunch yours in 2 minutes: ${url}`,
  },
  {
    id: 'good-at',
    label: "What you're good at",
    bg: '#C81E1E',
    textColor: '#FFFFFF',
    accentBg: '#FDE68A',
    accentText: '#111827',
    headline: 'GET PAID FOR BEING\nGOOD AT WHAT YOU DO.',
    subline: 'Ebooks · Courses · Templates · Coaching',
    caption: (url) =>
      `Stop giving away everything for free when people will happily pay for a clear system.\n\nPackage your skills on ZivanaHub and get paid straight to your bank: ${url}`,
  },
];

export default function ReferralsPage() {
  const { notify } = useApp();
  const [data, setData] = useState<ReferralData | null>(null);
  const [copied, setCopied] = useState(false);
  const [activePoster, setActivePoster] = useState<PromoPoster | null>(null);
  const [posterFormat, setPosterFormat] = useState<'post' | 'story'>('post');
  const [captionDraft, setCaptionDraft] = useState('');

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

  const creatorName = data?.creatorName || 'Creator';
  const studioName = data?.studioName || 'My Store';
  const initials = creatorName
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const qrImgUrl = shareReferralUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(shareReferralUrl)}`
    : '';

  const copyLink = async () => {
    if (!shareReferralUrl) return;
    await navigator.clipboard.writeText(shareReferralUrl);
    setCopied(true);
    notify('Referral link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const openPosterModal = (poster: PromoPoster) => {
    setActivePoster(poster);
    setPosterFormat('post');
    setCaptionDraft(poster.caption(shareReferralUrl || 'https://zivanahub.com/signup'));
  };

  const downloadPosterImage = (poster: PromoPoster) => {
    const w = 1080;
    const h = posterFormat === 'story' ? 1920 : 1350;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = poster.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = poster.textColor;
    ctx.globalAlpha = 0.85;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('↗ ZivanaHub', 84, 120);
    ctx.globalAlpha = 1;

    const lines = poster.headline.split('\n');
    ctx.fillStyle = poster.textColor;
    ctx.font = '900 84px system-ui, sans-serif';
    let y = posterFormat === 'story' ? 420 : 290;
    for (const line of lines) {
      ctx.fillText(line, 84, y);
      y += 102;
    }

    const cardY = y + 60;
    ctx.fillStyle = poster.accentBg;
    ctx.beginPath();
    ctx.roundRect(84, cardY, w - 168, 220, 32);
    ctx.fill();

    ctx.fillStyle = poster.accentText;
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText(studioName, 134, cardY + 95);
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(poster.subline, 134, cardY + 158);
    ctx.globalAlpha = 1;

    const footY = h - 180;
    ctx.fillStyle = poster.textColor;
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText(creatorName, 84, footY);
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.globalAlpha = 0.8;
    ctx.fillText(`Join on ZivanaHub: ${shareReferralUrl}`, 84, footY + 46);
    ctx.globalAlpha = 1;

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `zivanahub-${poster.id}-${posterFormat}.png`;
    a.click();
    notify('Social graphic downloaded!');
  };

  return (
    <div className="w-full space-y-8">
      {/* Header Row (Original Design) */}
      <div className="pb-5 border-b border-[#E7E4DA]">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Refer &amp; <span className="ed-dash-accent">Earn.</span>
        </h1>
        <p className="text-[13.5px] text-[#475569] mt-1">
          Invite other creators to launch on ZivanaHub and earn{' '}
          <strong className="text-[#0B1628]">
            {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')}
          </strong>{' '}
          for every creator who joins with your link.
        </p>
      </div>

      {/* Flat 3-Column Summary Strip (Original Design) */}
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
            {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')}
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

      {/* Clean Personal Referral Link Card (Original Design) */}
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

      {/* Ready to Post Social Graphics */}
      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#0B1628]">Ready to post</h2>
          <p className="text-xs text-[#64748B]">Your link is already in each one.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROMO_POSTERS.map((poster) => (
            <div key={poster.id} className="space-y-2">
              <button
                type="button"
                onClick={() => openPosterModal(poster)}
                className="w-full text-left rounded-2xl p-4 aspect-[4/5] flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer overflow-hidden"
                style={{ backgroundColor: poster.bg, color: poster.textColor }}
              >
                <div className="space-y-2">
                  <p className="text-[10px] font-bold opacity-80">↗ ZivanaHub</p>
                  <p className="text-base font-extrabold leading-tight whitespace-pre-line">
                    {poster.headline}
                  </p>
                </div>

                <div
                  className="rounded-xl px-3 py-2.5 text-center"
                  style={{ backgroundColor: poster.accentBg, color: poster.accentText }}
                >
                  <p className="text-xs font-extrabold truncate">{studioName}</p>
                  <p className="text-[10px] opacity-85 truncate">{poster.subline}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-6 w-6 rounded-full bg-white/80 text-[#0B1628] text-[9px] font-extrabold flex items-center justify-center shrink-0">
                      {initials || 'ZH'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold truncate">{creatorName}</p>
                      <p className="text-[9px] opacity-75 truncate">Scan to start on ZivanaHub</p>
                    </div>
                  </div>
                  {qrImgUrl && (
                    <img
                      src={qrImgUrl}
                      alt="QR"
                      className="h-9 w-9 rounded bg-white p-0.5 shrink-0"
                    />
                  )}
                </div>
              </button>
              <p className="text-xs font-semibold text-[#16191D]">{poster.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* High-Contrast Referred Creators Table (Original Design) */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0B1628]">Creators You Referred</h2>
          <span className="text-xs text-[#64748B] font-medium">
            {data?.referred.length || 0} total
          </span>
        </div>
        {!data || data.referred.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Gift className="h-6 w-6 text-[#0D9488] mx-auto" />
            <p className="text-sm font-semibold text-[#0B1628]">No referred creators yet</p>
            <p className="text-xs text-[#64748B]">
              Share your link or download one of the Ready-to-Post graphics above to invite creators.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0EDE5] text-[11px] text-[#64686F] uppercase">
                  <th className="px-6 py-3 font-semibold">Creator</th>
                  <th className="px-6 py-3 font-semibold">Products</th>
                  <th className="px-6 py-3 font-semibold">Joined</th>
                  <th className="px-6 py-3 font-semibold text-right">Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5]">
                {data.referred.map((r) => (
                  <tr key={r.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-[#16191D]">{r.studioName}</p>
                      <p className="text-[11px] text-[#64686F]">{r.fullName}</p>
                    </td>
                    <td className="px-6 py-3.5 font-mono">{r.productsCount}</td>
                    <td className="px-6 py-3.5 text-[#64686F]">{r.joinedAt}</td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-[#0D9488]">
                      +{formatMoney(r.rewardNgn, 'NGN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Post / Story Caption + Download Modal */}
      {activePoster && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#16191D]">{activePoster.label}</h3>
              <button
                type="button"
                onClick={() => setActivePoster(null)}
                className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5">
                <div
                  className={`rounded-2xl p-5 flex flex-col justify-between shadow-sm ${
                    posterFormat === 'story' ? 'aspect-[9/14]' : 'aspect-[4/5]'
                  }`}
                  style={{ backgroundColor: activePoster.bg, color: activePoster.textColor }}
                >
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold opacity-80">↗ ZivanaHub</p>
                    <p className="text-lg font-extrabold leading-tight whitespace-pre-line">
                      {activePoster.headline}
                    </p>
                  </div>

                  <div
                    className="rounded-xl px-3.5 py-3 text-center"
                    style={{
                      backgroundColor: activePoster.accentBg,
                      color: activePoster.accentText,
                    }}
                  >
                    <p className="text-xs font-extrabold truncate">{studioName}</p>
                    <p className="text-[10px] opacity-85">{activePoster.subline}</p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold truncate">{creatorName}</p>
                      <p className="text-[9px] opacity-75">Scan to start on ZivanaHub</p>
                    </div>
                    {qrImgUrl && (
                      <img
                        src={qrImgUrl}
                        alt="QR"
                        className="h-10 w-10 rounded bg-white p-0.5 shrink-0"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex p-1 rounded-xl bg-[#F4F3EE] text-xs font-semibold">
                  {(['post', 'story'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setPosterFormat(fmt)}
                      className={`px-3.5 py-1.5 rounded-lg capitalize cursor-pointer transition ${
                        posterFormat === fmt
                          ? 'bg-white text-[#16191D] shadow-2xs'
                          : 'text-[#64686F]'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Caption
                  </label>
                  <textarea
                    rows={8}
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs text-[#16191D] leading-relaxed focus:outline-none focus:border-[#001F3F]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(captionDraft);
                      notify('Caption copied!');
                    }}
                    className="px-4 py-2 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                  >
                    Copy caption
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPosterImage(activePoster)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download image
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
