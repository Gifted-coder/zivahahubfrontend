'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  GraduationCap,
  Layers,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { CREATOR_GUIDES } from '@/data/guides';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

const CATEGORY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
    color: string;
    border: string;
  }
> = {
  'GETTING STARTED': {
    icon: Compass,
    tint: '#E6F8F5',
    color: '#0D9488',
    border: '#B8EAE2',
  },
  'EBOOKS & GUIDES': {
    icon: BookOpen,
    tint: '#E0E7FF',
    color: '#3730A3',
    border: '#C7D2FE',
  },
  'PRICING & GROWTH': {
    icon: TrendingUp,
    tint: '#FEF3C7',
    color: '#B45309',
    border: '#FDE68A',
  },
  COMMUNITIES: {
    icon: Users,
    tint: '#FCE7F3',
    color: '#9D174D',
    border: '#FBCFE8',
  },
  'COURSES & EVENTS': {
    icon: GraduationCap,
    tint: '#ECFCCB',
    color: '#3F6212',
    border: '#D9F99D',
  },
};

export default function CreatorGuidesHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CREATOR_GUIDES.map((g) => g.category)))],
    [],
  );

  const featured = CREATOR_GUIDES[0];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CREATOR_GUIDES.filter((g) => {
      const catMatch = selectedCategory === 'All' || g.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Split Editorial Hero + Featured Playbook Spotlight ──────────── */}
      <section className="ed-hero">
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Creator Guides</span>
              <span>Playbooks for African &amp; global creators &rarr;</span>
            </div>

            <h1>
              Practical playbooks for{' '}
              <span className="ed-hero-accent">digital creators.</span>
            </h1>

            <p className="ed-hero-sub">
              Step-by-step guides on packaging digital products, pricing for profit, automating
              paid Telegram communities, and collecting multi-currency payouts cleanly from Africa.
            </p>

            {/* Search bar */}
            <div className="mt-7 max-w-lg relative">
              <Search className="h-4 w-4 text-[#718096] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides (e.g. ebooks, Telegram, pricing, courses)..."
                className="w-full pl-11 pr-10 py-3.5 rounded-full bg-white border border-[#DED6C3] text-sm text-[#0B1628] placeholder:text-[#8A94A6] shadow-xs focus:outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15 transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#718096] hover:text-[#0B1628] hover:bg-[#F3EFE6] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Featured Playbook Dark Card */}
          <div className="lg:col-span-5">
            <Link
              href={`/blog/${featured.slug}`}
              className="group block relative rounded-[28px] bg-[#0B1628] text-white p-7 sm:p-8 border border-white/10 shadow-[0_24px_60px_-20px_rgba(11,22,40,0.45)] overflow-hidden hover:-translate-y-1 transition duration-300"
            >
              <div
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-30 blur-3xl"
                style={{ background: 'radial-gradient(circle, #14B8A6 0%, transparent 70%)' }}
              />
              <div className="relative space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14B8A6]/15 border border-[#14B8A6]/35 text-[#5EEAD4] text-[11px] font-bold tracking-wider uppercase">
                    <Sparkles className="h-3 w-3" /> Featured Playbook
                  </span>
                  <span className="text-xs text-slate-300 inline-flex items-center gap-1 font-medium">
                    <Clock className="h-3.5 w-3.5 text-[#5EEAD4]" /> {featured.readTime}
                  </span>
                </div>

                <h2 className="ed-serif text-2xl sm:text-[1.7rem] font-extrabold leading-[1.18] tracking-tight text-white group-hover:text-[#99F6E4] transition">
                  {featured.title}
                </h2>

                <p className="text-sm text-slate-300 leading-relaxed">{featured.summary}</p>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-slate-400">
                    {featured.sections.length} chapters &middot; {featured.faqs.length} FAQs
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14B8A6] text-[#051336] text-xs font-extrabold group-hover:bg-[#2DD4BF] transition">
                    Read playbook{' '}
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Warm Sand Band: Filterable Playbook Library ─────────────────── */}
      <section className="ed-sec sand">
        <div className="ed-wrap space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="ed-kicker">01 &middot; PLAYBOOK LIBRARY</span>
              <h2 className="ed-h2">
                Step-by-step guides to <em>ship &amp; scale.</em>
              </h2>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const count =
                  cat === 'All'
                    ? CREATOR_GUIDES.length
                    : CREATOR_GUIDES.filter((g) => g.category === cat).length;
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#0B1628] text-white shadow-xs'
                        : 'bg-white border border-[#E6DEC8] text-[#475569] hover:border-[#0B1628]/40 hover:text-[#0B1628]'
                    }`}
                  >
                    <span>{cat === 'All' ? 'All Guides' : cat}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/15 text-white' : 'bg-[#F3EFE6] text-[#64748B]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#F3EFE6] text-[#0B1628] mx-auto flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="ed-serif text-xl font-extrabold text-[#0B1628]">
                  No guides match &ldquo;{query}&rdquo;
                </h3>
                <p className="text-sm text-[#525D73]">
                  Try another keyword or clear your category filter to browse every playbook.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 rounded-full bg-[#0B1628] text-white text-xs font-bold cursor-pointer hover:bg-[#162642] transition"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visible.map((guide, index) => {
                const meta = CATEGORY_META[guide.category] || {
                  icon: BookOpen,
                  tint: '#E6F8F5',
                  color: '#0D9488',
                  border: '#B8EAE2',
                };
                const Icon = meta.icon;
                const num = String(index + 1).padStart(2, '0');

                return (
                  <Link
                    key={guide.slug}
                    href={`/blog/${guide.slug}`}
                    className="group rounded-3xl bg-white border border-[#E6DEC8] overflow-hidden flex flex-col justify-between shadow-[0_8px_28px_-18px_rgba(11,22,40,0.22)] hover:shadow-[0_18px_40px_-20px_rgba(11,22,40,0.32)] hover:border-[#0B1628]/35 hover:-translate-y-0.5 transition duration-200"
                  >
                    <div>
                      {/* Tactile colored editorial header strip */}
                      <div
                        className="px-6 py-4 flex items-center justify-between border-b"
                        style={{ backgroundColor: meta.tint, borderColor: meta.border }}
                      >
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider uppercase"
                          style={{ color: meta.color }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {guide.category}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#0B1628]/55">
                          #{num}
                        </span>
                      </div>

                      <div className="p-7 space-y-3.5">
                        <div className="flex items-center gap-3 text-[11px] font-semibold text-[#718096]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#0D9488]" /> {guide.readTime}
                          </span>
                          <span>&middot;</span>
                          <span className="inline-flex items-center gap-1">
                            <Layers className="h-3 w-3 text-[#0D9488]" /> {guide.sections.length}{' '}
                            chapters
                          </span>
                        </div>

                        <h3 className="ed-serif text-[1.3rem] font-extrabold text-[#0B1628] leading-[1.24] group-hover:text-[#0D9488] transition">
                          {guide.title}
                        </h3>

                        <p className="text-sm text-[#525D73] leading-relaxed">{guide.summary}</p>
                      </div>
                    </div>

                    <div className="px-7 pb-6 pt-3 flex items-center justify-between border-t border-[#F3EFE6]">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1628] group-hover:text-[#0D9488] transition">
                        Read guide
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                      </span>
                      <span className="text-[11px] font-medium text-[#8A94A6]">
                        Updated {guide.updatedAt}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Dark Navy Closing CTA ───────────────────────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-cta-box">
            <span className="ed-kicker text-[#5EEAD4]">READY TO LAUNCH?</span>
            <h2 className="ed-serif text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
              Turn your knowledge into <em className="text-[#5EEAD4]">global income.</em>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Open your free ZivanaHub storefront, upload your first ebook, course, or community
              pass, and start getting paid automatically.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup" className="ed-btn-amber">
                Start Selling Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className="ed-btn-ghost-dark">
                See Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
