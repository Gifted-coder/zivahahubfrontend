'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Award, Check, Lock, Printer, Trophy, X } from 'lucide-react';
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

  const tiers = data?.tiers || [];
  const unlockedCount = tiers.filter((t) => t.unlocked).length;
  const nextLocked = tiers.find((t) => !t.unlocked) || null;
  const remainingToNext = nextLocked
    ? Math.max(0, nextLocked.targetNgn - (data?.grossNgn || 0))
    : 0;

  return (
    <div className="w-full space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Milestones &amp; <span className="ed-dash-accent">Plaques.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-1">
            Track lifetime studio revenue, download award cards, and claim physical plaques.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-[#E5E2D9] text-xs font-semibold text-[#16191D] self-start sm:self-auto">
          <Trophy className="h-3.5 w-3.5 text-[#0D9488]" />
          {unlockedCount} of {tiers.length || 6} unlocked
        </span>
      </div>

      {/* Flat 3-Column Summary Strip */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#EFECE4]">
        <div className="p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Lifetime Verified Revenue
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#16191D] mt-1.5">
            {formatMoney(data?.grossNgn || 0, 'NGN')}
          </p>
          <p className="text-xs text-[#64686F] mt-1">
            Across <strong className="text-[#16191D]">{data?.salesCount || 0}</strong> verified
            orders on {data?.studioName || 'your studio'}
          </p>
        </div>

        <div className="p-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
            Next Milestone
          </p>
          {nextLocked ? (
            <>
              <div className="flex items-center justify-between gap-2 mt-1.5">
                <p className="text-base font-bold text-[#16191D]">{nextLocked.title}</p>
                <span className="text-xs font-mono font-semibold text-[#0D9488]">
                  {nextLocked.progressPct}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#EFECE4] overflow-hidden mt-3">
                <div
                  className="h-full rounded-full bg-[#0B1628] transition-all"
                  style={{ width: `${Math.max(3, nextLocked.progressPct)}%` }}
                />
              </div>
              <p className="text-xs text-[#64686F] mt-2">
                <span className="font-mono font-semibold text-[#16191D]">
                  {formatMoney(remainingToNext, 'NGN')}
                </span>{' '}
                remaining ({nextLocked.badge})
              </p>
            </>
          ) : (
            <p className="text-sm font-semibold text-[#0D9488] mt-2">All milestones unlocked</p>
          )}
        </div>

        <div className="p-6 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C9098]">
              Physical Plaques
            </p>
            <p className="text-base font-bold text-[#16191D] mt-1.5">
              Ships from ₦1,000,000+
            </p>
            <p className="text-xs text-[#64686F] mt-1 leading-relaxed">
              Silver, Gold, Obsidian, and Diamond studio plaques are engraved and shipped once
              unlocked.
            </p>
          </div>
        </div>
      </div>

      {/* Milestone Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {tiers.map((tier) => {
          const isClaimed = claimedIds.includes(tier.id);
          const remaining = Math.max(0, tier.targetNgn - (data?.grossNgn || 0));

          return (
            <div
              key={tier.id}
              className={`rounded-2xl bg-white p-6 flex flex-col justify-between gap-5 border transition ${
                tier.unlocked ? 'border-[#0B1628]/25' : 'border-[#E7E4DA]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                      tier.unlocked
                        ? 'bg-[#0B1628] text-white'
                        : 'bg-[#F5F3EE] text-[#8C9098] border border-[#E7E4DA]'
                    }`}
                  >
                    {tier.unlocked ? <Award className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </span>

                  {tier.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488]">
                      <Check className="h-3.5 w-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F5F3EE] text-[#64686F] text-[11px] font-semibold">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-[15.5px] font-bold text-[#16191D]">{tier.title}</h2>
                  <p className="text-xs text-[#64686F] mt-1 leading-relaxed">{tier.subtitle}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-[#8C9098]">Progress</span>
                    <span className="font-semibold text-[#16191D]">{tier.progressPct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EFECE4] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        tier.unlocked ? 'bg-[#0D9488]' : 'bg-[#0B1628]'
                      }`}
                      style={{ width: `${Math.max(tier.progressPct, tier.unlocked ? 100 : 2)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0EDE5] flex items-center justify-between gap-2">
                {tier.unlocked ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setAwardModal(tier)}
                      className="px-3.5 py-2 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold cursor-pointer transition"
                    >
                      View Award Card
                    </button>
                    {tier.plaqueEligible && (
                      <button
                        type="button"
                        onClick={() => {
                          setClaimedIds((prev) => [...prev, tier.id]);
                          notify(
                            `Physical ${tier.badge} claim submitted! We'll email shipping details.`,
                          );
                        }}
                        disabled={isClaimed}
                        className="px-3.5 py-2 rounded-lg bg-white border border-[#D8D4C8] hover:bg-[#FAF9F6] text-[#16191D] text-xs font-semibold cursor-pointer disabled:opacity-50 transition"
                      >
                        {isClaimed ? 'Plaque Claimed' : 'Claim Plaque'}
                      </button>
                    )}
                  </>
                ) : (
                  <div className="w-full flex items-center justify-between text-[11px]">
                    <span className="text-[#8C9098]">
                      Target{' '}
                      <strong className="font-mono text-[#16191D]">
                        {formatMoney(tier.targetNgn, 'NGN')}
                      </strong>
                    </span>
                    <span className="font-mono text-[#8C9098]">
                      {formatMoney(remaining, 'NGN')} left
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Printable Milestone Award Modal */}
      {awardModal && data && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAwardModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0B1628] text-white p-8 sm:p-10 border border-[#D4AF37]/60 text-center space-y-6 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAwardModal(null)}
              className="print:hidden absolute top-4 right-4 h-8 w-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center gap-3">
              <img
                src="/images/zivanahub-icon.png"
                alt="ZivanaHub"
                className="h-11 w-11 rounded-xl object-cover"
              />
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
                ZivanaHub Creator Milestone
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs text-slate-400">Awarded to</p>
              <h3 className="ed-serif text-2xl sm:text-3xl font-extrabold text-white">
                {data.studioName}
              </h3>
              <p className="text-sm text-[#5EEAD4] font-semibold pt-2">{awardModal.title}</p>
              <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                {awardModal.subtitle}
              </p>
            </div>

            <div className="pt-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#0B1628] hover:bg-slate-100 text-xs font-bold cursor-pointer transition"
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
