'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, Gift, Share2, Trophy, X } from 'lucide-react';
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
  leaderboard?: Array<{ handle: string; name: string; referredCount: number }>;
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
  badgeText: string;
  caption: (url: string, studio: string) => string;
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
    badgeText: 'Storefront launch',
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
    badgeText: 'Day 1',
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
    badgeText: '24/7 Storefront',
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
    badgeText: 'Monetize your skill',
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
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);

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
    setCaptionDraft(poster.caption(shareReferralUrl || 'https://zivanahub.com/signup', studioName));
  };

  const downloadPosterImage = (poster: PromoPoster) => {
    const w = 1080;
    const h = posterFormat === 'story' ? 1920 : 1350;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = poster.bg;
    ctx.fillRect(0, 0, w, h);

    // Top brand tag
    ctx.fillStyle = poster.textColor;
    ctx.globalAlpha = 0.85;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('↗ ZivanaHub', 84, 120);
    ctx.globalAlpha = 1;

    // Headline lines
    const lines = poster.headline.split('\n');
    ctx.fillStyle = poster.textColor;
    ctx.font = '900 84px system-ui, sans-serif';
    let y = posterFormat === 'story' ? 420 : 290;
    for (const line of lines) {
      ctx.fillText(line, 84, y);
      y += 102;
    }

    // Center badge card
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

    // Bottom creator footer strip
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
    <div className="w-full max-w-5xl space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Refer and earn
        </h1>
      </div>

      {/* Hero Referral Banner (matching Screenshot 1) */}
      <div className="rounded-3xl bg-gradient-to-br from-[#001F3F] via-[#062E4E] to-[#0D5C56] text-white p-7 sm:p-9 relative overflow-hidden">
        <div className="max-w-xl space-y-4 relative z-10">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Refer a creator and earn{' '}
              {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')} per signup
            </h2>
            <p className="text-xs sm:text-sm text-white/80">
              Share your link with fellow creators launching on ZivanaHub.{' '}
              <button
                type="button"
                onClick={() => setHowItWorksOpen((v) => !v)}
                className="underline font-semibold text-white cursor-pointer"
              >
                How it works
              </button>
            </p>
          </div>

          {howItWorksOpen && (
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 text-xs text-white/90 space-y-1">
              <p>1. Copy your personal link or download one of the Ready-to-Post graphics below.</p>
              <p>2. When a creator signs up with your link, they are tracked automatically.</p>
              <p>
                3. You earn {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')} credited toward
                your ZivanaHub referral rewards!
              </p>
            </div>
          )}

          {/* White Pill Link Bar */}
          <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-4 max-w-lg shadow-md">
            <input
              type="text"
              readOnly
              value={shareReferralUrl || 'Loading...'}
              className="flex-1 bg-transparent font-mono text-xs text-[#16191D] focus:outline-none truncate"
            />
            <button
              type="button"
              onClick={copyLink}
              className="h-9 px-4 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>

          {shareReferralUrl && (
            <div className="flex items-center gap-4 text-xs text-white/80 pt-1">
              <span>
                Referred: <strong className="text-white">{data?.referredCount ?? 0}</strong>
              </span>
              <span>·</span>
              <span>
                Earned:{' '}
                <strong className="text-[#5EEAD4]">
                  {formatMoney(data?.totalEarnedNgn || 0, 'NGN')}
                </strong>
              </span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Launch your digital product storefront on ZivanaHub for free using my invite link: ${shareReferralUrl}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline font-semibold text-white ml-auto sm:ml-2"
              >
                <Share2 className="h-3.5 w-3.5" /> Share on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#16191D]">Leaderboard</h2>
          <span className="text-xs text-[#64686F]">Creators referred</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(data?.leaderboard && data.leaderboard.length > 0
            ? data.leaderboard
            : [
                {
                  handle: data?.code || 'you',
                  name: studioName,
                  referredCount: data?.referredCount || 0,
                },
              ]
          ).map((entry, idx) => (
            <div
              key={`${entry.handle}-${idx}`}
              className="rounded-2xl bg-white border border-[#E7E4DA] px-4 py-3 flex items-center gap-3"
            >
              <div className="h-9 w-9 rounded-full bg-[#EDF2F8] text-[#001F3F] text-xs font-extrabold flex items-center justify-center shrink-0">
                {idx === 0 ? <Trophy className="h-4 w-4 text-[#D97736]" /> : entry.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#16191D] truncate">{entry.name}</p>
                <p className="text-[11px] text-[#64686F]">
                  {entry.referredCount} creator{entry.referredCount === 1 ? '' : 's'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ready to Post Social Graphics (Screenshots 1 & 2) */}
      <div className="space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#16191D]">Ready to post</h2>
          <p className="text-xs text-[#64686F]">Your link is already in each one.</p>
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

      {/* Referred Creators Table */}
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

      {/* ==================== MODAL: POST / STORY CAPTION + DOWNLOAD (Screenshot 3) ==================== */}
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
              {/* Left Graphic Preview */}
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

              {/* Right Post/Story Toggle + Caption + Actions */}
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
