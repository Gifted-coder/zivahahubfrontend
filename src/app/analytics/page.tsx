'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  ChevronRight,
  Minus,
  RefreshCw,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface MetricSeries {
  value: number;
  prev: number;
  deltaPct: number | null;
  sparkline: number[];
  grossNgn?: number;
  breakdown?: string;
  visitors?: number;
  prevVisitors?: number;
  amountNgn?: number;
  rate?: number;
}

interface AnalyticsProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  priceNgn: number;
  status: string;
}

interface TopProductRow {
  id: string;
  title: string;
  format: string;
  priceNgn: number;
  views: number;
  orders: number;
  netNgn: number;
  grossNgn: number;
  conversionRate: number;
  abandonedCount: number;
}

interface TimelinePoint {
  label: string;
  netNgn: number;
  grossNgn: number;
  orders: number;
  views: number;
  abandoned: number;
}

interface PaymentMethodRow {
  method: string;
  count: number;
  netNgn: number;
  sharePct: number;
}

interface FormatRevenueRow {
  format: string;
  orders: number;
  netNgn: number;
  sharePct: number;
}

interface FunnelData {
  visitors: number;
  abandoned: number;
  paidOrders: number;
  repeatBuyers: number;
}

interface AnalyticsResponse {
  period: string;
  compare: boolean;
  range: { from: string; to: string; label: string; days: number };
  compareRange: { from: string; to: string; label: string | null } | null;
  selectedProduct: { id: string; title: string; format: string } | null;
  products: AnalyticsProduct[];
  metrics: {
    moneyIn: MetricSeries;
    unitsSold: MetricSeries;
    paidOrders: MetricSeries;
    buyers: MetricSeries;
    averageOrder: MetricSeries;
    visitorsWhoPaid: MetricSeries;
    abandoned: MetricSeries;
    repeatBuyers: MetricSeries;
  };
  topProducts: TopProductRow[];
  charts?: {
    timeline: TimelinePoint[];
    paymentMethods: PaymentMethodRow[];
    revenueByFormat: FormatRevenueRow[];
    funnel: FunnelData;
  };
}

const CHART_PALETTE = ['#0B1628', '#0F766E', '#2563EB', '#D97706', '#7C3AED', '#E11D48'];

