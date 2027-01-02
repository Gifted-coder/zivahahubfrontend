'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Megaphone,
  Play,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

interface PlaybookItem {
  id: string;
  title: string;
  subtitle: string;
  readTime: string;
  badge: string;
  ctaLabel: string;
  ctaHref: string;
  previewSteps: string[];
  theme: 'navy' | 'mint' | 'sand';
  steps: Array<{ heading: string; detail: string }>;
}

interface GuideItem {
  id: string;
  title: string;
  kind: 'Walkthrough' | 'Guide';
  category: string;
  duration: string;
  summary: string;
  href: string;
  ctaLabel: string;
  accentBg: string;
  accentText: string;
  bullets: string[];
}

const STORAGE_KEY = 'zivanahub_learn_completed_v1';

const PLAYBOOKS: PlaybookItem[] = [
  {
    id: 'first-product',
    title: 'Pick your first product',
    subtitle: 'Turn the question people keep asking you into something they can buy this week.',
    readTime: '4 min read',
    badge: 'Playbook 01',
    ctaLabel: 'Create your first product',
    ctaHref: '/products/new',
    theme: 'navy',
    previewSteps: ['Audit recent DMs', 'Package fastest win', 'Publish & price'],
    steps: [
      {
        heading: '1. Audit your DMs and comments',
        detail:
          'Look at the last 10 questions people asked you on WhatsApp, Instagram, or X. Pick the single question with the clearest outcome.',
      },
      {
        heading: '2. Package the fastest win first',
        detail:
          'Do not spend 3 months writing a 200-page book. Ship a focused 15-page playbook, Notion template, or 30-minute mini-course.',
      },
      {
        heading: '3. Price simply and publish today',
        detail:
          'Start between ₦5,000 and ₦25,000 (or $10–$35). Upload your file, use "Start with an outline" for your description, and publish.',
      },
    ],
  },
  {
    id: 'first-100-sales',
    title: 'Get your first 100 sales',
    subtitle: 'Start with people who already know you, before you spend anything on ads.',
    readTime: '5 min read',
    badge: 'Playbook 02',
    ctaLabel: 'Open Forms & Broadcast',
    ctaHref: '/forms',
    theme: 'mint',
    previewSteps: ['Launch waitlist form', '3-email launch drip', 'Activate affiliates'],
    steps: [
      {
        heading: '1. Launch a free waitlist Form 5 days before launch',
        detail:
          'Create a Waitlist form in ZivanaHub Forms and post the link on your WhatsApp Status and bio. Every sign-up joins your Contact List automatically.',
      },
      {
        heading: '2. Send a 3-email launch Broadcast',
        detail:
          'Use ZivanaHub Broadcast with {{first_name}} personalization: Day 1 (story), Day 2 (what is inside + early-bird coupon), Day 3 (final 12 hours).',
      },
      {
        heading: '3. Turn buyers into affiliates',
        detail:
          'List your product in the ZivanaHub Affiliate Marketplace at 30%–40% commission so other creators and happy buyers promote it for you.',
      },
    ],
  },
  {
    id: 'buyers-to-community',
    title: 'Turn buyers into a community',
    subtitle: 'Give people a reason to stay, so you earn every month and not just once.',
    readTime: '4 min read',
    badge: 'Playbook 03',
    ctaLabel: 'Create your community',
    ctaHref: '/community',
    theme: 'sand',
    previewSteps: ['Launch member space', 'Run weekly ritual', 'Bundle courses'],
    steps: [
      {
        heading: '1. Pair your flagship product with a monthly circle',
        detail:
          'Open a native ZivanaHub Community or connect your private Telegram channel for automatic single-use invite links and expiry reminders.',
      },
      {
        heading: '2. Run one weekly ritual',
        detail:
          'A Friday Wins thread or a monthly live Q&A keeps members active, climbing the leaderboard, and renewing every billing cycle.',
      },
      {
        heading: '3. Bundle your Courses inside',
        detail:
          'Add bite-sized video lessons in Courses Studio so new members get instant value the moment they join.',
      },
    ],
  },
];

