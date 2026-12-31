'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, Printer, Sparkles, Trophy, X } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface MilestoneTier {
  id: string;
  title: string;
  subtitle: string;
  targetNgn: number;
  plaqueEligible: boolean;
  badge: string;
  unlocked: boolean;
  progressPct: number;
}

interface MilestonesData {
  studioName: string;
  creatorName: string;
  grossNgn: number;
  salesCount: number;
  tiers: MilestoneTier[];
}

export default function MilestonesPage() {
  const { notify } = useApp();
  const [data, setData] = useState<MilestonesData | null>(null);
  const [awardModal, setAwardModal] = useState<MilestoneTier | null>(null);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<MilestonesData>('/workspace/milestones');
      setData(res);
    } catch {
      setData(null);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unlockedCount = data?.tiers.filter((t) => t.unlocked).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">
            Milestones &amp; Plaques
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Unlock revenue badges, shareable award cards, and physical ZivanaHub plaques as your
            studio grows
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold inline-flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5 text-[#D97736]" />
          {unlockedCount} / {data?.tiers.length || 6} Milestones Unlocked
        </span>
      </div>

      {/* Lifetime Revenue Banner */}
      <div className="zivana-card p-6 bg-gradient-to-br from-[#F1F5FA] via-white to-[#FDF7F0] flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#64686F]">
            Lifetime Verified Studio Revenue
          </p>
          <p className="text-3xl sm:text-4xl font-extrabold font-mono text-[#001F3F] mt-1">
            {formatMoney(data?.grossNgn || 0, 'NGN')}
          </p>
          <p className="text-xs text-[#64686F] mt-1">
            Across <strong>{data?.salesCount || 0}</strong> verified sales on {data?.studioName}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#001F3F] bg-white border border-[#DCE5F0] px-4 py-3 rounded-2xl">
          <Sparkles className="h-4 w-4 text-[#D97736]" />
          Physical plaques unlock starting at ₦1,000,000 revenue
        </div>
      </div>

      {/* Milestone Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {(data?.tiers || []).map((tier) => {
          const isClaimed = claimedIds.includes(tier.id);
          return (
            <div
              key={tier.id}
              className={`zivana-card p-6 flex flex-col justify-between gap-4 border ${
                tier.unlocked ? 'border-[#001F3F]/30' : 'opacity-85'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center ${
                      tier.unlocked
                        ? 'bg-[#001F3F] text-[#F4A261]'
                        : 'bg-[#F2F0EA] text-[#8C9098]'
                    }`}
                  >
                    {tier.unlocked ? <Award className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                      tier.unlocked
                        ? 'bg-[#E6F8F5] text-[#0F766E]'
                        : 'bg-[#F2F0EA] text-[#64686F]'
                    }`}
                  >
                    {tier.unlocked ? 'Unlocked' : tier.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-[16px] font-bold text-[#16191D]">{tier.title}</h2>
                  <p className="text-xs text-[#64686F] mt-1">{tier.subtitle}</p>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-[#64686F]">Progress</span>
                    <span className="font-bold text-[#001F3F]">{tier.progressPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#001F3F] transition-all"
                      style={{ width: `${tier.progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-between gap-2">
                {tier.unlocked ? (
                  <>
                    <button
                      onClick={() => setAwardModal(tier)}
                      className="px-3.5 py-1.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
                    >
                      View Award Card
                    </button>
                    {tier.plaqueEligible && (
                      <button
                        onClick={() => {
                          setClaimedIds((prev) => [...prev, tier.id]);
                          notify(`Physical ${tier.badge} claim submitted! We'll email shipping details.`);
                        }}
                        disabled={isClaimed}
                        className="px-3.5 py-1.5 rounded-full bg-[#FDF1E8] text-[#D97736] text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        {isClaimed ? 'Plaque Claimed ✓' : 'Claim Plaque'}
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-[11px] text-[#8C9098]">
                    Target: <strong className="font-mono">{formatMoney(tier.targetNgn, 'NGN')}</strong>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Shareable / Printable Milestone Award Modal */}
      {awardModal && data && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAwardModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#001F3F] text-white p-8 border-4 border-[#F4A261] text-center space-y-5 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setAwardModal(null)}
              className="print:hidden absolute top-4 right-4 h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4A261]/20 text-[#F4A261] text-xs font-bold">
              <CheckCircle2 className="h-3.5 w-3.5" /> ZivanaHub Creator Milestone
            </span>
            <Trophy className="h-14 w-14 text-[#F4A261] mx-auto" />
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-300">Awarded To</p>
              <h3 className="text-2xl font-extrabold mt-1">{data.studioName}</h3>
              <p className="text-sm text-[#7AE5D8] font-bold mt-2">{awardModal.title}</p>
              <p className="text-xs text-slate-300 mt-1">{awardModal.subtitle}</p>
            </div>
            <div className="pt-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#001F3F] text-xs font-extrabold cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save Award Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
