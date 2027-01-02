'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Copy,
  Handshake,
  Link2,
  Plus,
  Search,
  Store,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { apiFetch, formatMoney, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';

type AffiliateTab = 'overview' | 'links' | 'marketplace' | 'sales' | 'products' | 'affiliates';

interface MarketplaceProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  priceNgn: number;
  commissionPercent: number;
  earnPerSaleNgn: number;
  coverUrl: string | null;
  creatorName: string;
  creatorHandle: string;
  promoLink: string | null;
  affiliateCode: string | null;
}

interface MyPromoLink {
  id: string;
  code: string;
  creatorStudio: string;
  creatorHandle: string;
  topProductTitle: string;
  topProductPriceNgn: number;
  coverUrl: string | null;
  commissionPercent: number;
  clicks: number;
  salesCount: number;
  earningsNgn: number;
  storeLink: string;
  productLink: string;
}

interface MyAffiliateProduct {
  id: string;
  title: string;
  slug: string;
  format: string;
  priceNgn: number;
  coverUrl: string | null;
  affiliateEnabled: boolean;
  affiliateCommissionPercent: number;
  earnPerSaleNgn: number;
}

interface StoreAffiliate {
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

export default function AffiliatesHubPage() {
  const { currency, notify } = useApp();
  const [activeTab, setActiveTab] = useState<AffiliateTab>('overview');
  const [marketplace, setMarketplace] = useState<MarketplaceProduct[]>([]);
  const [myLinks, setMyLinks] = useState<MyPromoLink[]>([]);
  const [myProducts, setMyProducts] = useState<MyAffiliateProduct[]>([]);
  const [myAffiliates, setMyAffiliates] = useState<StoreAffiliate[]>([]);
  const [storeHandle, setStoreHandle] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Invite Affiliate modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invCode, setInvCode] = useState('');
  const [invComm, setInvComm] = useState('30');
  const [inviting, setInviting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [mktRes, linksRes, prodRes, affRes] = await Promise.all([
        apiFetch<{ items: MarketplaceProduct[] }>('/growth/marketplace').catch(() => ({ items: [] })),
        apiFetch<{ items: MyPromoLink[] }>('/growth/my-links').catch(() => ({ items: [] })),
        apiFetch<{ items: MyAffiliateProduct[] }>('/growth/my-products').catch(() => ({ items: [] })),
        apiFetch<{ items: StoreAffiliate[]; storeHandle: string }>('/growth/affiliates').catch(() => ({
          items: [],
          storeHandle: '',
        })),
      ]);
      setMarketplace(mktRes.items || []);
      setMyLinks(linksRes.items || []);
      setMyProducts(prodRes.items || []);
      setMyAffiliates(affRes.items || []);
      setStoreHandle(affRes.storeHandle || '');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handlePromote = async (p: MarketplaceProduct) => {
    if (p.promoLink) {
      navigator.clipboard?.writeText(p.promoLink);
      setCopiedId(p.id);
      notify(`Affiliate link copied! Earn ${p.commissionPercent}% per sale.`);
      setTimeout(() => setCopiedId(null), 1800);
      return;
    }
    setPromotingId(p.id);
    try {
      const res = await apiFetch<{ promoLink: string }>(`/growth/marketplace/${p.id}/promote`, {
        method: 'POST',
      });
      navigator.clipboard?.writeText(res.promoLink);
      setCopiedId(p.id);
      notify('Affiliate link generated & copied to clipboard!');
      setTimeout(() => setCopiedId(null), 1800);
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not generate affiliate link.');
    } finally {
      setPromotingId(null);
    }
  };

  const handleUpdateProductAffiliate = async (
    productId: string,
    patch: { affiliateEnabled?: boolean; affiliateCommissionPercent?: number },
  ) => {
    setMyProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextComm = patch.affiliateCommissionPercent ?? p.affiliateCommissionPercent;
        return {
          ...p,
          affiliateEnabled: patch.affiliateEnabled ?? p.affiliateEnabled,
          affiliateCommissionPercent: nextComm,
          earnPerSaleNgn: Math.round((p.priceNgn * nextComm) / 100),
        };
      }),
    );
    try {
      await apiFetch(`/growth/my-products/${productId}/affiliate`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      notify('Affiliate product settings saved');
    } catch {
      notify('Could not update product affiliate setting');
    }
  };

  const handleInviteAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invEmail.trim()) return;
    setInviting(true);
    try {
      await apiFetch('/growth/affiliates', {
        method: 'POST',
        body: JSON.stringify({
          name: invName.trim(),
          email: invEmail.trim(),
          code: invCode.trim() || undefined,
          commissionPercent: Number(invComm) || 30,
        }),
      });
      notify(`Invited ${invName} as an affiliate!`);
      setInvName('');
      setInvEmail('');
      setInvCode('');
      setInviteOpen(false);
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not invite affiliate.');
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteAffiliate = async (id: string) => {
    await apiFetch(`/growth/affiliates/${id}`, { method: 'DELETE' });
    notify('Affiliate removed');
    loadAll();
  };

  const filteredMarketplace = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return marketplace;
    return marketplace.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.creatorName.toLowerCase().includes(q) ||
        p.format.toLowerCase().includes(q),
    );
  }, [marketplace, searchQ]);

  const mySalesLinks = useMemo(() => myLinks.filter((l) => l.salesCount > 0), [myLinks]);
  const myTotalEarnings = myLinks.reduce((s, l) => s + l.earningsNgn, 0);
  const myTotalSalesCount = myLinks.reduce((s, l) => s + l.salesCount, 0);
  const listedProductsCount = myProducts.filter((p) => p.affiliateEnabled).length;
  const totalSalesFromAffiliates = myAffiliates.reduce((s, a) => s + a.salesCount, 0);
  const totalEarnedByAffiliates = myAffiliates.reduce((s, a) => s + a.earningsNgn, 0);
  const makingSalesCount = myAffiliates.filter((a) => a.salesCount > 0).length;

  const renderProductCard = (p: MarketplaceProduct) => {
    const cover = resolveAssetUrl(p.coverUrl);
    return (
      <div
        key={p.id}
        className="group rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#001F3F] overflow-hidden transition flex flex-col justify-between"
      >
        <div>
          <div className="aspect-[16/10] w-full bg-[#0B1628] overflow-hidden flex items-center justify-center relative">
            {cover ? (
              <img
                src={cover}
                alt={p.title}
                className="h-full w-full object-cover group-hover:scale-[1.02] transition duration-300"
              />
            ) : (
              <span className="ed-serif text-3xl font-extrabold text-white/85">
                {p.title.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold backdrop-blur-xs">
              {p.commissionPercent}% comm.
            </span>
          </div>
          <div className="p-4 space-y-1">
            <h3 className="text-sm font-bold text-[#16191D] line-clamp-1">{p.title}</h3>
            <p className="text-xs text-[#64686F]">{p.creatorName}</p>
            <div className="pt-2">
              <p className="text-xs font-extrabold text-[#16191D]">
                Earn {formatMoney(p.earnPerSaleNgn, currency)} per sale
              </p>
              <p className="text-[11px] text-[#64686F]">
                {p.commissionPercent}% of {formatMoney(p.priceNgn, currency)}
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4">
          <button
            type="button"
            disabled={promotingId === p.id}
            onClick={() => handlePromote(p)}
            className={`w-full h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
              p.promoLink
                ? 'bg-[#E7F5EE] text-[#147A52] border border-[#CBEAD9] hover:bg-[#D5EFE2]'
                : 'bg-[#001F3F] hover:bg-[#00152B] text-white'
            }`}
          >
            {copiedId === p.id ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Link copied!
              </>
            ) : p.promoLink ? (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy affiliate link
              </>
            ) : promotingId === p.id ? (
              'Generating...'
            ) : (
              'Get affiliate link'
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 w-full max-w-6xl pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Your <span className="ed-dash-accent">Affiliates.</span>
          </h1>
          <p className="text-[14.5px] text-[#374151] mt-1">
            Promote high-converting ZivanaHub products for commissions, or let affiliates sell your products for you.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
        >
          <UserPlus className="h-4 w-4" />
          Invite affiliate
        </button>
      </div>

      {/* 6-Tab Underline Navigation */}
      <div className="border-b border-[#E5E7EB] flex items-center gap-7 overflow-x-auto">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'links', label: 'My links', count: myLinks.length },
            { id: 'marketplace', label: 'Marketplace', count: marketplace.length },
            { id: 'sales', label: 'Sales', count: mySalesLinks.length },
            { id: 'products', label: 'My products', count: myProducts.length },
            { id: 'affiliates', label: 'My affiliates', count: myAffiliates.length },
          ] as Array<{ id: AffiliateTab; label: string; count?: number }>
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[14px] whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 border-b-2 -mb-px ${
                isActive
                  ? 'text-[#111827] font-semibold border-[#111827]'
                  : 'text-[#4B5563] font-medium border-transparent hover:text-[#111827]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#0B1628]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: OVERVIEW ==================== */}
      {activeTab === 'overview' && (
        <div className="space-y-7 pt-1">
          {/* Live 4-Column Summary Strip */}
          <div className="rounded-2xl bg-white border border-[#D1D5DB] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB]">
            <div className="p-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
                My Earnings
              </p>
              <p className="text-[22px] font-bold font-mono text-[#0F766E] mt-1">
                {formatMoney(myTotalEarnings, currency)}
              </p>
              <p className="text-[12.5px] text-[#4B5563] mt-0.5">
                {myTotalSalesCount} referred sale{myTotalSalesCount === 1 ? '' : 's'}
              </p>
            </div>
            <div className="p-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
                Active Links
              </p>
              <p className="text-[22px] font-bold font-mono text-[#111827] mt-1">
                {myLinks.length}
              </p>
              <p className="text-[12.5px] text-[#4B5563] mt-0.5">Tracking your clicks</p>
            </div>
            <div className="p-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
                Listed Products
              </p>
              <p className="text-[22px] font-bold font-mono text-[#111827] mt-1">
                {listedProductsCount}
                <span className="text-[13px] font-normal text-[#4B5563]">
                  {' '}/ {myProducts.length}
                </span>
              </p>
              <p className="text-[12.5px] text-[#4B5563] mt-0.5">Open to promoters</p>
            </div>
            <div className="p-5">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4B5563]">
                My Affiliates
              </p>
              <p className="text-[22px] font-bold font-mono text-[#111827] mt-1">
                {myAffiliates.length}
              </p>
              <p className="text-[12.5px] text-[#4B5563] mt-0.5">
                {totalSalesFromAffiliates} partner sale{totalSalesFromAffiliates === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* 2-Column Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#0B1628] text-white p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-[#5EEAD4]">
                  <Link2 className="h-5 w-5" />
                </span>
                <h2 className="text-[18px] font-bold tracking-tight">Promote &amp; earn commission</h2>
                <p className="text-[13.5px] text-white/80 leading-relaxed">
                  Pick any creator&apos;s product from the marketplace, grab your unique tracking link, and earn 10%–70% on every sale you refer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('marketplace')}
                className="self-start inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-[#0B1628] hover:bg-[#F3F4F6] text-[13px] font-semibold cursor-pointer transition"
              >
                Browse marketplace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#111827] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
                  <Handshake className="h-5 w-5" />
                </span>
                <h2 className="text-[18px] font-bold tracking-tight">Let others sell for you</h2>
                <p className="text-[13.5px] text-[#1F2937] leading-relaxed">
                  Turn on affiliates for your products or invite trusted buyers and creators directly. You only pay commission after a completed sale.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
                >
                  Configure products
                </button>
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#6EE7B7] hover:bg-[#D1FAE5] text-[#065F46] text-[13px] font-semibold cursor-pointer transition"
                >
                  Invite partner
                </button>
              </div>
            </div>
          </div>

          {/* Marketplace Picks */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[17px] font-bold text-[#111827]">
                You can pick a product to start promoting
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('marketplace')}
                className="text-[13px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
              >
                See all
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-[14px] text-[#4B5563]">
                Loading marketplace...
              </div>
            ) : marketplace.length === 0 ? (
              <div className="rounded-2xl bg-[#F9FAFB] border border-[#D1D5DB] py-12 px-6 text-center space-y-3">
                <span className="mx-auto h-11 w-11 rounded-2xl bg-white border border-[#E5E7EB] text-[#0B1628] flex items-center justify-center shadow-2xs">
                  <Store className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <p className="text-[15px] font-bold text-[#111827]">Marketplace is warming up</p>
                  <p className="text-[13.5px] text-[#4B5563] max-w-md mx-auto">
                    As creators enable affiliates on their products, they appear here ready to promote with 1-click links.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Link
                    href="/products/new"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Publish a product
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F3F4F6] text-[#111827] text-[13px] font-semibold cursor-pointer"
                  >
                    List my existing products
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {marketplace.slice(0, 6).map(renderProductCard)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: MY LINKS ==================== */}
      {activeTab === 'links' && (
        <div className="space-y-5">
          {myLinks.length === 0 ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#16191D]">
                  You can pick a product to start promoting
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('marketplace')}
                  className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                >
                  See all
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {marketplace.slice(0, 3).map(renderProductCard)}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
              {myLinks.map((l) => (
                <div
                  key={l.id}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[#16191D]">{l.topProductTitle}</p>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F5EE] text-[#147A52]">
                        {l.commissionPercent}% commission
                      </span>
                    </div>
                    <p className="text-xs text-[#64686F]">
                      {l.creatorStudio} · Code <span className="font-mono font-bold">{l.code}</span>
                    </p>
                    <p className="text-xs font-mono text-[#001F3F] break-all">{l.productLink}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right text-xs">
                      <p className="font-mono font-bold text-[#16191D]">
                        {formatMoney(l.earningsNgn, currency)}
                      </p>
                      <p className="text-[11px] text-[#64686F]">{l.salesCount} sales</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(l.productLink);
                        notify('Affiliate link copied!');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: MARKETPLACE ==================== */}
      {activeTab === 'marketplace' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#16191D] flex items-center gap-2">
              Products to promote
              <span className="px-2 py-0.5 rounded-full bg-[#F2F0EA] text-xs font-mono text-[#4B4F56]">
                {filteredMarketplace.length}
              </span>
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search products or creators..."
                className="w-full h-9 pl-9 pr-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
              />
            </div>
          </div>

          {filteredMarketplace.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] py-14 text-center text-xs text-[#64686F]">
              No matching affiliate products found.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMarketplace.map(renderProductCard)}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: SALES ==================== */}
      {activeTab === 'sales' && (
        <div>
          {mySalesLinks.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <h2 className="text-base font-bold text-[#16191D]">No sales yet</h2>
              <p className="text-xs text-[#64686F]">
                When someone buys with your link, it shows up here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('marketplace')}
                className="mt-2 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
              >
                See products
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0EDE5] text-[11px] text-[#64686F] uppercase">
                    <th className="px-5 py-3 font-semibold">Creator / Product</th>
                    <th className="px-5 py-3 font-semibold">Code</th>
                    <th className="px-5 py-3 font-semibold">Sales</th>
                    <th className="px-5 py-3 font-semibold text-right">Commission Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE5]">
                  {mySalesLinks.map((l) => (
                    <tr key={l.id}>
                      <td className="px-5 py-3.5 font-semibold text-[#16191D]">
                        {l.topProductTitle}{' '}
                        <span className="font-normal text-[#64686F]">({l.creatorStudio})</span>
                      </td>
                      <td className="px-5 py-3.5 font-mono">{l.code}</td>
                      <td className="px-5 py-3.5 font-mono">{l.salesCount}</td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-[#147A52]">
                        {formatMoney(l.earningsNgn, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: MY PRODUCTS ==================== */}
      {activeTab === 'products' && (
        <div>
          {myProducts.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <h2 className="text-base font-bold text-[#16191D]">Let other people sell for you</h2>
              <p className="text-xs text-[#64686F] max-w-sm mx-auto">
                Add your first product, then choose what you&apos;ll pay per sale. You only pay when
                someone buys.
              </p>
              <Link
                href="/products/new"
                className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold"
              >
                New product
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
              {myProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-[#16191D]">{p.title}</p>
                    <p className="text-xs text-[#64686F]">
                      Price: <span className="font-mono font-semibold">{formatMoney(p.priceNgn, currency)}</span>{' '}
                      · Affiliates earn{' '}
                      <span className="font-mono font-bold text-[#147A52]">
                        {formatMoney(p.earnPerSaleNgn, currency)}
                      </span>{' '}
                      per sale
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[#64686F]">Commission:</span>
                      <select
                        value={p.affiliateCommissionPercent}
                        onChange={(e) =>
                          handleUpdateProductAffiliate(p.id, {
                            affiliateCommissionPercent: Number(e.target.value),
                          })
                        }
                        className="h-8 px-2.5 rounded-lg bg-[#FAF9F6] border border-[#E7E4DA] font-mono font-bold text-xs"
                      >
                        {[10, 15, 20, 25, 30, 40, 50, 60, 70].map((pct) => (
                          <option key={pct} value={pct}>
                            {pct}%
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#16191D] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.affiliateEnabled}
                        onChange={(e) =>
                          handleUpdateProductAffiliate(p.id, {
                            affiliateEnabled: e.target.checked,
                          })
                        }
                        className="accent-[#001F3F] h-4 w-4"
                      />
                      Listed
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 6: MY AFFILIATES ==================== */}
      {activeTab === 'affiliates' && (
        <div className="space-y-6">
          {/* 3-Column Stats Bar */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#F0EDE5]">
            <div className="px-5 py-4">
              <p className="text-xs text-[#64686F]">Sales from affiliates</p>
              <p className="text-base font-bold font-mono text-[#16191D] mt-1">
                {formatMoney(totalEarnedByAffiliates, currency)}{' '}
                <span className="text-xs font-normal text-[#64686F]">
                  {totalSalesFromAffiliates} sales
                </span>
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs text-[#64686F]">They&apos;ve earned</p>
              <p className="text-base font-bold font-mono text-[#16191D] mt-1">
                {formatMoney(totalEarnedByAffiliates, currency)}
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs text-[#64686F]">Making sales</p>
              <p className="text-base font-bold font-mono text-[#16191D] mt-1">
                {makingSalesCount} of {myAffiliates.length}
              </p>
            </div>
          </div>

          {myAffiliates.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <h2 className="text-base font-bold text-[#16191D]">No affiliates yet</h2>
              <p className="text-xs text-[#64686F]">
                People who already bought from you are a good place to start.
              </p>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="mt-2 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
              >
                Invite people
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setInviteOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Invite people
                </button>
              </div>
              <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
                {myAffiliates.map((a) => {
                  const link = `https://zivanahub.com/${storeHandle}?ref=${a.code}`;
                  return (
                    <div
                      key={a.id}
                      className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#16191D]">{a.name}</p>
                        <p className="text-xs text-[#64686F]">
                          {a.email} · {a.commissionPercent}% commission · Code{' '}
                          <span className="font-mono font-bold text-[#001F3F]">{a.code}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          <p className="font-mono font-bold text-[#16191D]">
                            {formatMoney(a.earningsNgn, currency)}
                          </p>
                          <p className="text-[11px] text-[#64686F]">{a.salesCount} sales</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(link);
                            notify('Affiliate link copied!');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E4DA] text-xs font-semibold hover:bg-[#FAF9F6] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Link
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAffiliate(a.id)}
                          className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODAL: INVITE AFFILIATE ==================== */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleInviteAffiliate}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#16191D]">Invite affiliate partner</h3>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="p-1 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1">Full name</label>
                <input
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  placeholder="e.g. Chinedu Okafor"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1">Email</label>
                <input
                  type="email"
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  placeholder="partner@example.com"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">
                    Custom code (optional)
                  </label>
                  <input
                    value={invCode}
                    onChange={(e) => setInvCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CHINEDU"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1">
                    Commission %
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={70}
                    value={invComm}
                    onChange={(e) => setInvComm(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={inviting}
                className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {inviting ? 'Inviting...' : 'Create affiliate'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