const START_HERE_VIDEOS: GuideItem[] = [
  {
    id: 'ai-mcp',
    title: 'Link ZivanaHub to Claude, ChatGPT & MCP',
    kind: 'Walkthrough',
    category: 'Automation',
    duration: '3 min',
    summary: 'Add your AI provider key and generate a live API/MCP key in seconds.',
    href: '/connected-tools',
    ctaLabel: 'Open Connected Tools',
    accentBg: 'bg-[#0B1628]',
    accentText: 'text-[#93C5FD]',
    bullets: [
      'Go to Connected Tools → AI inside ZivanaHub to add your OpenAI, Claude, or Groq key.',
      'Open MCP & API to generate a secret zvh_live_ API key.',
      'Copy the ready-made JSON snippet into Claude Desktop or Cursor.',
    ],
  },
  {
    id: 'launch-community',
    title: 'Create and launch your first Community',
    kind: 'Walkthrough',
    category: 'Community',
    duration: '4 min',
    summary: 'Free, one-time, or recurring memberships with feeds and leaderboards.',
    href: '/community',
    ctaLabel: 'Open Community',
    accentBg: 'bg-[#0F4C46]',
    accentText: 'text-[#99F6E4]',
    bullets: [
      'Click Create community and choose Free, Pay once, Subscription, or Freemium.',
      'Upload a cover photo and publish your first pinned welcome post.',
      'Share your zivanahub.com/c/<slug> link — every member syncs into Contacts automatically.',
    ],
  },
  {
    id: 'launch-course',
    title: 'Set up and publish a Course in minutes',
    kind: 'Walkthrough',
    category: 'Courses',
    duration: '5 min',
    summary: 'Modules, video lessons, PDF worksheets, and certificates.',
    href: '/courses',
    ctaLabel: 'Open Courses Studio',
    accentBg: 'bg-[#4A2B18]',
    accentText: 'text-[#FDBA74]',
    bullets: [
      'Enter your course title, short description, and cover image in About.',
      'Add modules and lessons (video + text + downloadable worksheets + Free preview toggles).',
      'Pick your price in NGN, USD, GHS, or KES and click Publish.',
    ],
  },
  {
    id: 'crm-forms',
    title: 'Build lead Forms connected to Broadcasts',
    kind: 'Walkthrough',
    category: 'Marketing',
    duration: '4 min',
    summary: 'Opt-in forms that auto-create contact lists for email campaigns.',
    href: '/forms',
    ctaLabel: 'Open Forms',
    accentBg: 'bg-[#1E2A4A]',
    accentText: 'text-[#C4B5FD]',
    bullets: [
      'Choose a starter template (Free class, Newsletter, Free download, or Waitlist).',
      'Customize fields, button colour, and auto-close date or response limit.',
      'Publish and share your zivanahub.com/f/<slug> link or embed iframe anywhere.',
    ],
  },
];

