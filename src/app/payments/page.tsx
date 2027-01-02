'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Copy,
  Download,
  Info,
  Landmark,
  Lightbulb,
  Search,
  Settings2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { apiFetch, CURRENCIES, CurrencyCode, formatMoney } from '@/lib/api';

interface PaymentsData {
  currency: CurrencyCode;
  funnel: Array<{ stage: string; count: number; conversion: number; dropOff: number }>;
  volume: {
    gross: number;
    creatorNet: number;
    clearedSettlements: number;
    platformFees: number;
    readyForPayout: number;
    growthPercent: number;
  };
  completionRate: {
    paidCount: number;
    droppedCount: number;
    currentPercent: number;
    monthly: Array<{ month: string; rate: number }>;
  };
  verifiedPayments: { count: number; peakDay: string; delta: string; matrix: number[] };
  bankPayoutsSummary: {
    count: number;
    bankName: string;
    accountMask: string;
    status: string;
    matrix: number[];
    payoutRequireOtp?: boolean;
    autoPayoutEnabled?: boolean;
    autoPayoutFrequency?: string;
    autoPayoutDay?: number;
    autoPayoutMinNgn?: number;
  };
  payouts: Array<{
    id: string;
    reference: string;
    amount: number;
    bankName: string;
    accountMask: string;
    status: string;
    createdAt: string;
  }>;
  ledger: Array<{
    id: string;
    reference: string;
    customerName: string;
    productTitle: string;
    gross: number;
    fee: number;
    net: number;
    status: string;
    paymentMethod: string;
    createdAt: string;
  }>;
}

const EMPTY_PAYMENTS: PaymentsData = {
  currency: 'NGN',
  funnel: [
    { stage: 'Initiated', count: 0, conversion: 0, dropOff: 0 },
    { stage: 'Authorized', count: 0, conversion: 0, dropOff: 0 },
    { stage: 'Paid Orders', count: 0, conversion: 0, dropOff: 0 },
    { stage: 'Cleared Funds', count: 0, conversion: 0, dropOff: 0 },
    { stage: 'Bank Payouts', count: 0, conversion: 0, dropOff: 0 },
  ],
  volume: {
    gross: 0,
    creatorNet: 0,
    clearedSettlements: 0,
    platformFees: 0,
    readyForPayout: 0,
    growthPercent: 0,
  },
  completionRate: {
    paidCount: 0,
    droppedCount: 0,
    currentPercent: 0,
    monthly: [],
  },
  verifiedPayments: { count: 0, peakDay: 'No payments yet', delta: '0 verified', matrix: [0, 0, 0, 0, 0, 0, 0] },
  bankPayoutsSummary: {
    count: 0,
    bankName: 'No payout bank linked',
    accountMask: '—',
    status: 'Not linked',
    matrix: [0, 0, 0, 0, 0, 0, 0],
  },
  payouts: [],
  ledger: [],
};

