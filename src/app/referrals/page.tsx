'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Gift, Share2, X } from 'lucide-react';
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

interface AuthMe {
  fullName?: string;
  studioName?: string;
}

interface PromoPoster {
  id: 'opening-soon' | 'day-one' | 'offline' | 'good-at';
  label: string;
  bg: string;
  textColor: string;
  brandBadgeBg: string;
  brandBadgeText: string;
  footerBg: string;
  footerText: string;
  avatarBg: string;
  avatarText: string;
  caption: (url: string) => string;
}

const PROMO_POSTERS: PromoPoster[] = [
  {
    id: 'opening-soon',
    label: 'Opening soon',
    bg: '#FDE2D2',
    textColor: '#4A1F10',
    brandBadgeBg: '#B7E6D9',
    brandBadgeText: '#0F4C46',
    footerBg: '#FDE2D2',
    footerText: '#3B1D0E',
    avatarBg: '#B7E6D9',
    avatarText: '#0F4C46',
    caption: (url) =>
      `I've got the store. Now to decide what goes in it.\n\nWhat would you buy from me? Tell me in the comments.\n\nAnd if you've been putting yours off, open it with me: ${url}\n\nI earn a reward when you join on ZivanaHub.`,
  },
  {
    id: 'day-one',
    label: 'Day one',
    bg: '#FACDE0',
    textColor: '#3B0E24',
    brandBadgeBg: '#B7E6D9',
    brandBadgeText: '#0F4C46',
    footerBg: '#FACDE0',
    footerText: '#3B0E24',
    avatarBg: '#B7E6D9',
    avatarText: '#0F4C46',
    caption: (url) =>
      `Day 1 of turning my knowledge into digital products on ZivanaHub.\n\nWho else is launching their store this month?\n\nStart yours free here: ${url}`,
  },
  {
    id: 'offline',
    label: "While you're offline",
    bg: '#0E1A2F',
    textColor: '#F5E7C4',
    brandBadgeBg: '#1F314F',
    brandBadgeText: '#F5E7C4',
    footerBg: '#F2E7CF',
    footerText: '#141D30',
    avatarBg: '#C4E7DD',
    avatarText: '#0F4C46',
    caption: (url) =>
      `Your digital products should keep earning even while you sleep.\n\nI run my store, courses, and payouts on ZivanaHub.\n\nLaunch yours in 2 minutes: ${url}`,
  },
  {
    id: 'good-at',
    label: "What you're good at",
    bg: '#C82222',
    textColor: '#FDF1E3',
    brandBadgeBg: '#A61B1B',
    brandBadgeText: '#FDF1E3',
    footerBg: '#F4E4CE',
    footerText: '#1D1714',
    avatarBg: '#C4E7DD',
    avatarText: '#0F4C46',
    caption: (url) =>
      `Stop giving away everything for free when people will happily pay for a clear system.\n\nPackage your skills on ZivanaHub and get paid straight to your bank: ${url}`,
  },
];

function getShortStoreName(studioName: string, creatorName: string): string {
  const cleaned = studioName.trim();
  if (cleaned && cleaned !== 'My Store' && cleaned !== 'Your Studio') {
    return cleaned.length > 14 ? cleaned.split(' ')[0] : cleaned;
  }
  const first = creatorName.trim().split(' ')[0];
  return first ? `${first}'s` : 'My Store';
}