const ALL_GUIDES: GuideItem[] = [
  {
    id: 'payouts-kyc',
    title: 'How T+1 clearing, Automatic Withdrawals, and Payout OTP work',
    kind: 'Guide',
    category: 'Payouts',
    duration: '2 min read',
    summary: 'Verify KYC once, link your bank, and turn on scheduled auto-withdrawals plus email OTP protection.',
    href: '/settings?tab=payouts',
    ctaLabel: 'Open Payout Settings',
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#0B1628]',
    bullets: [
      'Complete KYC once under Settings → KYC Verification.',
      'Connect your bank account in Settings → Bank & Payouts.',
      'Enable Get paid on a schedule and Ask for a code when I withdraw for extra safety.',
    ],
  },
  {
    id: 'split-payments',
    title: 'Offer 2–10 Split Payments (Instalments) for high-ticket products',
    kind: 'Guide',
    category: 'Sales',
    duration: '2 min read',
    summary: 'Boost conversion on courses and coaching by letting buyers pay in weekly or monthly instalments.',
    href: '/products/new',
    ctaLabel: 'Create a product',
    accentBg: 'bg-[#ECFDF5]',
    accentText: 'text-[#065F46]',
    bullets: [
      'Toggle Split Payments on when creating a paid product.',
      'Buyers pay Instalment 1 at checkout and get automated reminder emails for upcoming instalments.',
      'Track active plans and resend payment links anytime from Sales → Orders.',
    ],
  },
  {
    id: 'affiliate-marketplace',
    title: 'Grow faster with the ZivanaHub Affiliate Marketplace',
    kind: 'Guide',
    category: 'Growth',
    duration: '3 min read',
    summary: 'Let other creators promote your products for a 10%–70% commission, or promote products to earn.',
    href: '/affiliates',
    ctaLabel: 'Open Affiliates',
    accentBg: 'bg-[#FFF7ED]',
    accentText: 'text-[#9A3412]',
    bullets: [
      'Go to Affiliates → My products to toggle your products on and choose a commission rate.',
      'Visit Affiliates → Marketplace to grab 1-click tracking links for other products.',
      'Track clicks, affiliate sales, and partner payouts in real time.',
    ],
  },
  {
    id: 'telegram-bot',
    title: 'Automate private Telegram communities with @zivanahub_bot',
    kind: 'Guide',
    category: 'Community',
    duration: '3 min read',
    summary: 'Mint single-use Telegram invite links after payment and auto-remove expired subscribers.',
    href: '/products/new',
    ctaLabel: 'Create a Community product',
    accentBg: 'bg-[#F0FDFA]',
    accentText: 'text-[#0F766E]',
    bullets: [
      'Add @zivanahub_bot as an Admin in your private Telegram channel or group.',
      'Paste your Telegram Chat ID (-100...) in your Community product settings.',
      'ZivanaHub automatically generates 1-use invite links and emails 3-day renewal reminders.',
    ],
  },
];

const GUIDE_CATEGORIES = ['All', 'Payouts', 'Sales', 'Growth', 'Community'];

