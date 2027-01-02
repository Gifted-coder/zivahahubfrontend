'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Copy,
  FileText,
  Heart,
  Landmark,
  Layers,
  PlayCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from './AppContext';
import { apiFetch, CURRENCIES, CurrencyCode, formatCompactMoney, formatMoney } from '@/lib/api';

interface DashboardData {
  currency: CurrencyCode;
  range: '7d' | '30d' | '90d';
  kpis: {
    netEarnings: number;
    grossVolume: number;
    cleared: number;
    clearingSoon: number;
    nextClearAt?: string | null;
    avgOrder: number;
    activeProducts: number;
    growthPercent: number;
  };
  milestone: {
    currentTier: string;
    nextTier: string;
    percent: number;
    currentAmount: number;
    targetAmount: number;
  };
  recentSales: Array<{
    id: string;
    customerName: string;
    customerInitials: string;
    avatarColor: string;
    productTitle: string;
    createdAt: string;
    net: number;
    fee: number;
  }>;
  chartSeries: Array<{ label: string; gross: number; net: number }>;
  revenueByFormat: Array<{ format: string; percent: number; amount: number }>;
  completedOrders: { count: number; deltaLabel: string; peakLabel: string; matrix: number[] };
  customersSummary: { count: number; verifiedPercent: number; highLabel: string; matrix: number[] };
  fulfilment: {
    automaticRate: number;
    bankConnected: boolean;
    storeUrl: string;
    note: string;
  };
  analytics?: {
    totalViews: number;
    views30d: number;
    conversionRate: number;
  };
}

const EMPTY_DASHBOARD: DashboardData = {
  currency: 'NGN',
  range: '30d',
  kpis: {
    netEarnings: 0,
    grossVolume: 0,
    cleared: 0,
    clearingSoon: 0,
    avgOrder: 0,
    activeProducts: 0,
    growthPercent: 0,
  },
  milestone: {
    currentTier: 'Rising Studio',
    nextTier: 'Pro Creator',
    percent: 0,
    currentAmount: 0,
    targetAmount: 1000000,
  },
  recentSales: [],
  chartSeries: [],
  revenueByFormat: [],
  completedOrders: { count: 0, deltaLabel: '0 paid', peakLabel: 'No orders yet', matrix: [0, 0, 0, 0, 0, 0, 0] },
  customersSummary: { count: 0, verifiedPercent: 100, highLabel: 'No buyers yet', matrix: [0, 0, 0, 0, 0, 0, 0] },
  fulfilment: {
    automaticRate: 100,
    bankConnected: true,
    storeUrl: 'zivanahub.com',
    note: 'Files & Telegram invites unlock immediately after verified payment',
  },
};