function buildArtworkSvg(id: PromoPoster['id'], shortStore: string): string {
  const safeStore = shortStore.replace(/[&<>"]/g, '');
  if (id === 'opening-soon') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 215" fill="none">
      <ellipse cx="160" cy="202" rx="138" ry="8" fill="#E8BFA8" opacity="0.7"/>
      <rect x="40" y="92" width="240" height="106" rx="4" fill="#63C7AC"/>
      <rect x="40" y="92" width="240" height="14" fill="#184C3F" opacity="0.18"/>
      <rect x="30" y="20" width="260" height="44" rx="8" fill="#0F352C"/>
      <text x="160" y="49" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="22">${safeStore}</text>
      <path d="M30 60 H290 V86 C290 96 276 96 270 86 C264 96 250 96 244 86 C238 96 224 96 218 86 C212 96 198 96 192 86 C186 96 172 96 166 86 C160 96 146 96 140 86 C134 96 120 96 114 86 C108 96 94 96 88 86 C82 96 68 96 62 86 C56 96 42 96 36 86 C32 91 30 89 30 86 Z" fill="#184C3F"/>
      <rect x="56" y="60" width="22" height="32" rx="10" fill="#FFFFFF"/>
      <rect x="108" y="60" width="22" height="32" rx="10" fill="#FFFFFF"/>
      <rect x="160" y="60" width="22" height="32" rx="10" fill="#FFFFFF"/>
      <rect x="212" y="60" width="22" height="32" rx="10" fill="#FFFFFF"/>
      <rect x="264" y="60" width="22" height="32" rx="10" fill="#FFFFFF"/>
      <rect x="54" y="106" width="138" height="72" rx="5" fill="#123C32"/>
      <rect x="60" y="112" width="126" height="60" rx="3" fill="#E8DCCB"/>
      <path d="M60 124 H186 M60 136 H186 M60 148 H186 M60 160 H186" stroke="#CFC1AD" stroke-width="2"/>
      <g transform="rotate(-7 123 144)">
        <line x1="94" y1="126" x2="123" y2="112" stroke="#184C3F" stroke-width="1.5"/>
        <line x1="152" y1="126" x2="123" y2="112" stroke="#184C3F" stroke-width="1.5"/>
        <rect x="74" y="128" width="98" height="30" rx="4" fill="#FFFFFF" stroke="#E5DDD0" stroke-width="1.5"/>
        <text x="123" y="148" text-anchor="middle" fill="#B63D2E" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="13.5">Opening soon</text>
      </g>
      <rect x="210" y="108" width="54" height="90" rx="4" fill="#0F352C"/>
      <rect x="218" y="116" width="38" height="38" rx="3" fill="#2A6B5B"/>
      <circle cx="252" cy="166" r="4" fill="#F2D070"/>
      <rect x="34" y="194" width="252" height="8" rx="3" fill="#123C32"/>
    </svg>`;
  }

  if (id === 'day-one') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 235" fill="none">
      <g transform="rotate(-4 140 120)">
        <rect x="58" y="28" width="166" height="190" rx="14" fill="#E3B3C7" opacity="0.75" transform="translate(8 9)"/>
        <rect x="58" y="28" width="166" height="190" rx="14" fill="#F4F1F2" stroke="#E5DFE3" stroke-width="1.5" transform="translate(4 5)"/>
        <rect x="58" y="28" width="166" height="190" rx="14" fill="#FFFFFF" stroke="#ECE6E9" stroke-width="1.5"/>
        <path d="M58 42 C58 34.268 64.268 28 72 28 H210 C217.732 28 224 34.268 224 42 V78 H58 V42 Z" fill="#D61F4B"/>
        <rect x="94" y="11" width="10" height="34" rx="5" fill="#4A0E2E"/>
        <rect x="178" y="11" width="10" height="34" rx="5" fill="#4A0E2E"/>
        <circle cx="99" cy="44" r="5" fill="#7D102E"/>
        <circle cx="183" cy="44" r="5" fill="#7D102E"/>
        <text x="141" y="64" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="900" font-size="30" letter-spacing="4">DAY</text>
        <text x="141" y="182" text-anchor="middle" fill="#420A26" font-family="system-ui, sans-serif" font-weight="900" font-size="112">1</text>
      </g>
    </svg>`;
  }

  if (id === 'offline') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 225" fill="none">
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stop-color="#FFE28A" stop-opacity="0.55"/>
          <stop offset="45%" stop-color="#F5B94C" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#0E1A2F" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="brassStem" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#A67E35"/>
          <stop offset="50%" stop-color="#EED183"/>
          <stop offset="100%" stop-color="#8B6829"/>
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="108" rx="145" ry="96" fill="url(#lampGlow)"/>
      <ellipse cx="160" cy="198" rx="92" ry="12" fill="#060B14" opacity="0.55"/>
      <path d="M126 196 C126 184 194 184 194 196 V202 H126 Z" fill="url(#brassStem)"/>
      <rect x="155" y="96" width="10" height="94" rx="4" fill="url(#brassStem)"/>
      <ellipse cx="160" cy="106" rx="16" ry="12" fill="#FFF2B8"/>
      <path d="M108 32 H212 L236 96 C230 103 220 103 214 96 C208 103 198 103 192 96 C186 103 176 103 170 96 C164 103 156 103 150 96 C144 103 134 103 128 96 C122 103 112 103 106 96 C100 103 90 103 84 96 Z" fill="#EFE4CC"/>
      <path d="M116 32 H130 L114 98 C108 101 102 100 98 96 Z" fill="#1C4235"/>
      <path d="M142 32 H158 L150 98 C144 101 138 101 134 96 Z" fill="#1C4235"/>
      <path d="M168 32 H184 L190 98 C184 101 178 101 172 96 Z" fill="#1C4235"/>
      <path d="M196 32 H208 L226 96 C220 101 214 100 210 96 Z" fill="#1C4235"/>
      <path d="M156 196 C112 196 64 190 66 204 C68 217 128 216 184 210" stroke="#DFD4BD" stroke-width="5.5" stroke-linecap="round"/>
      <g transform="rotate(8 206 209)">
        <rect x="184" y="198" width="28" height="22" rx="4" fill="#EFE5D2" stroke="#C5B99E" stroke-width="1.5"/>
        <rect x="212" y="203" width="12" height="3.5" rx="1" fill="#A39B8A"/>
        <rect x="212" y="212" width="12" height="3.5" rx="1" fill="#A39B8A"/>
      </g>
    </svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" fill="none">
    <defs>
      <linearGradient id="tubeMetal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ECEAE4"/>
        <stop offset="45%" stop-color="#CFCAC0"/>
        <stop offset="100%" stop-color="#8A8479"/>
      </linearGradient>
      <linearGradient id="coinGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FBE08B"/>
        <stop offset="60%" stop-color="#D7A742"/>
        <stop offset="100%" stop-color="#9A711E"/>
      </linearGradient>
    </defs>
    <ellipse cx="176" cy="200" rx="116" ry="11" fill="#7D0E0E" opacity="0.5"/>
    <g transform="rotate(-14 148 164)">
      <ellipse cx="122" cy="176" rx="20" ry="18" fill="#8C867B"/>
      <ellipse cx="120" cy="174" rx="16" ry="14" fill="#D5D0C6" stroke="#A6A095" stroke-width="1.5"/>
      <path d="M108 172 H132 M110 166 H130 M110 178 H130" stroke="#9D978C" stroke-width="1.5"/>
    </g>
    <g transform="rotate(34 128 96)">
      <rect x="44" y="54" width="128" height="72" rx="10" fill="url(#tubeMetal)"/>
      <path d="M36 52 H52 V128 H36 Z" rx="3" fill="#9E988E"/>
      <path d="M40 52 V128 M45 52 V128 M50 52 V128" stroke="#6E6960" stroke-width="1.2"/>
      <rect x="74" y="64" width="66" height="52" rx="4" fill="#F8F3EA" opacity="0.92"/>
      <path d="M84 80 H130 M84 92 H120 M84 104 H110" stroke="#D1C7B8" stroke-width="3" stroke-linecap="round"/>
      <path d="M172 64 L198 76 V104 L172 116 Z" fill="#A6A096"/>
      <rect x="196" y="80" width="16" height="20" rx="2" fill="#7E786E"/>
      <ellipse cx="212" cy="90" rx="4" ry="8" fill="#3D3832"/>
    </g>
    <ellipse cx="192" cy="148" rx="20" ry="20" fill="url(#coinGold)" stroke="#7F5C16" stroke-width="2"/>
    <ellipse cx="192" cy="148" rx="13" ry="13" stroke="#FEF3C7" stroke-width="1" opacity="0.7"/>
    <ellipse cx="216" cy="164" rx="21" ry="21" fill="url(#coinGold)" stroke="#7F5C16" stroke-width="2"/>
    <ellipse cx="216" cy="164" rx="14" ry="14" stroke="#FEF3C7" stroke-width="1" opacity="0.7"/>
    <ellipse cx="240" cy="179" rx="21" ry="21" fill="url(#coinGold)" stroke="#7F5C16" stroke-width="2"/>
    <ellipse cx="240" cy="179" rx="14" ry="14" stroke="#FEF3C7" stroke-width="1" opacity="0.7"/>
    <ellipse cx="264" cy="192" rx="21" ry="21" fill="url(#coinGold)" stroke="#7F5C16" stroke-width="2"/>
    <text x="264" y="199" text-anchor="middle" fill="#6F4C0C" font-family="system-ui, sans-serif" font-weight="900" font-size="18">₦</text>
  </svg>`;
}

function PosterCardVisual({
  poster,
  shortStore,
  creatorName,
  initials,
  qrImgUrl,
  size = 'grid',
}: {
  poster: PromoPoster;
  shortStore: string;
  creatorName: string;
  initials: string;
  qrImgUrl: string;
  size?: 'grid' | 'modal' | 'story';
}) {
  const isStory = size === 'story';
  const pad = size === 'grid' ? 'p-4' : 'p-5';
  const svgMarkup = buildArtworkSvg(poster.id, shortStore);

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/5 ${
        isStory ? 'aspect-[9/14]' : 'aspect-[4/5]'
      }`}
      style={{ backgroundColor: poster.bg, color: poster.textColor }}
    >
      {/* Top Area */}
      <div className={`${pad} pb-2 flex flex-col flex-1 justify-between min-h-0`}>
        {/* Brand chip */}
        <div className="inline-flex items-center gap-1.5 self-start">
          <span
            className="h-4.5 w-4.5 rounded-[5px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: poster.brandBadgeBg, color: poster.brandBadgeText }}
          >
            <ArrowUpRight className="h-3 w-3" strokeWidth={2.75} />
          </span>
          <span className="text-[11px] font-bold tracking-tight">ZivanaHub</span>
        </div>

        {/* Poster-specific headline + illustrated artwork */}
        {poster.id === 'opening-soon' && (
          <div className="flex flex-col justify-between flex-1 pt-2 gap-1.5 min-h-0">
            <p
              className={`font-extrabold leading-[1.08] tracking-tight ${
                size === 'grid' ? 'text-[17px]' : 'text-[20px]'
              }`}
            >
              My online store
              <br />
              is opening soon.
            </p>
            <div
              className="w-full mt-auto"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        )}

        {poster.id === 'day-one' && (
          <div className="flex flex-col justify-between flex-1 pt-1 gap-2 min-h-0">
            <div
              className="w-[82%] mx-auto my-auto"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
            <div className="space-y-0.5">
              <p
                className={`font-extrabold leading-[1.1] tracking-tight ${
                  size === 'grid' ? 'text-[16px]' : 'text-[19px]'
                }`}
              >
                of selling my own work.
              </p>
              <p className="text-[11px] font-medium opacity-80">Who&apos;s starting with me?</p>
            </div>
          </div>
        )}

        {poster.id === 'offline' && (
          <div className="flex flex-col justify-between flex-1 pt-2 gap-2 min-h-0">
            <p
              className={`font-extrabold leading-[1.08] tracking-tight ${
                size === 'grid' ? 'text-[17px]' : 'text-[20px]'
              }`}
            >
              Keep selling even
              <br />
              when you&apos;re offline.
            </p>
            <div
              className="w-full mt-auto"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        )}

        {poster.id === 'good-at' && (
          <div className="flex flex-col justify-between flex-1 pt-2 gap-2 min-h-0">
            <p
              className={`font-black uppercase leading-[1.02] tracking-tight ${
                size === 'grid' ? 'text-[17.5px]' : 'text-[21px]'
              }`}
            >
              Get paid for being
              <br />
              good at what you do.
            </p>
            <div
              className="w-full mt-auto"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        )}
      </div>

      {/* Bottom Identity + QR Bar */}
      <div
        className={`flex items-center justify-between gap-2 px-4 py-3 ${
          poster.id === 'offline' || poster.id === 'good-at' ? 'border-t border-black/5' : ''
        }`}
        style={{ backgroundColor: poster.footerBg, color: poster.footerText }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-7 w-7 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0"
            style={{ backgroundColor: poster.avatarBg, color: poster.avatarText }}
          >
            {initials}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold truncate leading-tight">{creatorName}</p>
            <p className="text-[9.5px] opacity-80 truncate leading-tight mt-0.5">
              Scan to start on ZivanaHub
            </p>
          </div>
        </div>
        {qrImgUrl && (
          <img
            src={qrImgUrl}
            alt="Referral QR code"
            className="h-9 w-9 rounded bg-white p-0.5 shrink-0 border border-black/10"
          />
        )}
      </div>
    </div>
  );
}