export default function LearningResourcesPage() {
  const [searchQ, setSearchQ] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [activePlaybook, setActivePlaybook] = useState<PlaybookItem | null>(null);
  const [activeGuide, setActiveGuide] = useState<GuideItem | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedIds(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const totalItems = PLAYBOOKS.length + START_HERE_VIDEOS.length + ALL_GUIDES.length;
  const completedCount = completedIds.length;
  const progressPct = Math.round((completedCount / totalItems) * 100);

  const filteredGuides = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return ALL_GUIDES.filter((g) => {
      const matchCat = activeCategory === 'All' || g.category === activeCategory;
      const matchQuery =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [searchQ, activeCategory]);

  const getPlaybookIcon = (id: string) => {
    if (id === 'first-product') return Sparkles;
    if (id === 'first-100-sales') return TrendingUp;
    return Users;
  };

  const getWalkthroughIcon = (id: string) => {
    if (id === 'ai-mcp') return Sparkles;
    if (id === 'launch-community') return Users;
    if (id === 'launch-course') return GraduationCap;
    return Megaphone;
  };

  return (
    <div className="space-y-10 w-full max-w-6xl pb-6">
      {/* Header + Progress Pill */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Learn &amp; <span className="ed-dash-accent">Grow.</span>
          </h1>
          <p className="text-[14.5px] text-[#374151] mt-1.5 max-w-xl">
            Step-by-step playbooks and walkthroughs to launch products, grow your list, and scale on ZivanaHub.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] px-4 py-2.5">
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Your progress
            </p>
            <p className="text-[13px] font-bold text-[#111827]">
              {completedCount} of {totalItems} completed
            </p>
          </div>
          <div className="h-2 w-20 rounded-full bg-[#E5E7EB] overflow-hidden">
            <div
              className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* SECTION 1: PLAYBOOKS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-bold tracking-tight text-[#111827]">Playbooks</h2>
          <p className="text-[13.5px] text-[#4B5563] mt-0.5">
            Practical frameworks to go from idea to recurring revenue.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLAYBOOKS.map((pb) => {
            const Icon = getPlaybookIcon(pb.id);
            const isDone = completedIds.includes(pb.id);
            const isNavy = pb.theme === 'navy';
            const isMint = pb.theme === 'mint';

            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setActivePlaybook(pb)}
                className="group text-left rounded-2xl bg-white border border-[#D1D5DB] hover:border-[#0B1628] hover:shadow-[0_14px_34px_rgba(11,22,40,0.08)] overflow-hidden transition flex flex-col cursor-pointer"
              >
                {/* Visual Roadmap Header */}
                <div
                  className={`p-5 flex flex-col justify-between gap-4 relative border-b border-black/5 ${
                    isNavy
                      ? 'bg-gradient-to-br from-[#0B1628] via-[#102542] to-[#0F4C46] text-white'
                      : isMint
                      ? 'bg-gradient-to-br from-[#E6F5F1] to-[#CFECE5] text-[#0B1628]'
                      : 'bg-gradient-to-br from-[#FBF0E4] to-[#F3DEC7] text-[#0B1628]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        isNavy
                          ? 'bg-white/15 text-white'
                          : 'bg-white/85 text-[#0B1628] border border-black/5'
                      }`}
                    >
                      {pb.badge}
                    </span>

                    {isDone ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#065F46] text-white text-[11px] font-semibold">
                        <Check className="h-3 w-3" strokeWidth={3} />
                        Done
                      </span>
                    ) : (
                      <span
                        className={`h-8 w-8 rounded-full flex items-center justify-center transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isNavy
                            ? 'bg-white/15 text-white'
                            : 'bg-white/90 text-[#0B1628] border border-black/5'
                        }`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    )}
                  </div>

                  {/* Mini 3-step roadmap preview */}
                  <div className="space-y-2">
                    {pb.previewSteps.map((step, i) => (
                      <div
                        key={step}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold ${
                          isNavy
                            ? 'bg-white/10 text-white/95 border border-white/10'
                            : 'bg-white/80 text-[#111827] border border-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-md text-[10.5px] font-bold flex items-center justify-center shrink-0 ${
                            isNavy
                              ? 'bg-[#5EEAD4] text-[#0B1628]'
                              : isMint
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-[#0B1628] text-white'
                          }`}
                        >
                          {i + 1}
                        </span>
                        <span className="truncate">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Copy */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#0F766E] shrink-0" />
                      <h3 className="text-[16px] font-bold text-[#111827] group-hover:text-[#0B1628]">
                        {pb.title}
                      </h3>
                    </div>
                    <p className="text-[13.5px] text-[#374151] leading-relaxed">{pb.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F3F4F6] text-[12.5px]">
                    <span className="inline-flex items-center gap-1.5 text-[#4B5563] font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {pb.readTime}
                    </span>
                    <span className="font-semibold text-[#0F766E] inline-flex items-center gap-1 group-hover:gap-1.5 transition-all">
                      Read playbook
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: START HERE (4 DISTINCT WALKTHROUGH CARDS) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[18px] font-bold tracking-tight text-[#111827]">Start here</h2>
          <p className="text-[13.5px] text-[#4B5563] mt-0.5">
            Quick product walkthroughs to get your studio running smoothly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {START_HERE_VIDEOS.map((vid) => {
            const Icon = getWalkthroughIcon(vid.id);
            const isDone = completedIds.includes(vid.id);
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setActiveGuide(vid)}
                className="group text-left rounded-2xl bg-white border border-[#D1D5DB] hover:border-[#0B1628] hover:shadow-[0_12px_28px_rgba(11,22,40,0.08)] overflow-hidden transition flex flex-col cursor-pointer"
              >
                <div
                  className={`${vid.accentBg} p-4 aspect-[16/9] flex flex-col justify-between text-white relative`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${vid.accentText}`}
                    >
                      {vid.category}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#10B981] text-[#052E16] text-[10.5px] font-bold">
                        <Check className="h-3 w-3" strokeWidth={3} />
                        Done
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-white/85 font-mono">
                        {vid.duration}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="h-10 w-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-white" />
                    </span>
                    <span className="h-8 w-8 rounded-full bg-white text-[#0B1628] flex items-center justify-center shadow-sm transition group-hover:scale-105">
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-[14px] font-bold text-[#111827] leading-snug group-hover:text-[#0B1628]">
                      {vid.title}
                    </h3>
                    <p className="text-[12.5px] text-[#4B5563] leading-relaxed line-clamp-2">
                      {vid.summary}
                    </p>
                  </div>
                  <p className="text-[12px] font-semibold text-[#0F766E] pt-1">
                    Open walkthrough →
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: ALL GUIDES */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold tracking-tight text-[#111827]">All guides</h2>
            <p className="text-[13.5px] text-[#4B5563] mt-0.5">
              Search setup docs for payouts, instalments, affiliates, and automation.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search guides..."
              aria-label="Search guides"
              className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[13.5px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {GUIDE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer border ${
                  active
                    ? 'bg-[#0B1628] text-white border-[#0B1628]'
                    : 'bg-white text-[#374151] border-[#CBD5E1] hover:border-[#0B1628] hover:text-[#111827]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-[#D1D5DB] divide-y divide-[#E5E7EB] overflow-hidden">
          {filteredGuides.length === 0 ? (
            <div className="py-10 px-6 text-center text-[13.5px] text-[#4B5563]">
              No guides matched &ldquo;{searchQ}&rdquo;. Try another keyword or switch category.
            </div>
          ) : (
            filteredGuides.map((g) => {
              const isDone = completedIds.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGuide(g)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F9FAFB] cursor-pointer transition"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isDone
                          ? 'bg-[#ECFDF5] text-[#065F46]'
                          : `${g.accentBg} ${g.accentText}`
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <BookOpen className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[14.5px] font-bold text-[#111827]">{g.title}</p>
                        <span className="px-2 py-0.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[11px] font-semibold text-[#374151]">
                          {g.category}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#374151] mt-1 line-clamp-1">{g.summary}</p>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0F766E] shrink-0 hidden sm:inline-flex items-center gap-1">
                    {isDone ? 'Read again' : g.duration}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* PLAYBOOK READER MODAL */}
      {activePlaybook && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#D1D5DB] shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#0F766E]">
                  {activePlaybook.badge} · {activePlaybook.readTime}
                </p>
                <h3 className="text-[22px] font-bold text-[#111827] mt-1">
                  {activePlaybook.title}
                </h3>
                <p className="text-[13.5px] text-[#374151] mt-1">{activePlaybook.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePlaybook(null)}
                aria-label="Close playbook"
                className="p-1.5 rounded-lg text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-3">
              {activePlaybook.steps.map((s) => (
                <div
                  key={s.heading}
                  className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 space-y-1"
                >
                  <p className="text-[13.5px] font-bold text-[#111827]">{s.heading}</p>
                  <p className="text-[13px] text-[#374151] leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => toggleCompleted(activePlaybook.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold cursor-pointer border transition ${
                  completedIds.includes(activePlaybook.id)
                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                    : 'bg-white text-[#111827] border-[#CBD5E1] hover:bg-[#F3F4F6]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {completedIds.includes(activePlaybook.id) ? 'Completed' : 'Mark as completed'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePlaybook(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[13px] font-semibold text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={activePlaybook.ctaHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold"
                >
                  {activePlaybook.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GUIDE READER MODAL */}
      {activeGuide && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#D1D5DB] shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#0F766E]">
                  {activeGuide.category} · {activeGuide.duration}
                </p>
                <h3 className="text-[20px] font-bold text-[#111827] mt-1">{activeGuide.title}</h3>
                <p className="text-[13.5px] text-[#374151] mt-1">{activeGuide.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide"
                className="p-1.5 rounded-lg text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <ul className="space-y-3 text-[13.5px] text-[#1F2937]">
              {activeGuide.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => toggleCompleted(activeGuide.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold cursor-pointer border transition ${
                  completedIds.includes(activeGuide.id)
                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                    : 'bg-white text-[#111827] border-[#CBD5E1] hover:bg-[#F3F4F6]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {completedIds.includes(activeGuide.id) ? 'Completed' : 'Mark as completed'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveGuide(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[13px] font-semibold text-[#374151] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={activeGuide.href}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold"
                >
                  {activeGuide.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