function DotMatrix({ values, color }: { values: number[]; color: string }) {
  const rows = 4;
  return (
    <div className="flex items-end gap-1.5">
      {values.map((val, colIdx) => (
        <div key={colIdx} className="flex flex-col-reverse gap-1">
          {Array.from({ length: rows }).map((_, rowIdx) => {
            const active = rowIdx < val;
            return (
              <span
                key={rowIdx}
                className="h-1.5 w-1.5 rounded-full transition-all"
                style={{
                  backgroundColor: active ? color : '#E8E5DC',
                  opacity: active ? 0.45 + (rowIdx + 1) * 0.14 : 0.7,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

function SmoothAreaChart({
  data,
  currency,
}: {
  data: Array<{ label: string; gross: number; net: number }>;
  currency: CurrencyCode;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const width = 640;
  const height = 220;
  const padX = 48;
  const padY = 20;
  const maxVal = Math.max(...data.map((d) => Math.max(d.gross, d.net)), 1) * 1.15;

  const getX = (i: number) =>
    data.length === 1 ? width / 2 : padX + (i / (data.length - 1)) * (width - padX * 1.3);
  const getY = (v: number) => height - padY - (v / maxVal) * (height - padY * 2.2);

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      const cx = (curr.x + next.x) / 2;
      d += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
    }
    return d;
  };

  const netPts = data.map((d, i) => ({ x: getX(i), y: getY(d.net) }));
  const grossPts = data.map((d, i) => ({ x: getX(i), y: getY(d.gross) }));

  const netLine = buildSmoothPath(netPts);
  const grossLine = buildSmoothPath(grossPts);
  const areaPath =
    netPts.length > 0
      ? `${netLine} L ${netPts[netPts.length - 1].x} ${height - padY} L ${netPts[0].x} ${height - padY} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => ({
    value: maxVal * r,
    y: getY(maxVal * r),
  }));

  return (
    <div className="relative w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height + 16}`} className="w-full h-[225px] overflow-visible">
        <defs>
          <linearGradient id="zivanaTealFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#001F3F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#001F3F" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((t, idx) => (
          <g key={idx}>
            <line
              x1={padX}
              x2={width - 14}
              y1={t.y}
              y2={t.y}
              stroke="#ECE9E0"
              strokeDasharray={idx === 0 ? undefined : '3 4'}
            />
            <text
              x={padX - 8}
              y={t.y + 3}
              textAnchor="end"
              className="fill-[#8C9098] text-[10px] font-mono"
            >
              {formatCompactMoney(t.value, currency)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill="url(#zivanaTealFill)" />
        <path
          d={grossLine}
          fill="none"
          stroke="#4361EE"
          strokeWidth="1.75"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <path d={netLine} fill="none" stroke="#001F3F" strokeWidth="2.5" strokeLinecap="round" />

        {data.map((d, i) => (
          <g
            key={d.label}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer"
          >
            <circle
              cx={netPts[i].x}
              cy={netPts[i].y}
              r={hovered === i ? 5 : 3}
              fill="#FFFFFF"
              stroke="#001F3F"
              strokeWidth="2.5"
            />
            <text
              x={netPts[i].x}
              y={height + 6}
              textAnchor="middle"
              className="fill-[#8C9098] text-[10px]"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>

      {hovered !== null && data[hovered] && (
        <div className="absolute top-2 right-3 rounded-xl bg-[#16191D] text-white px-3 py-2 text-xs shadow-lg pointer-events-none">
          <p className="font-semibold text-white/80 mb-1">{data[hovered].label}</p>
          <p className="font-mono">Net: {formatMoney(data[hovered].net, currency)}</p>
          <p className="font-mono text-[#93A8FF]">
            Gross: {formatMoney(data[hovered].gross, currency)}
          </p>
        </div>
      )}
    </div>
  );
}

function MilestoneGauge({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const angle = -90 + (clamped / 100) * 180;

  return (
    <div className="relative flex flex-col items-center justify-center pt-2">
      <svg viewBox="0 0 200 112" className="w-48 h-28">
        <path
          d="M 24 98 A 76 76 0 0 1 62 33"
          fill="none"
          stroke="#E76F51"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 68 30 A 76 76 0 0 1 116 25"
          fill="none"
          stroke="#D97736"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 122 27 A 76 76 0 0 1 162 56"
          fill="none"
          stroke="#001F3F"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M 166 62 A 76 76 0 0 1 176 98"
          fill="none"
          stroke="#4361EE"
          strokeWidth="15"
          strokeLinecap="round"
        />
        {/* Needle */}
        <g transform={`translate(100, 98) rotate(${angle})`}>
          <line x1="0" y1="0" x2="0" y2="-52" stroke="#16191D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6" fill="#16191D" />
          <circle cx="0" cy="0" r="2.5" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
}

const FORMAT_BAR_CLASSES = [
  'stripe-bar-teal',
  'stripe-bar-indigo',
  'stripe-bar-amber',
  'stripe-bar-coral',
];
const FORMAT_DOT_COLORS = ['#001F3F', '#4361EE', '#D97736', '#E76F51'];

export function CreatorDashboard() {
  const router = useRouter();
  const { currency, setCurrency, notify } = useApp();
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [data, setData] = useState<DashboardData>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<DashboardData>(
        `/dashboard?currency=${currency}&range=${range}`,
      );
      setData(res);
    } catch {
      setData((prev) => ({ ...prev, currency, range }));
    } finally {
      setLoading(false);
    }
  }, [currency, range]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleQuickPayout = async () => {
    const cleared = Number(data.kpis.cleared) || 0;
    const clearingSoon = Number(data.kpis.clearingSoon) || 0;
    if (cleared < 100) {
      if (clearingSoon > 0) {
        notify(
          `Your ${formatMoney(clearingSoon, currency)} is still clearing (24h T+1 settlement) and will unlock automatically.`,
        );
      } else {
        notify('No cleared balance available for payout yet.');
      }
      return;
    }
    try {
      await apiFetch('/payments/payouts', {
        method: 'POST',
        body: JSON.stringify({ amountNgn: cleared }),
      });
      notify('Payout request submitted to your verified payout bank');
      router.push('/payments?tab=payouts');
    } catch (err: any) {
      const msg = err?.message || 'Link a payout bank in Settings before requesting a payout';
      notify(msg);
      const lower = msg.toLowerCase();
      if (lower.includes('kyc') && !lower.includes('under review')) {
        router.push('/settings?tab=kyc');
      } else if (lower.includes('bank')) {
        router.push('/settings?tab=payouts');
      }
    }
  };

  const [showFullOverview, setShowFullOverview] = useState(false);
  const isFirstTimeEmpty =
    !loading && data.kpis.activeProducts === 0 && data.recentSales.length === 0 && !showFullOverview;

  if (isFirstTimeEmpty) {
    const storeSlug = data.fulfilment?.storeUrl || 'zivanahub.com';
    const storeHandle = storeSlug.split('/').pop() || '';
    const displayStoreUrl = storeHandle ? `${storeHandle}.zivanahub.com` : 'zivanahub.com';
    const storeHref = storeHandle ? `https://${storeHandle}.zivanahub.com` : '/storefront';

    const QUICK_FORMATS = [
      {
        format: 'Ebooks',
        title: 'Ebook / PDF',
        desc: 'Playbooks, guides & digital books',
        icon: BookOpen,
        popular: true,
      },
      {
        format: 'Courses',
        title: 'Online Course',
        desc: 'Video modules, drip lessons & certificates',
        icon: PlayCircle,
      },
      {
        format: 'UI Kits',
        title: 'Design Kit & UI',
        desc: 'Figma systems, code kits & ZIP bundles',
        icon: Layers,
      },
      {
        format: 'Templates',
        title: 'Templates & Docs',
        desc: 'Notion workspaces, sheets & SOPs',
        icon: FileText,
      },
      {
        format: 'Communities',
        title: 'Paid Community',
        desc: 'Automated Telegram & WhatsApp access',
        icon: Users,
      },
      {
        format: 'Bookings',
        title: '1:1 Bookings & Events',
        desc: 'Paid sessions & QR event tickets',
        icon: Calendar,
      },
    ];

    return (
      <div className="w-full max-w-6xl mx-auto space-y-6 pb-8">
        {/* Top Live Storefront Strip */}
        <div className="rounded-xl bg-[#EBF7F5] border border-[#CBECE6] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#0B1628] min-w-0">
            <span className="h-2 w-2 rounded-full bg-[#0D9488] shrink-0" />
            <span className="font-bold">Your store is live:</span>
            <span className="text-[#334155] truncate">
              Share{' '}
              <Link
                href={storeHref}
                target="_blank"
                className="font-mono font-bold text-[#0D9488] underline"
              >
                {displayStoreUrl}
              </Link>{' '}
              to start collecting payments and sending instant downloads.
            </span>
          </div>
          <Link
            href={storeHref}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBECE6] hover:border-[#0D9488] text-xs font-bold text-[#0B1628] transition shrink-0"
          >
            Visit store <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Heading Row */}
        <div>
          <p className="text-xs font-semibold text-[#475569]">Welcome to ZivanaHub</p>
          <div className="flex flex-wrap items-end justify-between gap-3 mt-1">
            <div>
              <h1 className="ed-serif text-[30px] sm:text-[36px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
                What will you <span className="ed-dash-accent">sell first?</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Pick one format to get started — you can add more product types anytime.
              </p>
            </div>
            <Link
              href="/products/new"
              className="text-xs font-bold text-[#0B1628] hover:text-[#0D9488] inline-flex items-center gap-1 transition"
            >
              View all product formats <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 6 Taller Format Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_FORMATS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.format}
                href={`/products/new?format=${encodeURIComponent(item.format)}`}
                className="group rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-5 min-h-[106px] transition flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="h-11 w-11 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] group-hover:bg-[#0B1628] group-hover:text-white group-hover:border-[#0B1628] flex items-center justify-center shrink-0 transition">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[14.5px] font-bold text-[#0B1628]">{item.title}</p>
                      {item.popular && (
                        <span className="px-2 py-0.5 rounded-md bg-[#0B1628] text-white text-[10px] font-bold">
                          Most popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#475569] mt-1 leading-snug">{item.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0B1628] group-hover:translate-x-0.5 shrink-0 transition" />
              </Link>
            );
          })}
        </div>

        {/* Rich Storefront Ready Visual Banner */}
        <div className="relative rounded-2xl bg-[#0B1628] text-white overflow-hidden border border-[#172844] min-h-[210px] flex items-center">
          <img
            src="/images/hero-creator-studio.jpg"
            alt="ZivanaHub creator studio"
            className="hidden md:block absolute right-0 top-0 h-full w-1/2 object-cover object-center opacity-45"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, #0B1628 45%, rgba(11, 22, 40, 0.85) 68%, rgba(11, 22, 40, 0.35) 100%)',
            }}
          />
          <div className="relative z-10 p-7 sm:p-9 max-w-xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 font-bold text-[#5EEAD4]">
                Storefront Ready
              </span>
              <span className="font-mono text-slate-300">{displayStoreUrl}</span>
            </div>
            <h2 className="ed-serif text-2xl sm:text-[28px] font-extrabold leading-tight text-white">
              Launch your storefront &amp; collect instant payouts
            </h2>
            <p className="text-xs sm:text-[13.5px] text-slate-300 leading-relaxed">
              Upload your digital file once, accept Paystack cards, transfers, and USSD across NGN,
              USD, GBP, GHS, KES, ZAR &amp; EUR, and deliver protected downloads automatically.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products/new"
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#0B1628] text-xs font-extrabold transition"
              >
                Create a product
              </Link>
              <Link
                href={storeHref}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition"
              >
                Visit Storefront <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Taller Setup Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/settings"
            className="group rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-6 min-h-[164px] flex flex-col justify-between gap-4 transition"
          >
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] flex items-center justify-center">
                <Landmark className="h-4.5 w-4.5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0B1628] group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-[#0B1628]">Connect payout bank</p>
              <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                Verify your 10-digit NUBAN bank (Moniepoint, GTB, OPay, Access) via Paystack for
                automated T+1 payouts.
              </p>
            </div>
          </Link>

          <Link
            href="/storefront"
            className="group rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-6 min-h-[164px] flex flex-col justify-between gap-4 transition"
          >
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] flex items-center justify-center">
                <Store className="h-4.5 w-4.5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0B1628] group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-[#0B1628]">Customize your storefront</p>
              <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                Pick from 4 studio themes, upload your logo &amp; hero banner, and set your creator
                bio.
              </p>
            </div>
          </Link>

          <Link
            href="/fan-support"
            className="group rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-6 min-h-[164px] flex flex-col justify-between gap-4 transition"
          >
            <div className="flex items-center justify-between">
              <span className="h-10 w-10 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] flex items-center justify-center">
                <Heart className="h-4.5 w-4.5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#0B1628] group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-[#0B1628]">Share your Fan Support link</p>
              <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                No product ready yet? Start receiving direct appreciation and tips from your
                audience today.
              </p>
            </div>
          </Link>
        </div>

        <p className="text-center text-xs text-[#475569] pt-1">
          Your sales, customers, and earnings will show up here after your first sale.{' '}
          <button
            type="button"
            onClick={() => setShowFullOverview(true)}
            className="font-bold text-[#0B1628] underline cursor-pointer bg-transparent border-0 p-0"
          >
            Go to dashboard overview
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Creator <span className="ed-dash-accent">Dashboard.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Live overview across your digital catalog, recent buyers, and automated payouts ({currency})
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="zivana-pill flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#16191D]">
            <span>{CURRENCIES[currency].flag}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={loadDashboard}
            className="zivana-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#16191D] hover:border-[#001F3F]/40 transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Row 1: Hero Earnings + Recent Sales */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Hero Net Earnings Card */}
        <div
          className="xl:col-span-7 zivana-card p-6 relative overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 86% 42%, rgba(0, 31, 63, 0.14) 0%, rgba(42, 157, 143, 0.09) 34%, transparent 64%), linear-gradient(115deg, #F3F7FC 0%, #E7F0FA 52%, #EDF4FA 100%)',
            borderColor: '#D6E2F0',
          }}
        >
          <div className="relative z-10 flex flex-col justify-between h-full gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#E7E4DA] text-xs font-medium text-[#16191D]">
                <span className="h-2 w-2 rounded-full bg-[#001F3F]" />
                Net Store Earnings ({currency})
              </span>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-4xl sm:text-[42px] font-bold tracking-tight font-mono text-[#16191D]">
                  {formatMoney(data.kpis.netEarnings, currency)}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-semibold">
                  <TrendingUp className="h-3.5 w-3.5" />+{data.kpis.growthPercent}%
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-white/90 border border-[#E7E4DA] px-3.5 sm:px-4 py-2.5 sm:min-w-[148px]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64686F]">
                    <span className="h-2 w-2 rounded-full bg-[#2A9D8F] shrink-0" />
                    Cleared
                  </div>
                  <p className="mt-0.5 text-[15px] font-bold font-mono text-[#16191D] truncate">
                    {formatMoney(data.kpis.cleared, currency)}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/90 border border-[#E7E4DA] px-3.5 sm:px-4 py-2.5 sm:min-w-[148px]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64686F]">
                    <span className="h-2 w-2 rounded-full bg-[#D97736] shrink-0" />
                    Clearing soon
                  </div>
                  <p className="mt-0.5 text-[15px] font-bold font-mono text-[#16191D] truncate">
                    {formatMoney(data.kpis.clearingSoon, currency)}
                  </p>
                  {data.kpis.clearingSoon > 0 && data.kpis.nextClearAt && (() => {
                    const diffMs = new Date(data.kpis.nextClearAt).getTime() - Date.now();
                    if (diffMs <= 0) return null;
                    const hrs = Math.floor(diffMs / 3600000);
                    const mins = Math.max(1, Math.floor((diffMs % 3600000) / 60000));
                    const label = hrs > 0 ? `Clears in ${hrs}h ${mins}m` : `Clears in ${mins}m`;
                    return (
                      <p className="mt-0.5 text-[10.5px] font-semibold text-[#B85F24]">
                        {label}
                      </p>
                    );
                  })()}
                </div>

                <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/90 border border-[#E7E4DA] px-3.5 sm:px-4 py-2.5 sm:min-w-[164px]">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64686F]">
                    <span className="h-2 w-2 rounded-full bg-[#0B1628] shrink-0" />
                    Storefront Views (30d)
                  </div>
                  <p className="mt-0.5 text-[15px] font-bold font-mono text-[#16191D]">
                    {(data.analytics?.views30d ?? 0).toLocaleString()}{' '}
                    <span className="text-[11px] font-semibold text-[#0D9488]">
                      &middot; {data.analytics?.conversionRate ?? 0}% conv.
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                onClick={handleQuickPayout}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-[12.5px] sm:text-[13px] font-semibold shadow-sm transition cursor-pointer"
              >
                <Landmark className="h-4 w-4 shrink-0" />
                Request Payout
              </button>
              <Link
                href="/products/new"
                className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-white hover:bg-[#F7F6F2] text-[#16191D] border border-[#DFDCD1] text-[12.5px] sm:text-[13px] font-semibold transition"
              >
                <Plus className="h-4 w-4 shrink-0" />
                Add Product
              </Link>
            </div>
          </div>

          {/* Decorative Glass Vault Accent */}
          <div className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 w-48 h-48 items-center justify-center pointer-events-none">
            <div className="relative w-36 h-36 rounded-3xl bg-gradient-to-br from-[#001F3F]/20 via-[#2A9D8F]/25 to-[#D97736]/25 border border-white/70 backdrop-blur-md shadow-xl rotate-6 flex flex-col justify-between p-4">
              <div className="flex items-center justify-between">
                <span className="h-6 w-9 rounded-md bg-gradient-to-br from-[#D97736] to-[#F4A261] opacity-90" />
                <span className="text-[10px] font-bold tracking-widest text-[#001F3F]">ZIVANA</span>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-16 rounded-full bg-[#001F3F]/30" />
                <div className="h-1.5 w-24 rounded-full bg-[#001F3F]/15" />
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#001F3F]/80">
                <span>T+1 AUTO</span>
                <span>VERIFIED</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Sales Card */}
        <div className="xl:col-span-5 zivana-card p-6 flex flex-col">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-[15.5px] font-semibold text-[#16191D]">Recent Sales</h2>
              <p className="text-xs text-[#64686F]">Latest verified buyers &amp; proceeds</p>
            </div>
            <Link
              href="/sales"
              className="h-8 w-8 rounded-full border border-[#E7E4DA] flex items-center justify-center text-[#64686F] hover:text-[#001F3F] hover:border-[#001F3F]/40 transition"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3.5 flex-1">
            {data.recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-9 w-9 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: sale.avatarColor }}
                  >
                    {sale.customerInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#16191D] truncate">
                      {sale.customerName}
                    </p>
                    <p className="text-[11.5px] text-[#64686F] truncate">
                      {sale.productTitle} · {sale.createdAt}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13px] font-bold font-mono text-[#001F3F]">
                    +{formatMoney(sale.net, currency)}
                  </p>
                  <p className="text-[11px] font-mono text-[#8C9098]">
                    -{formatMoney(sale.fee, currency)} fee
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Sales & Net Earnings Chart + Right Column (Milestone & Format) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 zivana-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-[16px] font-semibold text-[#16191D]">Sales &amp; Net Earnings</h2>
              <div className="flex items-center gap-4 mt-1 text-xs text-[#64686F]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#001F3F]" />
                  Net Earnings
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#4361EE]" />
                  Gross Sales
                </span>
              </div>
            </div>

            <div className="inline-flex items-center rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA]">
              {(['7d', '30d', '90d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${range === r
                    ? 'bg-[#16191D] text-white shadow-2xs'
                    : 'text-[#64686F] hover:text-[#16191D]'
                    }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* 4 KPI Mini-Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[
              {
                label: 'Gross Volume',
                val: formatCompactMoney(data.kpis.grossVolume, currency),
                dot: '#4361EE',
              },
              {
                label: 'Net Earnings',
                val: formatMoney(data.kpis.netEarnings, currency),
                dot: '#001F3F',
              },
              {
                label: 'Avg Order',
                val: formatMoney(data.kpis.avgOrder, currency),
                dot: '#D97736',
              },
              {
                label: 'Products Live',
                val: `${data.kpis.activeProducts} active`,
                dot: '#E76F51',
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] px-3.5 py-3"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64686F]">
                  <span className="h-2.5 w-1 rounded-full" style={{ backgroundColor: kpi.dot }} />
                  {kpi.label}
                </div>
                <p className="mt-1 text-[16px] font-bold font-mono text-[#16191D] truncate">
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <SmoothAreaChart data={data.chartSeries} currency={currency} />
        </div>

        {/* Right Stack: Studio Milestone + Revenue by Format */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          {/* Studio Milestone */}
          <div className="zivana-card p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[15.5px] font-semibold text-[#16191D]">Studio Milestone</h2>
                <p className="text-xs text-[#64686F]">Next tier: {data.milestone.nextTier}</p>
              </div>
              <Link
                href="/launchpad"
                className="h-8 w-8 rounded-full border border-[#E7E4DA] flex items-center justify-center text-[#64686F] hover:text-[#001F3F]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <MilestoneGauge percent={data.milestone.percent} />

            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-[#64686F] font-medium">
                {data.milestone.percent}% unlocked
              </span>
              <span className="font-mono font-semibold text-[#16191D]">
                {formatCompactMoney(data.milestone.currentAmount, currency)} /{' '}
                {formatCompactMoney(data.milestone.targetAmount, currency)}
              </span>
            </div>
          </div>

          {/* Revenue by Format */}
          <div className="zivana-card p-6 flex-1 flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-[15.5px] font-semibold text-[#16191D]">Revenue by Format</h2>
                <p className="text-xs text-[#64686F]">Share across your top digital lines</p>
              </div>
              <Link
                href="/products"
                className="h-8 w-8 rounded-full border border-[#E7E4DA] flex items-center justify-center text-[#64686F] hover:text-[#001F3F]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-2.5 items-end pt-2">
              {data.revenueByFormat.map((item, idx) => (
                <div key={item.format} className="flex flex-col items-center gap-2">
                  <div className="w-full h-24 rounded-xl stripe-sand border border-[#ECE9E0] flex items-end p-1 overflow-hidden">
                    <div
                      className={`w-full rounded-lg ${FORMAT_BAR_CLASSES[idx % 4]} flex items-start justify-center pt-1.5 text-[11px] font-bold text-white transition-all`}
                      style={{ height: `${Math.max(28, item.percent * 2.1)}%` }}
                    >
                      {item.percent}%
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#64686F] truncate max-w-full">
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: FORMAT_DOT_COLORS[idx % 4] }}
                    />
                    <span className="truncate">{item.format}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Completed Orders + All Customers + Instant Fulfilment */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Completed Orders */}
        <div className="zivana-card p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16191D]">
              <span className="h-2 w-2 rounded-full bg-[#2A9D8F]" />
              Completed Orders
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-[11px] text-[#64686F]">
              {data.completedOrders.peakLabel}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold font-mono text-[#16191D]">
                {data.completedOrders.count}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E8EEF5] text-[#001F3F] text-[11px] font-semibold">
                {data.completedOrders.deltaLabel}
              </span>
            </div>
            <DotMatrix values={data.completedOrders.matrix} color="#2A9D8F" />
          </div>

          <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between text-xs text-[#64686F]">
            <span>Updated automatically with every order</span>
            <Link
              href="/sales/orders"
              className="inline-flex items-center gap-0.5 font-semibold text-[#16191D] hover:text-[#001F3F]"
            >
              View list <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* All Customers */}
        <div className="zivana-card p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16191D]">
              <span className="h-2 w-2 rounded-full bg-[#4361EE]" />
              All Customers
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-[11px] text-[#64686F]">
              {data.customersSummary.highLabel}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold font-mono text-[#16191D]">
                {data.customersSummary.count}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF1FE] text-[#4361EE] text-[11px] font-semibold">
                {data.customersSummary.verifiedPercent}% verified
              </span>
            </div>
            <DotMatrix values={data.customersSummary.matrix} color="#4361EE" />
          </div>

          <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between text-xs text-[#64686F]">
            <span>Synced with email &amp; Telegram access</span>
            <Link
              href="/customers"
              className="inline-flex items-center gap-0.5 font-semibold text-[#16191D] hover:text-[#001F3F]"
            >
              View list <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Instant Fulfilment */}
        <div className="zivana-card p-5 flex flex-col justify-between gap-4 bg-gradient-to-br from-[#FBF6EE] via-[#F4F8F8] to-[#EAEFF9]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/85 border border-[#E7E4DA] text-[11px] font-semibold text-[#16191D]">
              <Sparkles className="h-3 w-3 text-[#D97736]" />
              Instant Fulfilment
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#16191D] text-white text-[11px] font-semibold">
              Bank Connected
            </span>
          </div>

          <div>
            <p className="text-2xl font-bold tracking-tight text-[#16191D]">
              {data.fulfilment.automaticRate}% Automatic
            </p>
            <p className="text-xs text-[#64686F] mt-1">{data.fulfilment.note}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center justify-between px-3.5 py-2 rounded-full bg-white/90 border border-[#E7E4DA] text-xs font-mono text-[#16191D]">
              <span className="truncate">{data.fulfilment.storeUrl}</span>
              <button
                onClick={() => notify(`Copied https://${data.fulfilment.storeUrl}`)}
                className="inline-flex items-center gap-1 font-sans font-semibold text-[#001F3F] hover:underline ml-2 cursor-pointer"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
            </div>
            <div className="h-8 w-8 rounded-full bg-[#001F3F] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
