'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  ExternalLink,
  Heart,
  Mail,
  PlayCircle,
  Search,
  Ticket,
  Users,
} from 'lucide-react';
import { apiFetch, formatMoney, resolveAssetUrl } from '@/lib/api';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

interface LibraryItem {
  id: string;
  reference: string;
  title: string;
  format: string;
  kind: 'course' | 'pass' | 'community' | 'download' | 'tip';
  studioName: string;
  creatorName: string;
  storeHandle: string;
  coverUrl: string | null;
  grossNgn: number;
  purchasedAt: string;
  accessUrl: string;
}

interface LibraryInstallmentPlan {
  id: string;
  productTitle: string;
  studioName: string;
  totalAmountNgn: number;
  totalInstallments: number;
  paidInstallments: number;
  amountPerInstallmentNgn: number;
  status: string;
  nextDueAt: string | null;
  payUrl: string;
}

const LIBRARY_HIGHLIGHTS = [
  {
    icon: Download,
    tint: '#E6F8F5',
    color: '#0D9488',
    title: 'Instant Downloads',
    desc: 'Re-download your ebooks, UI kits, audio packs, and templates anytime with fresh encrypted links.',
  },
  {
    icon: PlayCircle,
    tint: '#FEF3C7',
    color: '#B45309',
    title: 'Hosted Courses',
    desc: 'Resume your video lessons right where you left off and download your verified certificates.',
  },
  {
    icon: Ticket,
    tint: '#FFE4E6',
    color: '#BE123C',
    title: 'QR Event Passes',
    desc: 'Pull up your scannable QR pass at the venue door in one tap — no hunting through old emails.',
  },
  {
    icon: Users,
    tint: '#E0E7FF',
    color: '#3730A3',
    title: 'Community Invites',
    desc: 'Re-open your private Telegram or WhatsApp group access links and manage active memberships.',
  },
];