export default function ReferralsPage() {
  const { notify } = useApp();
  const [data, setData] = useState<ReferralData | null>(null);
  const [profile, setProfile] = useState<AuthMe | null>(null);
  const [copied, setCopied] = useState(false);
  const [activePoster, setActivePoster] = useState<PromoPoster | null>(null);
  const [posterFormat, setPosterFormat] = useState<'post' | 'story'>('post');
  const [captionDraft, setCaptionDraft] = useState('');

  const load = useCallback(async () => {
    try {
      const [refRes, meRes] = await Promise.all([
        apiFetch<ReferralData>('/workspace/referrals').catch(() => null),
        apiFetch<AuthMe>('/auth/me').catch(() => null),
      ]);
      if (refRes) setData(refRes);
      if (meRes) setProfile(meRes);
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

  const creatorName = (data?.creatorName || profile?.fullName || 'Creator').trim();
  const studioName = (data?.studioName || profile?.studioName || 'My Store').trim();
  const shortStore = getShortStoreName(studioName, creatorName);
  const initials =
    creatorName
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ZH';

  const qrImgUrl = shareReferralUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(shareReferralUrl)}`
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

  const downloadPosterImage = async (poster: PromoPoster) => {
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

    // Brand badge top-left
    ctx.fillStyle = poster.brandBadgeBg;
    ctx.beginPath();
    ctx.roundRect(76, 76, 52, 52, 12);
    ctx.fill();
    ctx.strokeStyle = poster.brandBadgeText;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(92, 112);
    ctx.lineTo(112, 92);
    ctx.moveTo(97, 92);
    ctx.lineTo(112, 92);
    ctx.lineTo(112, 107);
    ctx.stroke();

    ctx.fillStyle = poster.textColor;
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('ZivanaHub', 146, 114);

    // Headline
    ctx.fillStyle = poster.textColor;
    const headY = posterFormat === 'story' ? 290 : 230;
    if (poster.id === 'opening-soon') {
      ctx.font = '800 76px system-ui, -apple-system, sans-serif';
      ctx.fillText('My online store', 76, headY);
      ctx.fillText('is opening soon.', 76, headY + 86);
    } else if (poster.id === 'offline') {
      ctx.font = '800 76px system-ui, -apple-system, sans-serif';
      ctx.fillText('Keep selling even', 76, headY);
      ctx.fillText("when you're offline.", 76, headY + 86);
    } else if (poster.id === 'good-at') {
      ctx.font = '900 78px system-ui, -apple-system, sans-serif';
      ctx.fillText('GET PAID FOR BEING', 76, headY);
      ctx.fillText('GOOD AT WHAT YOU DO.', 76, headY + 88);
    }

    // Draw SVG Artwork cleanly
    const svgString = buildArtworkSvg(poster.id, shortStore);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    try {
      const artImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = svgUrl;
      });
      const artW = poster.id === 'day-one' ? 760 : 900;
      const artH = poster.id === 'day-one' ? 640 : 610;
      const artX = (w - artW) / 2;
      const artY = poster.id === 'day-one' ? (posterFormat === 'story' ? 320 : 200) : h - 220 - artH;
      ctx.drawImage(artImg, artX, artY, artW, artH);
    } catch {
      // ignore svg decode fallback
    } finally {
      URL.revokeObjectURL(svgUrl);
    }

    if (poster.id === 'day-one') {
      const subY = posterFormat === 'story' ? 1120 : 960;
      ctx.fillStyle = poster.textColor;
      ctx.font = '800 70px system-ui, -apple-system, sans-serif';
      ctx.fillText('of selling my own work.', 76, subY);
      ctx.font = '600 36px system-ui, -apple-system, sans-serif';
      ctx.globalAlpha = 0.85;
      ctx.fillText("Who's starting with me?", 76, subY + 58);
      ctx.globalAlpha = 1;
    }

    // Footer bar
    const footH = 210;
    const footY = h - footH;
    ctx.fillStyle = poster.footerBg;
    ctx.fillRect(0, footY, w, footH);

    // Avatar circle
    ctx.fillStyle = poster.avatarBg;
    ctx.beginPath();
    ctx.arc(118, footY + footH / 2, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = poster.avatarText;
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(initials, 118, footY + footH / 2 + 11);
    ctx.textAlign = 'left';

    // Creator name & tagline
    ctx.fillStyle = poster.footerText;
    ctx.font = '700 38px system-ui, -apple-system, sans-serif';
    ctx.fillText(creatorName, 184, footY + footH / 2 - 6);
    ctx.font = '500 28px system-ui, -apple-system, sans-serif';
    ctx.globalAlpha = 0.82;
    ctx.fillText('Scan to start yours on ZivanaHub', 184, footY + footH / 2 + 38);
    ctx.globalAlpha = 1;

    // QR Code
    if (qrImgUrl) {
      try {
        const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = qrImgUrl;
        });
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(w - 220, footY + 35, 140, 140, 12);
        ctx.fill();
        ctx.drawImage(qrImg, w - 210, footY + 45, 120, 120);
      } catch {
        // skip QR if CORS blocked
      }
    }

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `zivanahub-${poster.id}-${posterFormat}.png`;
    a.click();
    notify('Social graphic downloaded!');
  };

  return (
    <div className="w-full max-w-6xl space-y-8 pb-6">
      {/* Header Row */}
      <div className="pb-5 border-b border-[#E5E7EB]">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Refer &amp; <span className="ed-dash-accent">Earn.</span>
        </h1>
        <p className="text-[14.5px] text-[#374151] mt-1">
          Invite other creators to launch on ZivanaHub and earn{' '}
          <strong className="text-[#0B1628]">
            {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')}
          </strong>{' '}
          for every creator who joins with your link.
        </p>
      </div>

      {/* 3-Column Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#D1D5DB] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
        <div className="p-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Referred Creators
          </p>
          <p className="text-2xl font-bold font-mono text-[#111827] mt-1">
            {data?.referredCount ?? 0}
          </p>
          <p className="text-[12.5px] text-[#4B5563] mt-0.5">Active studios invited</p>
        </div>

        <div className="p-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Bonus Per Creator
          </p>
          <p className="text-2xl font-bold font-mono text-[#111827] mt-1">
            {formatMoney(data?.bonusPerCreatorNgn || 1500, 'NGN')}
          </p>
          <p className="text-[12.5px] text-[#4B5563] mt-0.5">Credited per qualified signup</p>
        </div>

        <div className="p-5">
          <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Total Referral Rewards
          </p>
          <p className="text-2xl font-bold font-mono text-[#0F766E] mt-1">
            {formatMoney(data?.totalEarnedNgn || 0, 'NGN')}
          </p>
          <p className="text-[12.5px] text-[#4B5563] mt-0.5">Settled to your payout balance</p>
        </div>
      </div>

      {/* Personal Referral Link Card */}
      <div className="rounded-2xl bg-white border border-[#D1D5DB] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-[#111827]">Your Personal Referral Link</h2>
            <p className="text-[13px] text-[#374151] mt-0.5">
              Share on WhatsApp, X, YouTube, or your newsletter to track signups automatically.
            </p>
          </div>
          {data?.code && (
            <span className="px-2.5 py-1 rounded-md bg-[#F3F4F6] border border-[#D1D5DB] font-mono text-xs font-bold text-[#111827]">
              Code: {data.code}
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-2.5">
          <input
            type="text"
            readOnly
            value={shareReferralUrl || 'Loading...'}
            aria-label="Personal referral link"
            className="flex-1 h-10 px-3.5 rounded-xl bg-[#F9FAFB] border border-[#CBD5E1] font-mono text-[13px] text-[#111827] font-medium focus:outline-none"
          />
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={copyLink}
              className="h-10 px-4 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Referral Link'}
            </button>
            {shareReferralUrl && (
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Launch your digital product storefront on ZivanaHub for free using my invite link: ${shareReferralUrl}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="h-10 px-4 rounded-xl bg-white hover:bg-[#F3F4F6] border border-[#CBD5E1] text-[#111827] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition"
              >
                <Share2 className="h-4 w-4" /> WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Ready to Post Illustrated Social Graphics */}
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold tracking-tight text-[#111827]">Ready to post</h2>
            <p className="text-[13.5px] text-[#4B5563]">Your link is already in each one.</p>
          </div>
          <button
            type="button"
            onClick={() => openPosterModal(PROMO_POSTERS[0])}
            className="text-[13px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
          >
            Preview &amp; download
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROMO_POSTERS.map((poster) => (
            <div key={poster.id} className="space-y-2.5">
              <button
                type="button"
                onClick={() => openPosterModal(poster)}
                className="w-full text-left rounded-2xl shadow-[0_8px_24px_rgba(11,22,40,0.08)] hover:shadow-[0_14px_34px_rgba(11,22,40,0.14)] hover:-translate-y-0.5 transition cursor-pointer overflow-hidden block"
              >
                <PosterCardVisual
                  poster={poster}
                  shortStore={shortStore}
                  creatorName={creatorName}
                  initials={initials}
                  qrImgUrl={qrImgUrl}
                  size="grid"
                />
              </button>
              <p className="text-[13.5px] font-semibold text-[#111827]">{poster.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Referred Creators Table */}
      <div className="rounded-2xl bg-white border border-[#D1D5DB] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-[#111827]">Creators You Referred</h2>
          <span className="text-[12.5px] text-[#4B5563] font-medium">
            {data?.referred.length || 0} total
          </span>
        </div>
        {!data || data.referred.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Gift className="h-6 w-6 text-[#0F766E] mx-auto" />
            <p className="text-[14.5px] font-semibold text-[#111827]">No referred creators yet</p>
            <p className="text-[13px] text-[#4B5563]">
              Share your link or download one of the Ready-to-Post graphics above to invite creators.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[12px] text-[#374151] uppercase tracking-wider">
                  <th className="px-6 py-3 font-semibold">Creator</th>
                  <th className="px-6 py-3 font-semibold">Products</th>
                  <th className="px-6 py-3 font-semibold">Joined</th>
                  <th className="px-6 py-3 font-semibold text-right">Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {data.referred.map((r) => (
                  <tr key={r.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-[#111827]">{r.studioName}</p>
                      <p className="text-[12px] text-[#4B5563]">{r.fullName}</p>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[#111827]">{r.productsCount}</td>
                    <td className="px-6 py-3.5 text-[#374151]">{r.joinedAt}</td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-[#0F766E]">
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
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#D1D5DB] shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-[#111827]">{activePoster.label}</h3>
              <button
                type="button"
                onClick={() => setActivePoster(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5">
                <PosterCardVisual
                  poster={activePoster}
                  shortStore={shortStore}
                  creatorName={creatorName}
                  initials={initials}
                  qrImgUrl={qrImgUrl}
                  size={posterFormat === 'story' ? 'story' : 'modal'}
                />
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex p-1 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] text-[13px]">
                  {(['post', 'story'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setPosterFormat(fmt)}
                      className={`px-3.5 py-1.5 rounded-lg capitalize cursor-pointer transition ${
                        posterFormat === fmt
                          ? 'bg-white text-[#111827] font-semibold shadow-xs'
                          : 'text-[#374151] font-medium'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="ref-caption"
                    className="block text-[13px] font-semibold text-[#111827] mb-1.5"
                  >
                    Caption
                  </label>
                  <textarea
                    id="ref-caption"
                    rows={8}
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[13.5px] text-[#111827] leading-relaxed focus:outline-none focus:border-[#0B1628]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(captionDraft);
                      notify('Caption copied!');
                    }}
                    className="px-4 py-2 rounded-xl border border-[#CBD5E1] hover:bg-[#F3F4F6] text-[13px] font-semibold text-[#111827] cursor-pointer"
                  >
                    Copy caption
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPosterImage(activePoster)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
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
