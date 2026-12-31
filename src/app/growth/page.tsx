'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Percent, Plus, Tag, Trash2, Users } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">
            Coupons &amp; Affiliates
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Run flash discount codes and grow sales with performance-based affiliate partners
          </p>
        </div>

        <div className="inline-flex rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA] self-start">
          <button
            onClick={() => setTab('coupons')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              tab === 'coupons' ? 'bg-[#001F3F] text-white' : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" /> Discount Coupons ({coupons.length})
          </button>
          <button
            onClick={() => setTab('affiliates')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              tab === 'affiliates'
                ? 'bg-[#001F3F] text-white'
                : 'text-[#64686F] hover:text-[#16191D]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Affiliates ({affiliates.length})
          </button>
        </div>
      </div>

      {tab === 'coupons' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={createCoupon} className="xl:col-span-4 zivana-card p-6 space-y-4">
            <h2 className="text-[15.5px] font-bold text-[#16191D] flex items-center gap-2">
              <Percent className="h-4 w-4 text-[#001F3F]" /> Create Promo Code
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Code</label>
              <input
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. LAUNCH20"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm uppercase focus:outline-none focus:border-[#001F3F]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={percentOff}
                  onChange={(e) => setPercentOff(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Max Uses
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Create Coupon
            </button>
          </form>

          <div className="xl:col-span-8 zivana-card p-6 overflow-x-auto">
            <h2 className="text-[15.5px] font-bold text-[#16191D] mb-4">Active Promo Codes</h2>
            {coupons.length === 0 ? (
              <p className="text-xs text-[#8C9098] py-8 text-center">
                No coupons yet — create one like <code className="font-mono">LAUNCH20</code> on the
                left.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                    <th className="pb-3 font-semibold">Code</th>
                    <th className="pb-3 font-semibold">Discount</th>
                    <th className="pb-3 font-semibold">Redemptions</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE8]">
                  {coupons.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3.5 font-mono font-bold text-[#001F3F]">{c.code}</td>
                      <td className="py-3.5 font-mono font-semibold">{c.percentOff}% OFF</td>
                      <td className="py-3.5 font-mono text-[#64686F]">
                        {c.usedCount} / {c.maxUses}
                      </td>
                      <td className="py-3.5">
                        <button
                          onClick={async () => {
                            await apiFetch(`/growth/coupons/${c.id}`, { method: 'PATCH' });
                            loadAll();
                          }}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                            c.active
                              ? 'bg-[#E8EEF5] text-[#001F3F]'
                              : 'bg-[#F2F0EA] text-[#8C9098]'
                          }`}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={async () => {
                            await apiFetch(`/growth/coupons/${c.id}`, { method: 'DELETE' });
                            notify(`Deleted coupon ${c.code}`);
                            loadAll();
                          }}
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E4DA] text-[#8C9098] hover:text-[#E76F51] inline-flex items-center justify-center cursor-pointer"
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
          <form onSubmit={createAffiliate} className="xl:col-span-4 zivana-card p-6 space-y-4">
            <h2 className="text-[15.5px] font-bold text-[#16191D] flex items-center gap-2">
              <Users className="h-4 w-4 text-[#001F3F]" /> Invite Affiliate Partner
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Partner Name
              </label>
              <input
                required
                value={affName}
                onChange={(e) => setAffName(e.target.value)}
                placeholder="e.g. Tunde Creator"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={affEmail}
                onChange={(e) => setAffEmail(e.target.value)}
                placeholder="partner@email.com"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Ref Code (Optional)
                </label>
                <input
                  value={affCode}
                  onChange={(e) => setAffCode(e.target.value.toUpperCase())}
                  placeholder="TUNDE20"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm uppercase focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Commission (%)
                </label>
                <input
                  type="number"
                  min={5}
                  max={70}
                  value={affComm}
                  onChange={(e) => setAffComm(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Affiliate
            </button>
          </form>

          <div className="xl:col-span-8 zivana-card p-6 overflow-x-auto">
            <h2 className="text-[15.5px] font-bold text-[#16191D] mb-4">Your Affiliate Network</h2>
            {affiliates.length === 0 ? (
              <p className="text-xs text-[#8C9098] py-8 text-center">
                No affiliates yet — add a partner to generate their tracked referral link.
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                    <th className="pb-3 font-semibold">Partner</th>
                    <th className="pb-3 font-semibold">Referral Link</th>
                    <th className="pb-3 font-semibold">Split</th>
                    <th className="pb-3 font-semibold">Sales</th>
                    <th className="pb-3 font-semibold">Earned</th>
                    <th className="pb-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EFE8]">
                  {affiliates.map((a) => {
                    const link = `zivanahub.com/${storeHandle}?ref=${a.code}`;
                    return (
                      <tr key={a.id} className="hover:bg-[#FAF9F6]">
                        <td className="py-3.5">
                          <p className="font-bold text-[#16191D]">{a.name}</p>
                          <p className="text-[11px] text-[#8C9098]">{a.email}</p>
                        </td>
                        <td className="py-3.5">
                          <button
                            onClick={() => notify(`Copied https://${link}`)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2F0EA] font-mono text-[11px] text-[#001F3F] hover:bg-[#E8EEF5] cursor-pointer"
                          >
                            {a.code} <Copy className="h-3 w-3" />
                          </button>
                        </td>
                        <td className="py-3.5 font-mono font-semibold">{a.commissionPercent}%</td>
                        <td className="py-3.5 font-mono">{a.salesCount}</td>
                        <td className="py-3.5 font-mono font-bold text-[#001F3F]">
                          {formatMoney(a.earningsNgn, 'NGN')}
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={async () => {
                              await apiFetch(`/growth/affiliates/${a.id}`, { method: 'DELETE' });
                              notify(`Removed affiliate ${a.name}`);
                              loadAll();
                            }}
                            className="h-7 w-7 rounded-lg bg-white border border-[#E7E4DA] text-[#8C9098] hover:text-[#E76F51] inline-flex items-center justify-center cursor-pointer"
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
