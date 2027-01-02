'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  Copy,
  Crown,
  Landmark,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { apiFetch, CURRENCIES, CurrencyCode, formatMoney, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PayoutBankCard } from '@/components/PayoutBankCard';
import { KycVerificationCard } from '@/components/KycVerificationCard';
import { CreatorTwoFactorCard } from '@/components/CreatorTwoFactorCard';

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
  autoPayoutEnabled?: boolean;
  autoPayoutFrequency?: 'weekly' | 'monthly';
  autoPayoutDay?: number;
  autoPayoutMinNgn?: number;
  payoutRequireOtp?: boolean;
  payoutEmailOnArrival?: boolean;
  payoutMonthlyStatement?: boolean;
  customDomain?: string;
  instantFulfilment: boolean;
  emailNotifications: boolean;
  abandonedCartRecovery: boolean;
  passFeeToCustomer: boolean;
}

interface AuthMeSummary {
  email?: string;
  role?: string;
  fullName?: string;
  storeLogoUrl?: string | null;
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
  | 'team'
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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    const valid: SettingsTab[] = [
      'account',
      'storefront',
      'delivery',
      'payouts',
      'kyc',
      'team',
      'billing',
      'preferences',
    ];
    if (tab && valid.includes(tab as SettingsTab)) {
      setActiveTab(tab as SettingsTab);
    }
  }, []);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [me, setMe] = useState<AuthMeSummary>({});
  const [plan, setPlan] = useState<PlanSummary | null>(null);
  const [linkExpiryMin, setLinkExpiryMin] = useState('15');
  const [maxDownloads, setMaxDownloads] = useState('5');
  const [team, setTeam] = useState<
    Array<{ id: string; fullName: string; email: string; role: string; status: string; inviteUrl: string; createdAt: string }>
  >([]);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'support' | 'viewer'>('support');
  const [inviting, setInviting] = useState(false);

  const loadTeam = async () => {
    try {
      const res = await apiFetch<{ items: typeof team }>('/workspace/team');
      setTeam(res.items || []);
    } catch {
      setTeam([]);
    }
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await apiFetch('/workspace/team', {
        method: 'POST',
        body: JSON.stringify({ fullName: inviteName, email: inviteEmail, role: inviteRole }),
      });
      setInviteName('');
      setInviteEmail('');
      notify('Team invite created & emailed!');
      loadTeam();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not invite teammate.');
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (id: string, role: string) => {
    try {
      await apiFetch(`/workspace/team/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      notify('Updated collaborator permissions');
      loadTeam();
    } catch {
      notify('Could not update role');
    }
  };

  const handleRemoveMember = async (id: string) => {
    try {
      await apiFetch(`/workspace/team/${id}`, { method: 'DELETE' });
      notify('Collaborator removed');
      loadTeam();
    } catch {
      notify('Could not remove collaborator');
    }
  };

  const [settings, setSettings] = useState<SettingsModel>({
    creatorName: '',
    studioName: '',
    storeSlug: '',
    defaultCurrency: 'NGN',
    payoutBank: '',
    payoutAccountMask: '',
    paystackSubaccountCode: '',
    payoutSchedule: 'Auto (T+1 Business Day)',
    autoPayoutEnabled: false,
    autoPayoutFrequency: 'weekly',
    autoPayoutDay: 5,
    autoPayoutMinNgn: 5000,
    payoutRequireOtp: false,
    payoutEmailOnArrival: true,
    payoutMonthlyStatement: false,
    customDomain: '',
    instantFulfilment: true,
    emailNotifications: true,
    abandonedCartRecovery: true,
    passFeeToCustomer: false,
  });
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleSaving, setScheduleSaving] = useState(false);

  const patchPayoutPref = async (patch: Partial<SettingsModel>, successMsg?: string) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    try {
      await apiFetch('/workspace/settings', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      if (successMsg) notify(successMsg);
    } catch {
      notify('Could not update payout preference right now');
    }
  };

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
  const logoUrl = resolveAssetUrl(me.storeLogoUrl);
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
    { id: 'team', label: 'Team & Roles', icon: Users },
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
    <div className="w-full space-y-6">
      {/* Header + Live Workspace Status Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Workspace Configuration
          </span>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12] mt-0.5">
            Workspace <span className="ed-dash-accent">Settings.</span>
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Manage your ZivanaHub account, storefront link, file delivery, settlement bank, and
            preferences.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-bold text-[#0B1628]">
            <Crown className="h-3.5 w-3.5 text-[#D97736]" /> {planName} Plan
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
              settings.kycStatus === 'APPROVED'
                ? 'bg-[#E6F8F5] text-[#0D9488]'
                : 'bg-[#FEF3C7] text-[#B45309]'
            }`}
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            {settings.kycStatus === 'APPROVED' ? 'KYC Verified' : 'KYC Pending'}
          </span>
          {handle && (
            <Link
              href={`/${handle}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold transition"
            >
              Visit Store <ArrowRight className="h-3.5 w-3.5 text-[#5EEAD4]" />
            </Link>
          )}
        </div>
      </div>

      {/* 2-Pane Tabbed Settings Container */}
      <div className="zivana-card overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        {/* Left Navigation Rail */}
        <aside className="md:col-span-4 lg:col-span-3 bg-[#FAF9F6] border-b md:border-b-0 md:border-r border-[#ECE9E0] p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Workspace Identity Header */}
            <div className="rounded-2xl bg-[#0B1628] text-white p-3.5 flex items-center gap-3">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={settings.studioName || 'Store Logo'}
                  className="h-10 w-10 rounded-xl object-cover bg-white shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-xl bg-[#14B8A6] text-[#051336] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate">
                  {settings.studioName || 'Your Store'}
                </p>
                <p className="text-[11px] text-[#5EEAD4] font-semibold truncate">
                  {planName} Workspace
                </p>
              </div>
            </div>

            {/* Tab Buttons */}
            <nav className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? 'bg-[#0B1628] text-white shadow-xs'
                        : 'text-[#475569] hover:bg-[#EFECE3] hover:text-[#0B1628]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#5EEAD4]' : 'text-[#8C9098]'}`}
                    />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden md:flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#ECE9E0] text-[11px] text-[#64748B]">
            <span className="font-semibold">Handle</span>
            <span className="font-mono font-bold text-[#0B1628] truncate">/{handle || 'store'}</span>
          </div>
        </aside>

        {/* Right Active Settings Pane */}
        <div className="md:col-span-8 lg:col-span-9 p-6 md:p-9 flex flex-col justify-between gap-6 bg-white min-w-0">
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
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={settings.studioName || 'Store Logo'}
                    className="h-11 w-11 rounded-full object-cover border border-[#E7E4DA] bg-white shrink-0"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#001F3F] to-[#D97736] text-white text-sm font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                )}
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

              <CreatorTwoFactorCard />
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

              {/* Automatic withdrawals */}
              <div className="pt-2 space-y-3">
                <h3 className="text-base font-bold text-[#16191D]">Automatic withdrawals</h3>
                <div className="rounded-2xl bg-white border border-[#E7E4DA] px-5 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#F2F0EA] text-[#4B4F56] flex items-center justify-center shrink-0">
                      <Calendar className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-[#16191D]">
                          Get paid on a schedule
                        </p>
                        {settings.autoPayoutEnabled && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F5EE] text-[#147A52] border border-[#CBEAD9]">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#64686F] mt-0.5">
                        {settings.autoPayoutEnabled
                          ? settings.autoPayoutFrequency === 'monthly'
                            ? `Monthly on day ${settings.autoPayoutDay || 1} · Min ₦${Number(settings.autoPayoutMinNgn || 5000).toLocaleString('en-NG')}`
                            : `Weekly every ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][settings.autoPayoutDay || 5] || 'Friday'} · Min ₦${Number(settings.autoPayoutMinNgn || 5000).toLocaleString('en-NG')}`
                          : "Choose a day and we'll send your balance to your bank."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScheduleModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#E2DFD5] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] shrink-0 cursor-pointer transition"
                  >
                    {settings.autoPayoutEnabled ? 'Edit' : 'Set up'}
                  </button>
                </div>
              </div>

              {/* Security and alerts */}
              <div className="pt-2 space-y-3">
                <h3 className="text-base font-bold text-[#16191D]">Security and alerts</h3>
                <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
                  <div className="px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#16191D]">
                        Ask for a code when I withdraw
                      </p>
                      <p className="text-xs text-[#64686F] mt-0.5">
                        We&apos;ll email it to you each time.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(settings.payoutRequireOtp)}
                      onChange={(v) =>
                        patchPayoutPref(
                          { payoutRequireOtp: v },
                          v ? 'Withdrawal email code enabled' : 'Withdrawal email code disabled',
                        )
                      }
                    />
                  </div>

                  <div className="px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#16191D]">
                        Email me when money arrives
                      </p>
                      <p className="text-xs text-[#64686F] mt-0.5">
                        One email for each withdrawal.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={settings.payoutEmailOnArrival !== false}
                      onChange={(v) =>
                        patchPayoutPref(
                          { payoutEmailOnArrival: v },
                          v ? 'Withdrawal arrival emails enabled' : 'Withdrawal arrival emails paused',
                        )
                      }
                    />
                  </div>

                  <div className="px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#16191D]">
                        Email me my monthly statement
                      </p>
                      <p className="text-xs text-[#64686F] mt-0.5">
                        On the 1st, for the month before.
                      </p>
                    </div>
                    <ToggleSwitch
                      checked={Boolean(settings.payoutMonthlyStatement)}
                      onChange={(v) =>
                        patchPayoutPref(
                          { payoutMonthlyStatement: v },
                          v ? 'Monthly statement emails enabled' : 'Monthly statement emails paused',
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Automatic Withdrawals Setup Modal */}
              {scheduleModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5">
                    <div>
                      <h3 className="text-lg font-bold text-[#16191D]">Automatic withdrawals</h3>
                      <p className="text-xs text-[#64686F] mt-1">
                        Automatically send your cleared balance to your connected bank account on your chosen day.
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] px-4 py-3">
                      <div>
                        <p className="text-xs font-bold text-[#16191D]">Enable scheduled payouts</p>
                        <p className="text-[11px] text-[#64686F]">Runs automatically when your cleared balance meets the minimum.</p>
                      </div>
                      <ToggleSwitch
                        checked={Boolean(settings.autoPayoutEnabled)}
                        onChange={(v) => setSettings((prev) => ({ ...prev, autoPayoutEnabled: v }))}
                      />
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                          Frequency
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['weekly', 'monthly'] as const).map((freq) => (
                            <button
                              key={freq}
                              type="button"
                              onClick={() =>
                                setSettings((prev) => ({
                                  ...prev,
                                  autoPayoutFrequency: freq,
                                  autoPayoutDay: freq === 'weekly' ? 5 : 1,
                                }))
                              }
                              className={`h-10 rounded-xl border text-xs font-semibold capitalize cursor-pointer transition ${
                                (settings.autoPayoutFrequency || 'weekly') === freq
                                  ? 'bg-[#001F3F] text-white border-[#001F3F]'
                                  : 'bg-[#FAF9F6] text-[#4B4F56] border-[#E7E4DA]'
                              }`}
                            >
                              {freq}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                          {(settings.autoPayoutFrequency || 'weekly') === 'weekly' ? 'Day of the week' : 'Day of the month'}
                        </label>
                        {(settings.autoPayoutFrequency || 'weekly') === 'weekly' ? (
                          <select
                            value={settings.autoPayoutDay || 5}
                            onChange={(e) =>
                              setSettings((prev) => ({ ...prev, autoPayoutDay: Number(e.target.value) }))
                            }
                            className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-medium text-[#16191D]"
                          >
                            <option value={1}>Every Monday</option>
                            <option value={2}>Every Tuesday</option>
                            <option value={3}>Every Wednesday</option>
                            <option value={4}>Every Thursday</option>
                            <option value={5}>Every Friday</option>
                          </select>
                        ) : (
                          <select
                            value={settings.autoPayoutDay || 1}
                            onChange={(e) =>
                              setSettings((prev) => ({ ...prev, autoPayoutDay: Number(e.target.value) }))
                            }
                            className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-medium text-[#16191D]"
                          >
                            <option value={1}>1st of every month</option>
                            <option value={15}>15th of every month</option>
                            <option value={28}>28th of every month</option>
                          </select>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                          Minimum balance to trigger payout (NGN)
                        </label>
                        <input
                          type="number"
                          min={500}
                          step={500}
                          value={settings.autoPayoutMinNgn ?? 5000}
                          onChange={(e) =>
                            setSettings((prev) => ({ ...prev, autoPayoutMinNgn: Number(e.target.value) }))
                          }
                          className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono text-[#16191D]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setScheduleModalOpen(false)}
                        className="px-4 py-2 rounded-full text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={scheduleSaving}
                        onClick={async () => {
                          setScheduleSaving(true);
                          await patchPayoutPref(
                            {
                              autoPayoutEnabled: Boolean(settings.autoPayoutEnabled),
                              autoPayoutFrequency: settings.autoPayoutFrequency || 'weekly',
                              autoPayoutDay: settings.autoPayoutDay || 5,
                              autoPayoutMinNgn: settings.autoPayoutMinNgn || 5000,
                            },
                            settings.autoPayoutEnabled
                              ? 'Automatic withdrawal schedule saved!'
                              : 'Automatic withdrawals turned off',
                          );
                          setScheduleSaving(false);
                          setScheduleModalOpen(false);
                        }}
                        className="px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {scheduleSaving ? 'Saving...' : 'Save schedule'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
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

          {/* TEAM & COLLABORATOR ROLES TAB */}
          {activeTab === 'team' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1628]">
                  Creator Team Seats &amp; Collaborator Permissions
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Invite teammates to help run your storefront with granular access: <strong>Admin</strong> (full studio), <strong>Support</strong> (orders &amp; customers), or <strong>Viewer</strong> (read-only analytics).
                </p>
              </div>

              <form
                onSubmit={handleInviteMember}
                className="rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-[#475569] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Tunde Bello"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#DFDCD1] text-xs font-medium text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-[#475569] mb-1">
                    Teammate Email
                  </label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@studio.com"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#DFDCD1] text-xs font-medium text-[#0B1628] focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-[#475569] mb-1">
                    Role
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as 'admin' | 'support' | 'viewer')}
                    className="w-full h-10 px-2.5 rounded-xl bg-white border border-[#DFDCD1] text-xs font-bold text-[#0B1628]"
                  >
                    <option value="admin">Admin</option>
                    <option value="support">Support</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={inviting}
                    className="w-full h-10 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {inviting ? 'Sending...' : 'Invite'}
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {team.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#DFDCD1] p-8 text-center text-xs text-[#64748B]">
                    No collaborators invited yet. Add an Admin, Support, or Viewer seat above.
                  </div>
                ) : (
                  team.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-[#ECE9E0] bg-white p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[#0B1628]">{m.fullName}</p>
                          <span className="px-2 py-0.5 rounded-full bg-[#F2F0EA] text-[10px] font-bold uppercase text-[#475569]">
                            {m.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B]">{m.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value)}
                          className="h-9 px-2.5 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-bold text-[#0B1628]"
                        >
                          <option value="admin">Admin</option>
                          <option value="support">Support</option>
                          <option value="viewer">Viewer</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(m.inviteUrl);
                            notify('Invite link copied!');
                          }}
                          className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-semibold text-[#0B1628] hover:border-[#001F3F] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" /> Invite Link
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.id)}
                          className="h-9 w-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 inline-flex items-center justify-center cursor-pointer"
                          title="Remove collaborator"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Bottom Save Bar (shown on editable settings tabs) */}
          {activeTab !== 'payouts' &&
            activeTab !== 'kyc' &&
            activeTab !== 'team' &&
            activeTab !== 'billing' && (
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

          {/* Danger Zone: Permanent Account Deletion */}
          <div className="pt-5 mt-2 border-t border-[#F0EDE5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-red-700 uppercase tracking-wider">
                Danger Zone
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                Permanently delete your ZivanaHub creator account, products, and studio data.
              </p>
            </div>
            <Link
              href="/delete-account"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white text-red-700 text-xs font-bold transition self-start sm:self-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