function RevenueTimelineChart({
  points,
  mode,
}: {
  points: TimelinePoint[];
  mode: 'revenue' | 'traffic' | 'abandoned';
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const safe = points.length > 0 ? points : [{ label: '—', netNgn: 0, grossNgn: 0, orders: 0, views: 0, abandoned: 0 }];
  const values = safe.map((p) =>
    mode === 'revenue' ? p.netNgn : mode === 'traffic' ? p.views : p.abandoned,
  );
  const secondary = safe.map((p) => (mode === 'traffic' ? p.orders : 0));
  const maxVal = Math.max(1, ...values, ...secondary);
  const niceMax = mode === 'revenue' ? Math.ceil(maxVal / 1000) * 1000 : Math.ceil(maxVal);

  const w = 680;
  const h = 210;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const xFor = (i: number) =>
    safe.length === 1 ? padL + plotW / 2 : padL + (i / (safe.length - 1)) * plotW;
  const yFor = (v: number) => padT + plotH - (v / Math.max(1, niceMax)) * plotH;

  const primaryColor =
    mode === 'revenue' ? '#0F766E' : mode === 'traffic' ? '#2563EB' : '#D97706';
  const fillColor =
    mode === 'revenue'
      ? 'rgba(15, 118, 110, 0.14)'
      : mode === 'traffic'
        ? 'rgba(37, 99, 235, 0.12)'
        : 'rgba(217, 119, 6, 0.14)';

  const primaryLine = safe
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)},${yFor(values[i]).toFixed(1)}`)
    .join(' ');
  const areaPath =
    safe.length > 1
      ? `${primaryLine} L ${xFor(safe.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L ${xFor(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

  const secondaryLine =
    mode === 'traffic'
      ? safe
          .map((_, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)},${yFor(secondary[i]).toFixed(1)}`)
          .join(' ')
      : '';

  const yTicks = [0, 0.5, 1].map((t) => Math.round(niceMax * t));
  const fmtAxis = (v: number) => {
    if (mode !== 'revenue') return String(v);
    if (v >= 1000000) return `₦${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `₦${Math.round(v / 1000)}k`;
    return `₦${v}`;
  };

  const activePoint = hoverIdx !== null ? safe[hoverIdx] : null;

  return (
    <div className="space-y-3">
      <div className="relative">
        {activePoint && hoverIdx !== null && (
          <div className="absolute right-2 top-0 z-10 rounded-xl bg-[#0B1628] text-white px-3 py-2 text-[11px] shadow-lg pointer-events-none">
            <p className="font-bold text-[#5EEAD4]">{activePoint.label}</p>
            {mode === 'revenue' && (
              <>
                <p className="font-mono mt-0.5">Net: {formatMoney(activePoint.netNgn, 'NGN')}</p>
                <p className="font-mono text-white/75">{activePoint.orders} orders</p>
              </>
            )}
            {mode === 'traffic' && (
              <>
                <p className="font-mono mt-0.5">{activePoint.views} visitors</p>
                <p className="font-mono text-[#5EEAD4]">{activePoint.orders} paid orders</p>
              </>
            )}
            {mode === 'abandoned' && (
              <p className="font-mono mt-0.5">{activePoint.abandoned} unfinished</p>
            )}
          </div>
        )}

        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-56 overflow-visible"
          role="img"
          aria-label="Analytics time series chart"
        >
          {yTicks.map((t) => {
            const y = yFor(t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="#EFECE4"
                  strokeDasharray={t === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#475569"
                  fontFamily="ui-monospace, monospace"
                >
                  {fmtAxis(t)}
                </text>
              </g>
            );
          })}

          {areaPath && <path d={areaPath} fill={fillColor} />}
          <path
            d={primaryLine}
            fill="none"
            stroke={primaryColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {secondaryLine && (
            <path
              d={secondaryLine}
              fill="none"
              stroke="#0F766E"
              strokeWidth="2"
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
          )}

          {safe.map((p, i) => {
            const x = xFor(i);
            const y = yFor(values[i]);
            const showLabel =
              safe.length <= 8 || i === 0 || i === safe.length - 1 || i % 2 === 0;
            return (
              <g key={`${p.label}-${i}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={hoverIdx === i ? 5 : 3}
                  fill="#FFFFFF"
                  stroke={primaryColor}
                  strokeWidth="2.2"
                />
                {mode === 'traffic' && (
                  <circle
                    cx={x}
                    cy={yFor(secondary[i])}
                    r={hoverIdx === i ? 4.5 : 2.5}
                    fill="#0F766E"
                  />
                )}
                {showLabel && (
                  <text
                    x={x}
                    y={h - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#475569"
                    fontFamily="ui-monospace, monospace"
                  >
                    {p.label}
                  </text>
                )}
                <rect
                  x={x - plotW / Math.max(2, safe.length * 2)}
                  y={padT}
                  width={plotW / Math.max(1, safe.length)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="cursor-pointer"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-[11.5px] font-semibold text-[#475569]">
        {mode === 'revenue' && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" /> Net Revenue (NGN)
          </span>
        )}
        {mode === 'traffic' && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Visitors
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" /> Paid Orders
            </span>
          </>
        )}
        {mode === 'abandoned' && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Abandoned Checkouts
          </span>
        )}
      </div>
    </div>
  );
}

function FormatDonutChart({
  rows,
  totalNet,
}: {
  rows: FormatRevenueRow[];
  totalNet: number;
}) {
  const size = 148;
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="#EFECE4"
            strokeWidth="18"
          />
          {rows.map((row, i) => {
            const frac = totalNet > 0 ? row.netNgn / totalNet : 0;
            const dash = Math.max(0, frac * c);
            const currOffset = offset;
            offset += dash;
            return (
              <circle
                key={row.format}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={CHART_PALETTE[i % CHART_PALETTE.length]}
                strokeWidth="18"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-currOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4E586E]">
            Total Net
          </span>
          <span className="text-sm font-extrabold font-mono text-[#0B1628] leading-tight mt-0.5">
            {formatMoney(totalNet, 'NGN')}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {rows.length === 0 ? (
          <p className="text-xs text-[#475569]">No completed sales in this period yet.</p>
        ) : (
          rows.map((row, i) => (
            <div key={row.format} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ background: CHART_PALETTE[i % CHART_PALETTE.length] }}
                />
                <span className="font-bold text-[#0B1628] truncate">{row.format}</span>
                <span className="text-[#475569]">({row.orders})</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 font-mono">
                <span className="font-bold text-[#0B1628]">{formatMoney(row.netNgn, 'NGN')}</span>
                <span className="text-[11px] text-[#475569] w-9 text-right">{row.sharePct}%</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
  { value: 'custom', label: 'Custom range' },
];

function Sparkline({ data, stroke, fill }: { data: number[]; stroke: string; fill: string }) {
  const safe = data.length >= 2 ? data : [0, ...data, 0];
  const max = Math.max(1, ...safe);
  const w = 180;
  const h = 34;
  const step = w / Math.max(1, safe.length - 1);
  const pts = safe.map((v, i) => {
    const x = i * step;
    const y = h - 4 - (v / max) * (h - 9);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `${linePath} L ${w},${h} L 0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="w-full h-8 overflow-visible"
      aria-hidden="true"
    >
      <path d={areaPath} fill={fill} />
      <path d={linePath} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeltaPill({
  delta,
  suffix = '%',
  invert = false,
  dark = false,
}: {
  delta: number | null;
  suffix?: string;
  invert?: boolean;
  dark?: boolean;
}) {
  if (delta === null) return null;
  if (delta === 0) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
          dark ? 'bg-white/15 text-white/85' : 'bg-[#F3EFE6] text-[#475569]'
        }`}
      >
        <Minus className="h-3 w-3" /> No change
      </span>
    );
  }
  const positive = delta > 0;
  const isGood = invert ? !positive : positive;
  const tone = dark
    ? isGood
      ? 'bg-[#14B8A6]/25 text-[#5EEAD4]'
      : 'bg-[#F43F5E]/25 text-[#FDA4AF]'
    : isGood
      ? 'bg-[#E6F8F5] text-[#0F766E]'
      : 'bg-[#FEF2F2] text-[#B91C1C]';

  return (
    <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold font-mono ${tone}`}>
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {Math.abs(delta)}
      {suffix}
    </span>
  );
}

export default function AnalyticsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialProduct = searchParams.get('productId') || 'all';

  const todayIso = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgoIso = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);

  const [period, setPeriod] = useState<string>('30d');
  const [fromDate, setFromDate] = useState<string>(thirtyDaysAgoIso);
  const [toDate, setToDate] = useState<string>(todayIso);
  const [compare, setCompare] = useState<boolean>(true);
  const [productId, setProductId] = useState<string>(initialProduct);
  const [chartMode, setChartMode] = useState<'revenue' | 'traffic' | 'abandoned'>('revenue');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const qp = searchParams.get('productId');
    if (qp) setProductId(qp);
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      qs.set('period', period);
      qs.set('compare', String(compare));
      if (productId && productId !== 'all') qs.set('productId', productId);
      if (period === 'custom') {
        qs.set('from', fromDate);
        qs.set('to', toDate);
      }
      const res = await apiFetch<AnalyticsResponse>(`/dashboard/analytics?${qs.toString()}`);
      setData(res);
      if (period !== 'custom' && res?.range) {
        setFromDate(res.range.from);
        setToDate(res.range.to);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load analytics');
    } finally {
      setLoading(false);
    }
  }, [period, compare, productId, fromDate, toDate]);

  useEffect(() => {
    load();
  }, [load]);

  const handleProductChange = (nextId: string) => {
    setProductId(nextId);
    router.replace(nextId === 'all' ? '/analytics' : `/analytics?productId=${encodeURIComponent(nextId)}`);
  };

  const m = data?.metrics;

  const cards = m
    ? [
        {
          id: 'moneyIn',
          title: 'Money in',
          value: formatMoney(m.moneyIn.value, 'NGN'),
          sub: `${formatMoney(m.moneyIn.grossNgn || 0, 'NGN')} gross`,
          delta: m.moneyIn.deltaPct,
          suffix: '%',
          spark: m.moneyIn.sparkline,
          stroke: '#5EEAD4',
          fill: 'rgba(94, 234, 212, 0.14)',
          dark: true,
        },
        {
          id: 'unitsSold',
          title: 'Units sold',
          value: m.unitsSold.value.toLocaleString(),
          sub: m.unitsSold.breakdown || 'No sales yet',
          delta: m.unitsSold.deltaPct,
          suffix: '%',
          spark: m.unitsSold.sparkline,
          stroke: '#0F766E',
          fill: 'rgba(15, 118, 110, 0.10)',
        },
        {
          id: 'paidOrders',
          title: 'Paid orders',
          value: m.paidOrders.value.toLocaleString(),
          sub: 'Verified checkouts',
          delta: m.paidOrders.deltaPct,
          suffix: '%',
          spark: m.paidOrders.sparkline,
          stroke: '#001F3F',
          fill: 'rgba(0, 31, 63, 0.08)',
        },
        {
          id: 'buyers',
          title: 'Buyers',
          value: m.buyers.value.toLocaleString(),
          sub: 'Unique customers',
          delta: m.buyers.deltaPct,
          suffix: '%',
          spark: m.buyers.sparkline,
          stroke: '#2563EB',
          fill: 'rgba(37, 99, 235, 0.09)',
        },
        {
          id: 'averageOrder',
          title: 'Average order',
          value: formatMoney(m.averageOrder.value, 'NGN'),
          sub: 'Gross per paid order',
          delta: m.averageOrder.deltaPct,
          suffix: '%',
          spark: m.averageOrder.sparkline,
          stroke: '#0B1628',
          fill: 'rgba(11, 22, 40, 0.07)',
        },
        {
          id: 'visitorsWhoPaid',
          title: 'Visitors who paid',
          value: `${m.visitorsWhoPaid.value}%`,
          sub: `${(m.visitorsWhoPaid.visitors || 0).toLocaleString()} visitors`,
          delta: m.visitorsWhoPaid.deltaPct,
          suffix: ' pp',
          spark: m.visitorsWhoPaid.sparkline,
          stroke: '#0F766E',
          fill: 'rgba(15, 118, 110, 0.10)',
        },
        {
          id: 'abandoned',
          title: "Didn't finish paying",
          value: m.abandoned.value.toLocaleString(),
          sub: formatMoney(m.abandoned.amountNgn || 0, 'NGN'),
          delta: m.abandoned.deltaPct,
          suffix: '%',
          invert: true,
          spark: m.abandoned.sparkline,
          stroke: '#D97706',
          fill: 'rgba(217, 119, 6, 0.12)',
          warm: true,
        },
        {
          id: 'repeatBuyers',
          title: 'Repeat buyers',
          value: m.repeatBuyers.value.toLocaleString(),
          sub: `${m.repeatBuyers.rate ?? 0}% of buyers`,
          delta: m.repeatBuyers.deltaPct,
          suffix: '%',
          spark: m.repeatBuyers.sparkline,
          stroke: '#0D9488',
          fill: 'rgba(13, 148, 136, 0.10)',
        },
      ]
    : [];

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            {data?.selectedProduct ? (
              <>
                Product <span className="ed-dash-accent">Analytics.</span>
              </>
            ) : (
              <>
                Store <span className="ed-dash-accent">Analytics.</span>
              </>
            )}
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            {data?.selectedProduct
              ? `Performance breakdown for ${data.selectedProduct.title} (${data.selectedProduct.format}).`
              : 'Compare revenue, conversions, abandoned checkouts, and repeat buyers across any date range.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {data?.selectedProduct && (
            <button
              type="button"
              onClick={() => handleProductChange('all')}
              className="h-9 px-3.5 rounded-lg bg-white border border-[#E5E2D9] text-xs font-semibold text-[#0B1628] hover:border-[#0B1628]/40 cursor-pointer"
            >
              View All Products
            </button>
          )}
          <button
            type="button"
            onClick={load}
            className="h-9 px-3.5 rounded-lg bg-white border border-[#E5E2D9] text-xs font-semibold text-[#0B1628] hover:border-[#0B1628]/40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="analytics-product" className="block text-[10.5px] font-bold uppercase tracking-wider text-[#4E586E] mb-1.5">
              Product
            </label>
            <select
              id="analytics-product"
              value={productId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-sm font-semibold text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
            >
              <option value="all">All products (Store-wide)</option>
              {(data?.products || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="analytics-period" className="block text-[10.5px] font-bold uppercase tracking-wider text-[#4E586E] mb-1.5">
              Period
            </label>
            <select
              id="analytics-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-sm font-semibold text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="analytics-from" className="block text-[10.5px] font-bold uppercase tracking-wider text-[#4E586E] mb-1.5">
              From
            </label>
            <div className="relative">
              <Calendar className="h-3.5 w-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="analytics-from"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setPeriod('custom');
                }}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-sm font-semibold text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="analytics-to" className="block text-[10.5px] font-bold uppercase tracking-wider text-[#4E586E] mb-1.5">
              To
            </label>
            <div className="relative">
              <Calendar className="h-3.5 w-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="analytics-to"
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setPeriod('custom');
                }}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-sm font-semibold text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFECE4]">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={compare}
              disabled={period === 'all'}
              onChange={(e) => setCompare(e.target.checked)}
              className="sr-only peer"
            />
            <span className="relative w-10 h-5 rounded-full bg-[#CBD5E1] peer-checked:bg-[#0F766E] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
            <span className="text-xs font-semibold text-[#16191D]">
              {period === 'all'
                ? 'Comparison disabled for All time'
                : `Compare with ${data?.compareRange?.label || 'previous period'}`}
            </span>
          </label>

          {data?.range && (
            <span className="text-xs font-mono font-semibold text-[#475569]">
              Showing {data.range.label}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs font-semibold text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* 8-Card KPI Grid with Delta Pills & Sparklines */}
      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-40 rounded-2xl bg-white border border-[#E7E4DA] animate-pulse p-5" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-3 border overflow-hidden ${
                card.dark
                  ? 'bg-[#0B1628] border-[#0B1628] text-white'
                  : card.warm
                    ? 'bg-[#FFFDF5] border-[#FDE68A] text-[#0B1628]'
                    : 'bg-white border-[#E7E4DA] text-[#0B1628]'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    card.dark ? 'text-white/80' : 'text-[#475569]'
                  }`}
                >
                  {card.title}
                </p>
                <p className="text-2xl sm:text-[26px] font-extrabold font-mono tracking-tight mt-1.5 leading-none">
                  {card.value}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <DeltaPill
                    delta={card.delta}
                    suffix={card.suffix}
                    invert={card.invert}
                    dark={card.dark}
                  />
                  <span
                    className={`text-[11.5px] font-medium truncate ${
                      card.dark ? 'text-white/75' : 'text-[#475569]'
                    }`}
                  >
                    {card.sub}
                  </span>
                </div>
              </div>

              <div className="pt-1 -mx-1">
                <Sparkline data={card.spark} stroke={card.stroke} fill={card.fill} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main Graphs & Charts Section */}
      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Revenue / Traffic / Abandoned Timeline Chart */}
            <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E7E4DA] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold text-[#0B1628]">Performance Over Time</h2>
                  <p className="text-xs text-[#475569]">
                    Hover any point to inspect period values ({data.range.label}).
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-[#F3EFE6] p-1 border border-[#E7E4DA] text-[11px] font-bold">
                  {(
                    [
                      ['revenue', 'Revenue'],
                      ['traffic', 'Visitors vs Orders'],
                      ['abandoned', 'Abandoned'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setChartMode(key)}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer transition ${
                        chartMode === key
                          ? 'bg-[#0B1628] text-white'
                          : 'text-[#475569] hover:text-[#0B1628]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <RevenueTimelineChart
                points={data.charts?.timeline || []}
                mode={chartMode}
              />
            </div>

            {/* Conversion Funnel */}
            <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E7E4DA] p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0B1628]">Conversion Funnel</h2>
                <p className="text-xs text-[#475569]">
                  How visitors move from browsing to repeat purchases.
                </p>
              </div>

              {(() => {
                const f = data.charts?.funnel || {
                  visitors: m?.visitorsWhoPaid.visitors || 0,
                  abandoned: m?.abandoned.value || 0,
                  paidOrders: m?.paidOrders.value || 0,
                  repeatBuyers: m?.repeatBuyers.value || 0,
                };
                const base = Math.max(1, f.visitors, f.paidOrders, f.abandoned);
                const stages = [
                  { label: 'Storefront visitors', value: f.visitors, color: '#2563EB' },
                  { label: "Didn't finish paying", value: f.abandoned, color: '#D97706' },
                  { label: 'Paid orders', value: f.paidOrders, color: '#0F766E' },
                  { label: 'Repeat buyers', value: f.repeatBuyers, color: '#0B1628' },
                ];
                return (
                  <div className="space-y-3.5">
                    {stages.map((st) => {
                      const pct = Math.min(100, Math.round((st.value / base) * 100));
                      return (
                        <div key={st.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#334155]">{st.label}</span>
                            <span className="font-mono font-bold text-[#0B1628]">
                              {st.value.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${st.value > 0 ? Math.max(4, pct) : 0}%`,
                                background: st.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between text-xs">
                <span className="text-[#475569] font-medium">Checkout conversion</span>
                <span className="font-mono font-extrabold text-[#0F766E]">
                  {m?.visitorsWhoPaid.value ?? 0}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Revenue by Format Donut */}
            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E7E4DA] p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0B1628]">Revenue by Format</h2>
                <p className="text-xs text-[#475569]">
                  Share of net earnings across ebooks, courses, UI kits &amp; more.
                </p>
              </div>
              <FormatDonutChart
                rows={data.charts?.revenueByFormat || []}
                totalNet={m?.moneyIn.value || 0}
              />
            </div>

            {/* Payment Methods Horizontal Bars */}
            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E7E4DA] p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0B1628]">Payment Methods</h2>
                <p className="text-xs text-[#475569]">
                  How buyers completed Paystack checkout during this period.
                </p>
              </div>
              {(data.charts?.paymentMethods || []).length === 0 ? (
                <p className="text-xs text-[#475569] py-6">
                  No payment method data yet — completed orders will appear here automatically.
                </p>
              ) : (
                <div className="space-y-3">
                  {(data.charts?.paymentMethods || []).map((pm, idx) => (
                    <div key={pm.method} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-bold text-[#0B1628]">
                          {pm.method}{' '}
                          <span className="font-normal text-[#475569]">({pm.count})</span>
                        </span>
                        <span className="font-mono font-bold text-[#0B1628]">
                          {formatMoney(pm.netNgn, 'NGN')}{' '}
                          <span className="text-[#475569] font-normal">({pm.sharePct}%)</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(4, pm.sharePct)}%`,
                            background: CHART_PALETTE[idx % CHART_PALETTE.length],
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Per-Product Breakdown Table (Store-wide view) */}
      {!data?.selectedProduct && (
        <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFECE4] flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-[#0B1628]">Product Breakdown</h2>
              <p className="text-xs text-[#475569]">
                Click any product to drill into its period stats and comparisons.
              </p>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap"
            >
              Manage Products &rarr;
            </Link>
          </div>

          {(data?.topProducts || []).length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <BarChart3 className="h-8 w-8 text-[#94A3B8] mx-auto" />
              <p className="text-sm font-bold text-[#0B1628]">No products to analyze yet</p>
              <p className="text-xs text-[#475569]">
                Publish your first product to start tracking views, conversion rates, and revenue.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#EFECE4] text-[11px] font-bold uppercase tracking-wider text-[#4E586E]">
                    <th className="py-3 pl-6 pr-3">Product</th>
                    <th className="py-3 px-3 text-right">Visitors</th>
                    <th className="py-3 px-3 text-right">Orders</th>
                    <th className="py-3 px-3 text-right">Conv.</th>
                    <th className="py-3 px-3 text-right">Abandoned</th>
                    <th className="py-3 pl-3 pr-6 text-right">Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {(data?.topProducts || []).map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => handleProductChange(row.id)}
                      className="hover:bg-[#FAF9F6] transition cursor-pointer"
                    >
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0B1628]">{row.title}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                        </div>
                        <span className="text-[11px] text-[#475569]">{row.format}</span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#334155]">
                        {row.views.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#0B1628] font-semibold">
                        {row.orders.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#0F766E] font-semibold">
                        {row.conversionRate}%
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#B45309]">
                        {row.abandonedCount}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right font-mono font-bold text-[#0B1628]">
                        {formatMoney(row.netNgn, 'NGN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
