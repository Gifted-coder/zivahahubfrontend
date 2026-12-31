'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Copy,
  Crown,
  Landmark,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  User,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PayoutBankCard } from '@/components/PayoutBankCard';
import { KycVerificationCard } from '@/components/KycVerificationCard';

interface SettingsModel {
  creatorName: string;
  studioName: string;
  storeSlug: string;
  defaultCurrency: CurrencyCode;
  payoutBank: string;
  payoutAccountMask: string;
  paystackSubaccountCode?: string;
  kycStatus?: string;
  kycIdType?: string;
  kycIdNumber?: string;
  kycPhone?: string;
  kycDocumentUrl?: string;
  payoutSchedule: string;
  instantFulfilment: boolean;
  emailNotifications: boolean;
  abandonedCartRecovery: boolean;
  passFeeToCustomer: boolean;
}

interface AuthMeSummary {
  email?: string;
  role?: string;
  fullName?: string;
}

interface PlanSummary {
  key: string;
  name: string;
  monthlyNgn: number;
  salesFeePercent?: number;
  fanSupportFeePercent?: number;
  maxProducts: number;
  available?: { key: string; name: string; monthlyNgn: number }[];
}

type SettingsTab =
  | 'account'
  | 'storefront'
  | 'delivery'
  | 'payouts'
  | 'kyc'
  | 'billing'
  | 'preferences';

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer ${
        checked ? 'bg-[#001F3F]' : 'bg-[#D8D5CC]'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { notify } = useApp();
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [me, setMe] = useState<AuthMeSummary>({});
  const [plan, setPlan] = useState<PlanSummary | null>(null);
  const [linkExpiryMin, setLinkExpiryMin] = useState('15');
  const [maxDownloads, setMaxDownloads] = useState('5');

  const [settings, setSettings] = useState<SettingsModel>({
    creatorName: '',
    studioName: '',
    storeSlug: '',
    defaultCurrency: 'NGN',
    payoutBank: '',
    payoutAccountMask: '',
    paystackSubaccountCode: '',
    payoutSchedule: 'Auto (T+1 Business Day)',
    instantFulfilment: true,
    emailNotifications: true,
    abandonedCartRecovery: true,
    passFeeToCustomer: false,
  });

  useEffect(() => {
    Promise.all([
      apiFetch<SettingsModel>('/workspace/settings').catch(() => null),
      apiFetch<AuthMeSummary>('/auth/me').catch(() => null),
      apiFetch<PlanSummary>('/plans/me').catch(() => null),
    ]).then(([settingsRes, meRes, planRes]) => {
      if (settingsRes) setSettings(settingsRes);
      if (meRes) setMe(meRes);
      if (planRes) setPlan(planRes);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await apiFetch('/workspace/settings', {
        method: 'PATCH',
        body: JSON.stringify(settings),
      });
      notify('Workspace & payout settings saved');
    } catch {
      notify('Could not save settings right now');
    } finally {
      setSaving(false);
    }
  };

  const handle = (settings.storeSlug || '')
    .replace(/^https?:\/\//i, '')
    .replace(/^zivanahub\.com\//i, '')
    .replace(/^\/+/, '');
  const workspaceId = `zvn_${handle || 'creator'}_2026`;
  const initials = (settings.creatorName || me.fullName || 'ZH')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const planName = plan?.name || 'Starter';
  const planKey = (plan?.key || 'starter').toLowerCase();
  const salesFee = plan?.salesFeePercent ?? (planKey === 'turbo' ? 3 : planKey === 'pro' ? 4 : 5);
  const uploadLimit = planKey === 'turbo' ? '2 GB' : planKey === 'pro' ? '1 GB' : '250 MB';
  const proPlan = plan?.available?.find((p) => p.key === 'pro');
  const proMonthly = proPlan?.monthlyNgn ?? 12000;
  const proYearly = Math.round(proMonthly * 12 * 0.8);

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'storefront', label: 'Storefront', icon: Store },
    { id: 'delivery', label: 'File Delivery', icon: ShieldCheck },
    { id: 'payouts', label: 'Payouts & Bank', icon: Landmark },
    { id: 'kyc', label: 'KYC Verification', icon: BadgeCheck },
    { id: 'billing', label: 'Plan & Billing', icon: Crown },
    { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  ];

  const copyWorkspaceId = () => {
    navigator.clipboard?.writeText(workspaceId);
    setCopiedId(true);
    notify('Workspace ID copied');
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Settings</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Manage your ZivanaHub account, storefront link, file delivery, settlement bank, and preferences.
        </p>
      </div>

      {/* 2-Pane Tabbed Settings Container */}
      <div className="zivana-card overflow-hidden flex flex-col md:flex-row min-h-[560px]">
        {/* Left Navigation Rail */}
        <aside className="w-full md:w-64 shrink-0 bg-[#FAF9F6] border-b md:border-b-0 md:border-r border-[#ECE9E0] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Workspace Identity Header */}
            <div className="flex items-center gap-3 px-2 pt-1">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#001F3F] to-[#D97736] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#16191D] truncate">
                  {settings.studioName || 'Your Store'}
                </p>
                <p className="text-[11px] text-[#64686F] truncate">{planName} Plan</p>
              </div>
            </div>

            {/* Tab Buttons */}
            <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#001F3F] shadow-xs border border-[#E7E4DA]'
                        : 'text-[#555961] hover:bg-black/[0.04]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#001F3F]' : 'text-[#8C9098]'}`} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden md:flex items-center justify-between gap-2 px-2 pt-3 border-t border-[#ECE9E0] text-[11px] text-[#8C9098]">
            <span>Workspace</span>
            <span className="font-mono text-[#4B4F56] truncate">{handle || 'store'}</span>
          </div>
        </aside>

        {/* Right Active Settings Pane */}
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-between gap-6 bg-white">
          {/* ACCOUNT TAB */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#16191D]">Profile</h2>
                <p className="text-xs text-[#64686F] mt-1">
                  Your creator identity across ZivanaHub receipts, storefronts, and payouts.
                </p>
              </div>

              <div className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-4 flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#001F3F] to-[#D97736] text-white text-sm font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#16191D]">
                    {settings.creatorName || me.fullName || 'Creator Account'}
                  </p>
                  <p className="text-xs text-[#64686F]">
                    Workspace avatar shown beside your studio name
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Full name
                  </label>
                  <input
                    value={settings.creatorName}
                    onChange={(e) => setSettings({ ...settings, creatorName: e.target.value })}
                    placeholder="Your full name"
                    className="w-full h-11 px-4 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Email address
                  </label>
                  <input
                    value={me.email || ''}
                    readOnly
                    className="w-full h-11 px-4 rounded-full bg-[#F2F0EA] border border-[#E7E4DA] text-sm text-[#64686F] cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-3 border-t border-[#F0EDE5]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#4B4F56]">Workspace role</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#16191D]">
                    {me.role || 'Owner'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#4B4F56]">Workspace ID</span>
                  <button
                    type="button"
                    onClick={copyWorkspaceId}
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-[#4B4F56] hover:text-[#001F3F] cursor-pointer"
                  >
                    {workspaceId}
                    {copiedId ? (
                      <Check className="h-3.5 w-3.5 text-[#147A52]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#8C9098]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STOREFRONT TAB */}
          {activeTab === 'storefront' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#16191D]">Storefront Identity</h2>
                <p className="text-xs text-[#64686F] mt-1">
                  Control your studio name, vanity URL, and checkout currency defaults.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Studio Name
                  </label>
                  <input
                    value={settings.studioName}
                    onChange={(e) => setSettings({ ...settings, studioName: e.target.value })}
                    placeholder="e.g. Zivana Creative Studio"
                    className="w-full h-11 px-4 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Default Currency
                  </label>
                  <select
                    value={settings.defaultCurrency}
                    onChange={(e) =>
                      setSettings({ ...settings, defaultCurrency: e.target.value as CurrencyCode })
                    }
                    className="w-full h-11 px-4 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-sm font-medium focus:outline-none focus:border-[#001F3F]"
                  >
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                      <option key={code} value={code}>
                        {code} ({CURRENCIES[code].symbol})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Storefront URL
                </label>
                <input
                  value={settings.storeSlug}
                  onChange={(e) => setSettings({ ...settings, storeSlug: e.target.value })}
                  className="w-full h-11 px-4 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
                />
                {handle && (
                  <p className="text-[11px] text-[#64686F] mt-1.5">
                    Also accessible via{' '}
                    <span className="font-mono font-semibold text-[#001F3F]">
                      {handle}.zivanahub.com
                    </span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#16191D]">
                    Pass transaction fee to customer at checkout
                  </p>
                  <p className="text-[11px] text-[#64686F] mt-0.5">
                    Buyer covers the {salesFee}% platform fee so you keep 100% of your listed product price.
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.passFeeToCustomer}
                  onChange={(v) => setSettings({ ...settings, passFeeToCustomer: v })}
                />
              </div>
            </div>
          )}

          {/* FILE DELIVERY TAB */}
          {activeTab === 'delivery' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#16191D]">Private File Delivery</h2>
                <p className="text-xs text-[#64686F] mt-1">
                  Control signed download link lifetimes, download limits, and automated buyer receipts.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Download link expiry
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={5}
                      max={60}
                      value={linkExpiryMin}
                      onChange={(e) => setLinkExpiryMin(e.target.value)}
                      className="w-full h-11 pl-4 pr-14 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#8C9098]">
                      min
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C9098] mt-1">
                    Short-lived links reduce unauthorized file sharing (5–60 min).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Max downloads per purchase
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={maxDownloads}
                      onChange={(e) => setMaxDownloads(e.target.value)}
                      className="w-full h-11 pl-4 pr-14 rounded-full bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#8C9098]">
                      files
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8C9098] mt-1">
                    Allowed downloads per receipt (1–25).
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#16191D]">
                    Receipt email sender name
                  </label>
                  {planKey === 'starter' && (
                    <Link
                      href="/billing"
                      className="text-[11px] font-semibold text-[#001F3F] hover:underline"
                    >
                      Unlock custom sender on Pro →
                    </Link>
                  )}
                </div>
                <input
                  value={`${settings.studioName || 'Your Store'} via ZivanaHub`}
                  readOnly
                  className="w-full h-11 px-4 rounded-full bg-[#F2F0EA] border border-[#E7E4DA] text-sm text-[#64686F]"
                />
              </div>

              <div className="space-y-4 pt-3 border-t border-[#F0EDE5]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#16191D]">
                      Send instant buyer email receipts
                    </p>
                    <p className="text-[11px] text-[#64686F] mt-0.5">
                      Deliver download buttons, course access, and QR passes straight to buyer inboxes.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.instantFulfilment}
                    onChange={(v) => setSettings({ ...settings, instantFulfilment: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#16191D]">
                      Automated abandoned checkout recovery emails
                    </p>
                    <p className="text-[11px] text-[#64686F] mt-0.5">
                      Remind buyers who started checkout without completing payment.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.abandonedCartRecovery}
                    onChange={(v) => setSettings({ ...settings, abandonedCartRecovery: v })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* PAYOUTS & BANK TAB */}
          {activeTab === 'payouts' && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#16191D]">Payout Bank Account</h2>
                  <p className="text-xs text-[#64686F] mt-1">
                    Cleared sales and Fan Support payouts settle directly to your verified bank account.
                  </p>
                </div>
                <Link
                  href="/payments"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#001F3F] hover:underline shrink-0"
                >
                  Open Earnings
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <PayoutBankCard
                initialBank={settings.payoutBank}
                initialMask={settings.payoutAccountMask}
                initialSubaccount={settings.paystackSubaccountCode}
                onSaved={(bankName, mask, subaccountCode) =>
                  setSettings((prev) => ({
                    ...prev,
                    payoutBank: bankName,
                    payoutAccountMask: mask,
                    paystackSubaccountCode: subaccountCode || prev.paystackSubaccountCode,
                  }))
                }
              />
            </div>
          )}

          {/* KYC VERIFICATION TAB */}
          {activeTab === 'kyc' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#16191D]">Creator KYC Verification</h2>
                <p className="text-xs text-[#64686F] mt-1">
                  Verify your identity once to unlock uninterrupted automatic Paystack payouts.
                </p>
              </div>

              <KycVerificationCard
                initialStatus={settings.kycStatus}
                initialIdType={settings.kycIdType}
                initialIdNumber={settings.kycIdNumber}
                initialPhone={settings.kycPhone}
                initialDocUrl={settings.kycDocumentUrl}
                onSubmitted={(kycStatus) => setSettings((prev) => ({ ...prev, kycStatus }))}
              />
            </div>
          )}

          {/* PLAN & BILLING TAB */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#16191D]">Plan &amp; Paystack Billing</h2>
                  <p className="text-xs text-[#64686F] mt-1">
                    Compare Starter, Pro, and Turbo tiers to lower fees and unlock hosted courses &amp; pixels.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#16191D] shrink-0">
                  • {planName}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-4">
                  <p className="text-[11px] font-semibold text-[#64686F]">Sales fee</p>
                  <p className="text-2xl font-extrabold font-mono text-[#001F3F] mt-1">
                    {salesFee}%
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-4">
                  <p className="text-[11px] font-semibold text-[#64686F]">Upload limit</p>
                  <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1">
                    {uploadLimit}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-4">
                  <p className="text-[11px] font-semibold text-[#64686F]">Product allowance</p>
                  <p className="text-base font-bold text-[#16191D] mt-2">
                    {plan?.maxProducts && plan.maxProducts > 0
                      ? `${plan.maxProducts} products`
                      : 'Unlimited products'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F2F7F5] border border-[#D4E6DF] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#16191D]">
                    {planKey === 'starter'
                      ? `Upgrade to ZivanaHub Pro (${formatMoney(proMonthly, 'NGN')}/mo or ${formatMoney(proYearly, 'NGN')}/yr)`
                      : `Manage your ZivanaHub ${planName} subscription`}
                  </p>
                  <p className="text-xs text-[#64686F] mt-0.5">
                    Billed securely via Paystack Subscriptions with cancel-anytime control.
                  </p>
                </div>
                <Link
                  href="/billing"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold transition"
                >
                  {planKey === 'starter' ? 'Upgrade' : 'Manage Plan'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* PREFERENCES TAB */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#16191D]">Workspace Preferences</h2>
                <p className="text-xs text-[#64686F] mt-1">
                  Fine-tune live sale alerts, email notifications, and checkout fee preferences.
                </p>
              </div>

              <div className="space-y-5 pt-2 border-t border-[#F0EDE5]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#16191D]">New sale &amp; payout alerts</p>
                    <p className="text-xs text-[#64686F] mt-0.5">
                      Receive instant email notifications whenever a buyer completes checkout or sends Fan Support.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.emailNotifications}
                    onChange={(v) => setSettings({ ...settings, emailNotifications: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#16191D]">Abandoned checkout recovery</p>
                    <p className="text-xs text-[#64686F] mt-0.5">
                      Automatically follow up with buyers who drop off before paying.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.abandonedCartRecovery}
                    onChange={(v) => setSettings({ ...settings, abandonedCartRecovery: v })}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#16191D]">Pass transaction fee to buyer</p>
                    <p className="text-xs text-[#64686F] mt-0.5">
                      Add the {salesFee}% platform fee at checkout so you receive 100% of your product price.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={settings.passFeeToCustomer}
                    onChange={(v) => setSettings({ ...settings, passFeeToCustomer: v })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Bottom Save Bar (shown on editable settings tabs) */}
          {activeTab !== 'payouts' && activeTab !== 'kyc' && activeTab !== 'billing' && (
            <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
