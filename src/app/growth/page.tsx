'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Copy,
  Percent,
  Plus,
  Sparkles,
  Tag,
  TicketPercent,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface CouponItem {
  id: string;
  code: string;
  percentOff: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
}

interface AffiliateItem {
  id: string;
  name: string;
  email: string;
  code: string;
  commissionPercent: number;
  clicks: number;
  salesCount: number;
  earningsNgn: number;
  active: boolean;
}

const PRESET_COUPONS = [
  { code: 'LAUNCH20', pct: '20', uses: '100' },
  { code: 'VIP15', pct: '15', uses: '50' },
  { code: 'FLASH30', pct: '30', uses: '25' },
];

export default function GrowthPage() {
  const { notify } = useApp();
  const [tab, setTab] = useState<'coupons' | 'affiliates'>('coupons');

  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateItem[]>([]);
  const [storeHandle, setStoreHandle] = useState('kemi');

  const [couponCode, setCouponCode] = useState('');
  const [percentOff, setPercentOff] = useState('20');
  const [maxUses, setMaxUses] = useState('100');

  const [affName, setAffName] = useState('');
  const [affEmail, setAffEmail] = useState('');
  const [affCode, setAffCode] = useState('');
  const [affComm, setAffComm] = useState('20');

  const loadAll = useCallback(async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        apiFetch<{ items: CouponItem[] }>('/growth/coupons'),
        apiFetch<{ items: AffiliateItem[]; storeHandle: string }>('/growth/affiliates'),
      ]);
      setCoupons(cRes.items);
      setAffiliates(aRes.items);
      if (aRes.storeHandle) setStoreHandle(aRes.storeHandle);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/growth/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: couponCode,
          percentOff: Number(percentOff) || 15,
          maxUses: Number(maxUses) || 100,
        }),
      });
      notify(`Coupon "${couponCode.toUpperCase()}" created!`);
      setCouponCode('');
      loadAll();
    } catch (err: any) {
      notify(err?.message || 'Could not create coupon');
    }
  };

  const createAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/growth/affiliates', {
        method: 'POST',
        body: JSON.stringify({
          name: affName,
          email: affEmail,
          code: affCode || undefined,
          commissionPercent: Number(affComm) || 20,
        }),
      });
      notify(`Added affiliate "${affName}"!`);
      setAffName('');
      setAffEmail('');
      setAffCode('');
      loadAll();
    } catch (err: any) {
      notify(err?.message || 'Could not add affiliate');
    }
  };

  const activeCouponsCount = coupons.filter((c) => c.active).length;
  const totalRedemptions = coupons.reduce((sum, c) => sum + c.usedCount, 0);
  const totalAffiliateSales = affiliates.reduce((sum, a) => sum + a.salesCount, 0);
  const totalAffiliateEarnings = affiliates.reduce((sum, a) => sum + a.earningsNgn, 0);

  return (
    <div className="w-full space-y-6">
      {/* Header + Segmented Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0D9488]">
            <TrendingUp className="h-3.5 w-3.5" /> Growth Engine
          </span>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12] mt-0.5">
            Coupons &amp; <span className="ed-dash-accent">Affiliates.</span>
          </h1>
          <p className="text-[13.5px] text-[#64748B] mt-0.5">
            Run flash discount codes and grow sales with performance-based affiliate partners.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-[#EFECE3] p-1 border border-[#E2DDD0] self-start">
          <button
            type="button"
            onClick={() => setTab('coupons')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              tab === 'coupons'
                ? 'bg-[#0B1628] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0B1628]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" /> Discount Coupons ({coupons.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('affiliates')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              tab === 'affiliates'
                ? 'bg-[#0B1628] text-white shadow-xs'
                : 'text-[#64748B] hover:text-[#0B1628]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Affiliates ({affiliates.length})
          </button>
        </div>
      </div>

      {/* 4-Card Growth KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="zivana-card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Active Coupons</span>
            <span className="h-8 w-8 rounded-xl bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center">
              <TicketPercent className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">{activeCouponsCount}</p>
          <p className="text-[11px] text-[#94A3B8]">{coupons.length} total created</p>
        </div>

        <div className="zivana-card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Coupon Redemptions</span>
            <span className="h-8 w-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center">
              <Percent className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">{totalRedemptions}</p>
          <p className="text-[11px] text-[#94A3B8]">Applied at storefront checkout</p>
        </div>

        <div className="zivana-card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Affiliate Partners</span>
            <span className="h-8 w-8 rounded-xl bg-[#E0E7FF] text-[#3730A3] flex items-center justify-center">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0B1628]">{affiliates.length}</p>
          <p className="text-[11px] text-[#94A3B8]">{totalAffiliateSales} referred sales</p>
        </div>

        <div className="zivana-card p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Affiliate Commissions</span>
            <span className="h-8 w-8 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold font-mono text-[#0D9488]">
            {formatMoney(totalAffiliateEarnings, 'NGN')}
          </p>
          <p className="text-[11px] text-[#94A3B8]">Tracked automatically by ref code</p>
        </div>
      </div>

      {tab === 'coupons' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Create Promo Code Card */}
          <form onSubmit={createCoupon} className="xl:col-span-4 zivana-card p-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-[#0B1628] text-[#5EEAD4] flex items-center justify-center shrink-0">
                <Percent className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[15.5px] font-extrabold text-[#0B1628]">Create Promo Code</h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Buyers enter this code inside your checkout drawer
                </p>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#94A3B8]">
                Quick presets
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_COUPONS.map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => {
                      setCouponCode(preset.code);
                      setPercentOff(preset.pct);
                      setMaxUses(preset.uses);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#E6DEC8] hover:border-[#0B1628] font-mono text-[11px] font-bold text-[#0B1628] cursor-pointer transition"
                  >
                    {preset.code} ({preset.pct}%)
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Promo Code</label>
              <input
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. LAUNCH20"
                className="w-full h-11 px-4 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] font-mono text-sm uppercase focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={percentOff}
                  onChange={(e) => setPercentOff(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] font-mono text-sm focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Max Uses</label>
                <input
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] font-mono text-sm focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition"
            >
              <Plus className="h-4 w-4 text-[#5EEAD4]" /> Create Coupon
            </button>
          </form>

          {/* Active Promo Codes Table */}
          <div className="xl:col-span-8 zivana-card p-6 sm:p-7 overflow-x-auto space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1628]">Active Promo Codes</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Pause, resume, or remove discount codes anytime.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F3EFE6] text-[11px] font-bold text-[#0B1628]">
                {coupons.length} {coupons.length === 1 ? 'code' : 'codes'}
              </span>
            </div>

            {coupons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-12 px-6 text-center space-y-3">
                <span className="h-12 w-12 rounded-2xl bg-[#E6F8F5] text-[#0D9488] mx-auto flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </span>
                <p className="text-sm font-extrabold text-[#0B1628]">No promo codes created yet</p>
                <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
                  Click a preset like <code className="font-mono font-bold text-[#0B1628]">LAUNCH20</code> on
                  the left to run a weekend launch sale or reward loyal subscribers.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE9E0] text-[#64748B] uppercase tracking-wider text-[10.5px]">
                    <th className="pb-3 font-bold">Code</th>
                    <th className="pb-3 font-bold">Discount</th>
                    <th className="pb-3 font-bold">Redemptions</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE8]">
                  {coupons.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF9F6] transition">
                      <td className="py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3EFE6] font-mono font-extrabold text-[#0B1628]">
                          {c.code}
                        </span>
                      </td>
                      <td className="py-3.5 font-mono font-bold text-[#0D9488]">
                        {c.percentOff}% OFF
                      </td>
                      <td className="py-3.5 font-mono text-[#64748B]">
                        {c.usedCount} / {c.maxUses}
                      </td>
                      <td className="py-3.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/growth/coupons/${c.id}`, { method: 'PATCH' });
                            loadAll();
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition ${
                            c.active
                              ? 'bg-[#E6F8F5] text-[#0D9488]'
                              : 'bg-[#F2F0EA] text-[#8C9098]'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/growth/coupons/${c.id}`, { method: 'DELETE' });
                            notify(`Deleted coupon ${c.code}`);
                            loadAll();
                          }}
                          className="h-8 w-8 rounded-xl bg-white border border-[#E7E4DA] text-[#8C9098] hover:text-[#E76F51] hover:border-[#E76F51]/40 inline-flex items-center justify-center cursor-pointer transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Invite Affiliate Card */}
          <form onSubmit={createAffiliate} className="xl:col-span-4 zivana-card p-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-[#0B1628] text-[#5EEAD4] flex items-center justify-center shrink-0">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-[15.5px] font-extrabold text-[#0B1628]">
                  Invite Affiliate Partner
                </h2>
                <p className="text-[11.5px] text-[#64748B]">
                  Generate a tracked referral link with automatic commission splits
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Partner Name</label>
              <input
                required
                value={affName}
                onChange={(e) => setAffName(e.target.value)}
                placeholder="e.g. Tunde Creator"
                className="w-full h-11 px-4 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] text-sm focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={affEmail}
                onChange={(e) => setAffEmail(e.target.value)}
                placeholder="partner@email.com"
                className="w-full h-11 px-4 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] text-sm focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                  Ref Code (Optional)
                </label>
                <input
                  value={affCode}
                  onChange={(e) => setAffCode(e.target.value.toUpperCase())}
                  placeholder="TUNDE20"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] font-mono text-sm uppercase focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                  Commission (%)
                </label>
                <input
                  type="number"
                  min={5}
                  max={70}
                  value={affComm}
                  onChange={(e) => setAffComm(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E2DDD0] font-mono text-sm focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition"
            >
              <Plus className="h-4 w-4 text-[#5EEAD4]" /> Add Affiliate
            </button>
          </form>

          {/* Affiliate Network Table */}
          <div className="xl:col-span-8 zivana-card p-6 sm:p-7 overflow-x-auto space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1628]">Your Affiliate Network</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Copy any partner&apos;s referral link to share directly with them.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F3EFE6] text-[11px] font-bold text-[#0B1628]">
                {affiliates.length} {affiliates.length === 1 ? 'partner' : 'partners'}
              </span>
            </div>

            {affiliates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-12 px-6 text-center space-y-3">
                <span className="h-12 w-12 rounded-2xl bg-[#E0E7FF] text-[#3730A3] mx-auto flex items-center justify-center">
                  <Users className="h-5 w-5" />
                </span>
                <p className="text-sm font-extrabold text-[#0B1628]">No affiliate partners yet</p>
                <p className="text-xs text-[#64748B] max-w-sm mx-auto leading-relaxed">
                  Add a past buyer or creator friend on the left to generate their tracked{' '}
                  <code className="font-mono font-bold text-[#0B1628]">?ref=</code> link.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE9E0] text-[#64748B] uppercase tracking-wider text-[10.5px]">
                    <th className="pb-3 font-bold">Partner</th>
                    <th className="pb-3 font-bold">Referral Link</th>
                    <th className="pb-3 font-bold">Split</th>
                    <th className="pb-3 font-bold">Sales</th>
                    <th className="pb-3 font-bold">Earned</th>
                    <th className="pb-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE8]">
                  {affiliates.map((a) => {
                    const link = `zivanahub.com/${storeHandle}?ref=${a.code}`;
                    return (
                      <tr key={a.id} className="hover:bg-[#FAF9F6] transition">
                        <td className="py-3.5">
                          <p className="font-extrabold text-[#0B1628]">{a.name}</p>
                          <p className="text-[11px] text-[#8C9098]">{a.email}</p>
                        </td>
                        <td className="py-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(`https://${link}`);
                              notify(`Copied https://${link}`);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3EFE6] font-mono text-[11px] font-bold text-[#0B1628] hover:bg-[#E6F8F5] hover:text-[#0D9488] cursor-pointer transition"
                          >
                            {a.code} <Copy className="h-3 w-3" />
                          </button>
                        </td>
                        <td className="py-3.5 font-mono font-bold text-[#0B1628]">
                          {a.commissionPercent}%
                        </td>
                        <td className="py-3.5 font-mono">{a.salesCount}</td>
                        <td className="py-3.5 font-mono font-extrabold text-[#0D9488]">
                          {formatMoney(a.earningsNgn, 'NGN')}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await apiFetch(`/growth/affiliates/${a.id}`, { method: 'DELETE' });
                              notify(`Removed affiliate ${a.name}`);
                              loadAll();
                            }}
                            className="h-8 w-8 rounded-xl bg-white border border-[#E7E4DA] text-[#8C9098] hover:text-[#E76F51] hover:border-[#E76F51]/40 inline-flex items-center justify-center cursor-pointer transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