function MiniDots({ values, color }: { values: number[]; color: string }) {
  return (
    <div className="flex items-end gap-1.5">
      {values.map((v, i) => (
        <div key={i} className="flex flex-col-reverse gap-1">
          {[0, 1, 2, 3].map((r) => (
            <span
              key={r}
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: r < v ? color : '#E8E5DC',
                opacity: r < v ? 0.5 + r * 0.16 : 0.7,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function PaymentsPage() {
  const router = useRouter();
  const { currency, setCurrency, notify } = useApp();
  const [data, setData] = useState<PaymentsData>(EMPTY_PAYMENTS);
  const [activeStage, setActiveStage] = useState(1);
  const [ledgerTab, setLedgerTab] = useState<'transactions' | 'payouts' | 'clearing'>('transactions');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'payouts' || tab === 'clearing' || tab === 'transactions') {
      setLedgerTab(tab);
    }
  }, []);
  const [filterText, setFilterText] = useState('');
  const [payoutModal, setPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('25000');
  const [payoutOtp, setPayoutOtp] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [virtualAcc, setVirtualAcc] = useState<{
    hasVirtualAccount: boolean;
    bankName: string | null;
    accountNumber: string | null;
    accountName: string | null;
  }>({ hasVirtualAccount: false, bankName: null, accountNumber: null, accountName: null });
  const [creatingDva, setCreatingDva] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      const [res, dva] = await Promise.all([
        apiFetch<PaymentsData>(`/payments?currency=${currency}`),
        apiFetch<{
          hasVirtualAccount: boolean;
          bankName: string | null;
          accountNumber: string | null;
          accountName: string | null;
        }>('/payments/virtual-account').catch(() => ({
          hasVirtualAccount: false,
          bankName: null,
          accountNumber: null,
          accountName: null,
        })),
      ]);
      setData(res);
      setVirtualAcc(dva);
    } catch {
      setData((prev) => ({ ...prev, currency }));
    }
  }, [currency]);

  const handleGenerateVirtualAccount = async () => {
    setCreatingDva(true);
    try {
      const res = await apiFetch<{
        hasVirtualAccount: boolean;
        bankName: string | null;
        accountNumber: string | null;
        accountName: string | null;
      }>('/payments/virtual-account', { method: 'POST', body: JSON.stringify({}) });
      setVirtualAcc(res);
      notify('Dedicated virtual account generated!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not generate virtual account.');
    } finally {
      setCreatingDva(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(payoutAmount);
    if (!data.bankPayoutsSummary.bankName || data.bankPayoutsSummary.bankName === 'No bank connected') {
      notify('Connect a payout bank account to continue.');
      setPayoutModal(false);
      router.push('/settings?tab=payouts');
      return;
    }
    if (!Number.isFinite(amount) || amount < 100) {
      notify('Please enter a valid payout amount (minimum ₦100).');
      return;
    }
    try {
      await apiFetch('/payments/payouts', {
        method: 'POST',
        body: JSON.stringify({
          amountNgn: amount,
          ...(data.bankPayoutsSummary.payoutRequireOtp ? { otpCode: payoutOtp.trim() } : {}),
        }),
      });
      notify(
        `Payout of ${formatMoney(amount, 'NGN')} queued to ${
          data.bankPayoutsSummary.bankName
        }`,
      );
      setPayoutOtp('');
      setOtpSent(false);
      setPayoutModal(false);
      loadPayments();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to request payout right now.';
      notify(msg);
      const lower = msg.toLowerCase();
      if (lower.includes('kyc') && !lower.includes('under review')) {
        setPayoutModal(false);
        router.push('/settings?tab=kyc');
      } else if (lower.includes('bank')) {
        setPayoutModal(false);
        router.push('/settings?tab=payouts');
      }
    }
  };

  const exportCsv = () => {
    const rows = [
      ['Reference', 'Customer', 'Product', 'Net', 'Status', 'Date'],
      ...data.ledger.map((l) => [l.reference, l.customerName, l.productTitle, String(l.net), l.status, l.createdAt]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zivanahub-payments-${currency}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported payments ledger CSV');
  };

  const maxFunnel = Math.max(...data.funnel.map((f) => f.count), 1);
  const maxVol = Math.max(data.volume.gross, 1);

  const filteredLedger = data.ledger.filter((item) => {
    if (ledgerTab === 'clearing' && item.status !== 'clearing') return false;
    if (!filterText.trim()) return true;
    const q = filterText.toLowerCase();
    return (
      item.reference.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q) ||
      item.productTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Payments &amp; <span className="ed-dash-accent">Payouts.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Payment conversion, gross volume, cleared settlements, and automated bank transfers ({currency})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="zivana-pill flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold">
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

          <Link
            href="/settings"
            className="zivana-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#16191D] hover:border-[#001F3F]/40 transition"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Payout Settings
          </Link>

          <button
            onClick={exportCsv}
            className="zivana-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#16191D] hover:border-[#001F3F]/40 transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            onClick={() => setPayoutModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Landmark className="h-3.5 w-3.5" />
            Request Payout
          </button>
        </div>
      </div>

      {/* Studio Dedicated Virtual Account Card */}
      <div className="zivana-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#DCE5F2] bg-gradient-to-r from-[#061A40] via-[#0A2E7A] to-[#0D47A1] text-white">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
            Dedicated Virtual Account (Direct Bank Transfers)
          </p>
          {virtualAcc.hasVirtualAccount && virtualAcc.accountNumber ? (
            <>
              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <span className="text-2xl font-extrabold font-mono tracking-wider text-white">
                  {virtualAcc.accountNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-white">
                  {virtualAcc.bankName}
                </span>
              </div>
              <p className="text-xs text-white/80">
                Account Name: <strong className="text-white">{virtualAcc.accountName}</strong> · Transfers credit your ZivanaHub balance automatically (minus your plan fee).
              </p>
            </>
          ) : (
            <>
              <h2 className="text-[16px] font-bold text-white">
                Get your permanent Nigerian bank account number
              </h2>
              <p className="text-xs text-white/75 max-w-2xl">
                Share one permanent NUBAN for direct transfers and Fan Support. Deposits auto-credit your ZivanaHub balance via Paystack webhook.
              </p>
            </>
          )}
        </div>

        <div className="shrink-0">
          {virtualAcc.hasVirtualAccount && virtualAcc.accountNumber ? (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(virtualAcc.accountNumber || '');
                notify('Virtual account number copied!');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-slate-100 text-[#0B1628] text-xs font-extrabold cursor-pointer transition"
            >
              <Copy className="h-3.5 w-3.5" /> Copy Account Number
            </button>
          ) : (
            <button
              type="button"
              disabled={creatingDva}
              onClick={handleGenerateVirtualAccount}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#14B8A6] hover:bg-[#0D9488] text-white text-xs font-extrabold cursor-pointer transition disabled:opacity-60"
            >
              <Landmark className="h-3.5 w-3.5" />
              {creatingDva ? 'Generating...' : 'Generate Virtual Account'}
            </button>
          )}
        </div>
      </div>

      {/* Row 1: Conversion Funnel + Gross Volume */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Funnel Card */}
        <div className="xl:col-span-7 zivana-card p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#16191D]">Payment Funnel</h2>
            <span className="h-8 w-8 rounded-full border border-[#E7E4DA] flex items-center justify-center text-[#64686F]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          {/* 5 Funnel Columns */}
          <div className="grid grid-cols-5 gap-3 items-end pt-2">
            {data.funnel.map((stage, idx) => {
              const selected = activeStage === idx;
              const barHeight = Math.max(38, Math.round((stage.count / maxFunnel) * 140));
              return (
                <button
                  key={stage.stage}
                  onClick={() => setActiveStage(idx)}
                  className="text-left group cursor-pointer focus:outline-none"
                >
                  <p
                    className={`text-[11px] font-medium truncate ${
                      selected ? 'text-[#16191D] font-semibold' : 'text-[#8C9098]'
                    }`}
                  >
                    {stage.stage}
                  </p>
                  <p
                    className={`text-xl font-bold font-mono mt-0.5 mb-3 ${
                      selected ? 'text-[#16191D]' : 'text-[#64686F]'
                    }`}
                  >
                    {stage.count}
                  </p>
                  <div className="h-[144px] flex items-end">
                    <div
                      className={`w-full rounded-t-xl border-t-2 transition-all ${
                        selected
                          ? 'bg-gradient-to-b from-[#001F3F] to-[#001124] border-[#001F3F] shadow-md'
                          : 'stripe-teal border-[#001F3F]/40 group-hover:border-[#001F3F]'
                      }`}
                      style={{ height: `${barHeight}px` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Stage Summary Pill */}
          {data.funnel[activeStage] && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F0F4F9] border border-[#D6E0EC] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#001F3F]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {data.funnel[activeStage].stage}: {data.funnel[activeStage].count} orders ·
                  Conversion {data.funnel[activeStage].conversion}%
                  {data.funnel[activeStage].dropOff !== 0
                    ? ` · Drop-off ${data.funnel[activeStage].dropOff}%`
                    : ''}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['transactions', 'payouts', 'clearing'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setLedgerTab(tab)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition cursor-pointer ${
                      ledgerTab === tab
                        ? 'bg-[#001F3F] text-white'
                        : 'bg-white text-[#64686F] border border-[#E7E4DA] hover:text-[#16191D]'
                    }`}
                  >
                    /{tab}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Filter Input */}
          <div className="relative">
            <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter ledger by reference, buyer, or product..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs text-[#16191D] placeholder:text-[#8C9098] focus:outline-none focus:border-[#001F3F]"
            />
          </div>
        </div>

        {/* Gross Volume Card */}
        <div className="xl:col-span-5 zivana-card p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#16191D]">Gross Volume</h2>
              <span className="h-8 w-8 rounded-full border border-[#E7E4DA] flex items-center justify-center text-[#64686F]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl sm:text-[38px] font-bold font-mono tracking-tight text-[#16191D]">
                {formatMoney(data.volume.gross, currency)}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-semibold">
                <TrendingUp className="h-3 w-3" />+{data.volume.growthPercent}%
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {[
                {
                  label: 'Creator Net Earnings',
                  val: data.volume.creatorNet,
                  cls: 'stripe-bar-seafoam',
                },
                {
                  label: 'Cleared Settlements',
                  val: data.volume.clearedSettlements,
                  cls: 'stripe-bar-indigo',
                },
                {
                  label: 'Platform & Card Fees',
                  val: data.volume.platformFees,
                  cls: 'stripe-bar-coral',
                },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#64686F] font-medium">{bar.label}</span>
                    <span className="font-mono font-semibold text-[#16191D]">
                      {formatMoney(bar.val, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F2F0EA] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar.cls}`}
                      style={{ width: `${Math.max(8, Math.min(100, (bar.val / maxVol) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-between text-xs">
            <span className="text-[#64686F] font-medium">Ready for bank payout</span>
            <span className="font-mono text-sm font-bold text-[#001F3F]">
              {formatMoney(data.volume.readyForPayout, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Completion Rate + Verified/Bank Stack + Dark Insights Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Completion Rate */}
        <div className="lg:col-span-4 zivana-card p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#16191D]">Completion Rate</h3>
              <p className="text-xs text-[#64686F]">
                {data.completionRate.paidCount} paid · {data.completionRate.droppedCount} dropped
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#FDF1E8] text-[#D97736] text-xs font-bold font-mono">
              {data.completionRate.currentPercent}%
            </span>
          </div>

          <div className="mt-6 flex items-end justify-between gap-2 h-32 pt-4">
            {data.completionRate.monthly.map((m, idx) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full h-24 flex items-end">
                  <div
                    className={`w-full rounded-t-lg border-t-2 transition-all ${
                      idx === data.completionRate.monthly.length - 1
                        ? 'bg-[#D97736]/20 border-[#D97736]'
                        : 'bg-[#E76F51]/10 border-[#E76F51]/50'
                    }`}
                    style={{ height: `${m.rate}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#8C9098]">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Stack: Verified Payments + Bank Payouts */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="zivana-card p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h3 className="text-[14.5px] font-semibold text-[#16191D]">Verified Payments</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-[10.5px] text-[#64686F]">
                {data.verifiedPayments.peakDay}
              </span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <span className="text-3xl font-bold font-mono text-[#16191D]">
                {data.verifiedPayments.count}
              </span>
              <MiniDots values={data.verifiedPayments.matrix} color="#2A9D8F" />
              <div className="text-right">
                <p className="text-[10.5px] text-[#8C9098]">vs last period</p>
                <p className="text-xs font-bold text-[#001F3F]">{data.verifiedPayments.delta}</p>
              </div>
            </div>
          </div>

          <div className="zivana-card p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h3 className="text-[14.5px] font-semibold text-[#16191D]">Bank Payouts</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-[10.5px] text-[#64686F]">
                Latest
              </span>
            </div>
            <div className="flex items-end justify-between mt-3">
              <span className="text-3xl font-bold font-mono text-[#16191D]">
                {data.bankPayoutsSummary.count}
              </span>
              <MiniDots values={data.bankPayoutsSummary.matrix} color="#4361EE" />
              <div className="text-right">
                <p className="text-[10.5px] text-[#8C9098]">{data.bankPayoutsSummary.bankName}</p>
                <p className="text-xs font-bold text-[#16191D]">{data.bankPayoutsSummary.status}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dark Deep-Teal Insights Card */}
        <div className="lg:col-span-4 rounded-[22px] p-6 text-white relative overflow-hidden bg-gradient-to-br from-[#001429] via-[#001F3F] to-[#1D3557] flex flex-col justify-between shadow-lg">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 backdrop-blur-sm border border-white/15 text-xs font-medium">
              <Lightbulb className="h-3.5 w-3.5 text-[#F4A261]" />
              Insights
            </span>

            <p className="mt-6 text-4xl font-bold font-mono tracking-tight">
              {data.completionRate.currentPercent}%
            </p>
            <p className="mt-2 text-[13.5px] font-medium text-white/95 leading-snug">
              Checkout verification climbed steadily this period.
            </p>
            <p className="mt-1.5 text-xs text-white/70 leading-relaxed">
              Every completed order passed server-side webhook verification and recorded a balanced ledger entry.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex items-center gap-2">
            <span className="h-1 flex-1 rounded-full bg-white" />
            <span className="h-1 flex-1 rounded-full bg-white/25" />
            <span className="h-1 flex-1 rounded-full bg-white/25" />
          </div>
        </div>
      </div>

      {/* Ledger / Payouts Table */}
      <div className="zivana-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15.5px] font-semibold text-[#16191D]">
            {ledgerTab === 'payouts'
              ? 'Bank Payout History'
              : ledgerTab === 'clearing'
              ? 'Clearing Settlements'
              : 'Payment Ledger'}
          </h3>
          <span className="text-xs text-[#64686F]">
            {ledgerTab === 'payouts' ? data.payouts.length : filteredLedger.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          {ledgerTab === 'payouts' ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                  <th className="pb-3 font-semibold">Reference</th>
                  <th className="pb-3 font-semibold">Bank Account</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE8]">
                {data.payouts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 font-mono font-semibold text-[#16191D]">{p.reference}</td>
                    <td className="py-3 text-[#4B4F56]">
                      {p.bankName} ({p.accountMask})
                    </td>
                    <td className="py-3 font-mono font-bold text-[#001F3F]">
                      {formatMoney(p.amount, currency)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === 'settled'
                            ? 'bg-[#E8EEF5] text-[#001F3F]'
                            : 'bg-[#FDF1E8] text-[#D97736]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-[#64686F]">{p.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                  <th className="pb-3 font-semibold">Ref</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Product</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold">Net Proceeds</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFE8]">
                {filteredLedger.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 font-mono font-semibold text-[#16191D]">{item.reference}</td>
                    <td className="py-3 font-medium text-[#16191D]">{item.customerName}</td>
                    <td className="py-3 text-[#4B4F56]">{item.productTitle}</td>
                    <td className="py-3 text-[#64686F]">{item.paymentMethod}</td>
                    <td className="py-3 font-mono font-bold text-[#001F3F]">
                      {formatMoney(item.net, currency)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.status === 'paid'
                            ? 'bg-[#E8EEF5] text-[#001F3F]'
                            : 'bg-[#FDF1E8] text-[#D97736]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 text-right text-[#64686F]">{item.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Settlement Notice Banner */}
      <div className="rounded-2xl bg-[#EDF2F8] border border-[#D4DFEC] px-4 py-3 flex items-center gap-2.5 text-xs text-[#001F3F]">
        <Info className="h-4 w-4 shrink-0" />
        <span>
          Completed sales clear within 1–2 business days before moving to available cash for{' '}
          <strong>
            {data.bankPayoutsSummary.bankName} ({data.bankPayoutsSummary.accountMask})
          </strong>
          .
        </span>
      </div>

      {/* Request Payout Modal */}
      {payoutModal && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRequestPayout}
            className="w-full max-w-md zivana-card p-6 space-y-4 bg-white"
          >
            <h3 className="text-lg font-bold text-[#16191D]">Request Bank Payout</h3>
            <p className="text-xs text-[#64686F]">
              Transfer cleared funds directly to{' '}
              <strong>
                {data.bankPayoutsSummary.bankName} ({data.bankPayoutsSummary.accountMask})
              </strong>
              .
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Amount (NGN)
              </label>
              <input
                type="number"
                min={100}
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>
            {data.bankPayoutsSummary.payoutRequireOtp && (
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#16191D]">
                    Email verification code
                  </label>
                  <button
                    type="button"
                    disabled={sendingOtp}
                    onClick={async () => {
                      setSendingOtp(true);
                      try {
                        const res = await apiFetch<{ message: string }>('/payments/payouts/send-otp', {
                          method: 'POST',
                        });
                        setOtpSent(true);
                        notify(res.message || 'Verification code sent to your email');
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'Could not send code');
                      } finally {
                        setSendingOtp(false);
                      }
                    }}
                    className="text-[11px] font-bold text-[#001F3F] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {sendingOtp ? 'Sending...' : otpSent ? 'Resend code' : 'Send code to email'}
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={payoutOtp}
                  onChange={(e) => setPayoutOtp(e.target.value.replace(/\D/g, ''))}
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] font-mono text-sm tracking-[0.25em] focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            )}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayoutModal(false)}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#001F3F] text-white text-xs font-semibold hover:bg-[#00152B] cursor-pointer"
              >
                Confirm Payout
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