export default function BuyerLibraryPage() {
  const [email, setEmail] = useState('');
  const [searchedEmail, setSearchedEmail] = useState<string | null>(null);
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [installmentPlans, setInstallmentPlans] = useState<LibraryInstallmentPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'download' | 'course' | 'pass' | 'community'>('all');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const preset = new URLSearchParams(window.location.search).get('email');
    if (preset && preset.includes('@')) {
      setEmail(preset);
      lookup(preset);
    }
  }, []);

  const lookup = async (targetEmail: string) => {
    const clean = targetEmail.trim().toLowerCase();
    if (!clean.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        email: string;
        total: number;
        items: LibraryItem[];
        installmentPlans?: LibraryInstallmentPlan[];
      }>(
        `/storefront/library/lookup?email=${encodeURIComponent(clean)}`
      );
      setItems(res.items || []);
      setInstallmentPlans(res.installmentPlans || []);
      setSearchedEmail(res.email);
    } catch (err: any) {
      setError(err?.message || 'Could not look up purchases.');
      setItems([]);
      setInstallmentPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? items : items.filter((i) => i.kind === filter);

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Editorial Craft Hero + Email Lookup ─────────────────────────── */}
      <section className="ed-hero">
        <div className="ed-wrap ed-hero-grid">
          <div>
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Buyer Library</span>
              <span>No password required &middot; All creators in one place</span>
            </div>

            <h1>
              Access all your purchases{' '}
              <span className="ed-hero-accent">in one place.</span>
            </h1>

            <p className="ed-hero-sub">
              Enter the email address you used at checkout to open your ebooks, hosted courses, QR
              event passes, and paid community invites across every <b>ZivanaHub</b> creator.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookup(email);
              }}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
            >
              <div className="relative flex-1">
                <Mail className="h-4 w-4 text-[#6E768A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your purchase email e.g. adaeze.nwosu@studio.ng"
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-white border border-[#E2D9C6] text-sm text-[#141D38] shadow-2xs focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="ed-btn-ink lg justify-center whitespace-nowrap cursor-pointer border-0 disabled:opacity-60"
              >
                <Search className="h-4 w-4" />
                {loading ? 'Searching...' : 'Find Purchases'}
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
              <span>
                Want to test with demo orders?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setEmail('adaeze.nwosu@studio.ng');
                    lookup('adaeze.nwosu@studio.ng');
                  }}
                  className="font-extrabold text-[#0D9488] underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0"
                >
                  Try adaeze.nwosu@studio.ng
                </button>
              </span>
            </div>

            {error && (
              <p className="mt-4 text-xs font-bold text-[#B91C1C] bg-[#FEE2E2] border border-[#FECACA] px-4 py-2.5 rounded-xl inline-block">
                {error}
              </p>
            )}
          </div>

          {/* Right Taped Polaroid Buyer Vault Preview */}
          <div className="ed-polaroid-wrap">
            <div className="ed-polaroid">
              <div className="ed-tape" />
              <div className="ed-seal overflow-hidden p-0">
                <img
                  src="/images/zivanahub-icon.png"
                  alt="ZivanaHub Seal"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="rounded-xl bg-[#001F3F] text-white p-5 border border-[#0B335C] space-y-3">
                <div className="flex items-center justify-between text-[11px] text-white/70">
                  <span className="font-mono text-[#5EEAD4]">zivanahub.com/library</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#14B8A6]/25 text-[#5EEAD4] font-bold">
                    Lifetime Vault
                  </span>
                </div>

                {[
                  { label: 'Fintech Mobile UI Kit', meta: 'Encrypted ZIP · Ready', badge: 'Download' },
                  { label: 'Next.js & SaaS Bootcamp', meta: '14 HD Lessons · 65% done', badge: 'Watch' },
                  { label: 'Lagos Design Summit', meta: 'VIP QR Pass · Verified', badge: 'QR Pass' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-white/10 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white truncate">{row.label}</p>
                      <p className="text-[10.5px] text-white/65 truncate">{row.meta}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#F5B82E] text-[#141D38] text-[10px] font-extrabold shrink-0">
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>

              <div className="ed-polaroid-cap">
                <span className="ed-hand">instant access &middot; always saved</span>
                <span className="ed-polaroid-pill">VERIFIED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Lookup Results ─────────────────────────────────────────── */}
      {searchedEmail && (
        <section className="ed-sec" style={{ paddingTop: 20 }}>
          <div className="ed-wrap space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E1D2] pb-5">
              <div>
                <span className="ed-kicker">VERIFIED PURCHASES</span>
                <h2 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#141D38]">
                  Library for <span className="italic text-[#0D9488]">{searchedEmail}</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {items.length} verified purchase{items.length === 1 ? '' : 's'} found
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['all', 'All'],
                    ['download', 'Downloads'],
                    ['course', 'Courses'],
                    ['pass', 'Passes'],
                    ['community', 'Communities'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition border ${
                      filter === key
                        ? 'bg-[#001F3F] text-white border-[#001F3F]'
                        : 'bg-white border-[#E6DEC8] text-[#525D73] hover:border-[#0D9488]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {installmentPlans.length > 0 && (
              <div className="mb-8 rounded-3xl bg-white border border-[#CBEAD9] p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                      Your Split Payment Plans
                    </p>
                    <p className="text-xs text-[#525D73]">
                      Never lose your instalment link — pay your next instalment right here anytime.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {installmentPlans.map((plan) => {
                    const pct = Math.min(
                      100,
                      Math.round(
                        (plan.paidInstallments / Math.max(1, plan.totalInstallments)) * 100,
                      ),
                    );
                    const done =
                      plan.status === 'completed' ||
                      plan.paidInstallments >= plan.totalInstallments;
                    return (
                      <div
                        key={plan.id}
                        className="rounded-2xl bg-[#FAF8F3] border border-[#E6DEC8] p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-extrabold text-[#141D38]">
                              {plan.productTitle}
                            </p>
                            <p className="text-[11px] text-[#64748B]">by {plan.studioName}</p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                              done
                                ? 'bg-[#E6F8F5] text-[#0F766E]'
                                : 'bg-[#FEF3C7] text-[#B45309]'
                            }`}
                          >
                            {done
                              ? 'Fully Paid'
                              : `${plan.paidInstallments}/${plan.totalInstallments} Paid`}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#E6DEC8] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0D9488]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-bold text-[#001F3F]">
                            {formatMoney(plan.amountPerInstallmentNgn, 'NGN')} / instalment
                          </span>
                          {!done && (
                            <Link
                              href={`/pay-installment/${plan.id}`}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#001F3F] hover:bg-[#0B335C] text-white text-[11px] font-bold transition"
                            >
                              Pay Instalment {plan.paidInstallments + 1}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center space-y-3">
                <BookOpen className="h-8 w-8 text-[#94A3B8] mx-auto" />
                <p className="ed-serif text-xl font-extrabold text-[#141D38]">
                  No items in this category
                </p>
                <p className="text-xs text-[#64748B]">
                  Explore the{' '}
                  <Link href="/marketplace" className="text-[#0D9488] font-extrabold underline">
                    ZivanaHub Marketplace
                  </Link>{' '}
                  to discover ebooks, courses, and templates.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filtered.map((item) => {
                  const cover = resolveAssetUrl(item.coverUrl);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white border border-[#E6DEC8] p-5 flex flex-col justify-between gap-4 shadow-2xs hover:shadow-md hover:border-[#0D9488]/45 transition"
                    >
                      <div className="flex items-start gap-4">
                        {cover ? (
                          <img
                            src={cover}
                            alt={item.title}
                            className="h-16 w-16 rounded-xl object-cover border border-[#E6DEC8] shrink-0"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-xl bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center shrink-0">
                            {item.kind === 'course' ? (
                              <PlayCircle className="h-7 w-7" />
                            ) : item.kind === 'pass' ? (
                              <Ticket className="h-7 w-7" />
                            ) : item.kind === 'community' ? (
                              <Users className="h-7 w-7" />
                            ) : item.kind === 'tip' ? (
                              <Heart className="h-7 w-7 text-[#D97736]" />
                            ) : (
                              <Download className="h-7 w-7" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F3] border border-[#E6DEC8] text-[10.5px] font-bold text-[#475569]">
                            {item.format}
                          </span>
                          <h3 className="text-[15.5px] font-extrabold text-[#141D38] mt-1.5 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            by{' '}
                            <Link
                              href={`/${item.storeHandle}`}
                              className="font-bold text-[#0D9488] hover:underline"
                            >
                              {item.studioName}
                            </Link>{' '}
                            &middot; {item.purchasedAt}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-[#64748B]">
                          {item.reference} &middot; {formatMoney(item.grossNgn, 'NGN')}
                        </span>
                        {item.kind !== 'tip' && (
                          <a
                            href={item.accessUrl}
                            target={item.kind === 'download' ? '_blank' : '_self'}
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#001F3F] hover:bg-[#0B335C] text-white text-xs font-extrabold transition"
                          >
                            {item.kind === 'course' ? (
                              <>
                                <PlayCircle className="h-3.5 w-3.5" /> Open Course
                              </>
                            ) : item.kind === 'pass' ? (
                              <>
                                <Ticket className="h-3.5 w-3.5" /> View QR Pass
                              </>
                            ) : item.kind === 'community' ? (
                              <>
                                <ExternalLink className="h-3.5 w-3.5" /> Join Group
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5" /> Download
                              </>
                            )}
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Warm Sand Band: Everything Saved In Your Vault ──────────────── */}
      <section className="ed-sec sand">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">ALWAYS ACCESSIBLE</span>
              <h2 className="ed-h2">
                Everything you buy, <em>safely stored for life.</em>
              </h2>
            </div>
            <Link href="/marketplace" className="ed-btn-paper text-xs">
              Explore Marketplace <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LIBRARY_HIGHLIGHTS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white border border-[#E6DEC8] p-6 space-y-3 shadow-2xs"
                >
                  <span
                    className="h-11 w-11 rounded-xl flex items-center justify-center"
                    style={{ background: card.tint, color: card.color }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-[15.5px] font-extrabold text-[#141D38]">{card.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#525D73] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-[#525D73]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#0D9488]" /> Zero extra passwords to remember
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#0D9488]" /> Works across every ZivanaHub creator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[#0D9488]" /> Fresh encrypted download links anytime
            </span>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
