'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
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
  accentFrom: string;
  accentTo: string;
  badge: string;
  ctaLabel: string;
  ctaHref: string;
  steps: Array<{ heading: string; detail: string }>;
}

interface GuideItem {
  id: string;
  title: string;
  kind: 'Video' | 'Guide';
  category: string;
  duration: string;
  summary: string;
  href: string;
  ctaLabel: string;
  bullets: string[];
}

const PLAYBOOKS: PlaybookItem[] = [
  {
    id: 'first-product',
    title: 'Pick your first product',
    subtitle: 'Turn the question people keep asking you into something they can buy this week.',
    readTime: '4 min read',
    accentFrom: '#001F3F',
    accentTo: '#0D5C56',
    badge: 'Playbook 01',
    ctaLabel: 'Create your first product',
    ctaHref: '/products/new',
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
    accentFrom: '#E6F8F5',
    accentTo: '#C7ECE6',
    badge: 'Playbook 02',
    ctaLabel: 'Open Forms & Broadcast',
    ctaHref: '/forms',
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
    accentFrom: '#FDE8D7',
    accentTo: '#F9CFAF',
    badge: 'Playbook 03',
    ctaLabel: 'Create your community',
    ctaHref: '/community',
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
    title: 'Link your ZivanaHub account to Claude, ChatGPT, and MCP',
    kind: 'Video',
    category: 'Automation & AI',
    duration: '3 min',
    summary: 'Connect your OpenAI, Claude, or Groq key and generate a ZivanaHub API/MCP key in seconds.',
    href: '/connected-tools',
    ctaLabel: 'Open Integrations',
    bullets: [
      'Go to Integrations → Tools → AI inside ZivanaHub to add your OpenAI, Claude, or Groq key.',
      'Open Integrations → MCP & API to generate a secret zvh_live_ API key.',
      'Copy the ready-made JSON snippet into Claude Desktop or Cursor.',
    ],
  },
  {
    id: 'launch-community',
    title: 'How to create and launch a Community on ZivanaHub',
    kind: 'Video',
    category: 'Community',
    duration: '4 min',
    summary: 'Set up Free, One-Time, or Subscription memberships with feeds, leaderboards, and public join links.',
    href: '/community',
    ctaLabel: 'Open Community',
    bullets: [
      'Click Create community and choose Free, Pay once, Subscription, or Freemium.',
      'Upload a cover photo and publish your first pinned welcome post.',
      'Share your zivanahub.com/c/<slug> link — every member syncs into Contacts automatically.',
    ],
  },
  {
    id: 'launch-course',
    title: 'How to set up and launch your Course in minutes',
    kind: 'Video',
    category: 'Courses',
    duration: '5 min',
    summary: 'Upload video lessons or paste YouTube/Vimeo/Loom links, attach PDFs, and enable certificates.',
    href: '/courses',
    ctaLabel: 'Open Courses Studio',
    bullets: [
      'Enter your course title, short description, and cover image in About.',
      'Add modules and lessons (video + text + downloadable worksheets + Free preview toggles).',
      'Pick your price in NGN, USD, GHS, or KES and click Publish.',
    ],
  },
  {
    id: 'crm-forms',
    title: 'Lead Generation CRM, Contacts and Forms setup',
    kind: 'Video',
    category: 'Marketing',
    duration: '4 min',
    summary: 'Build high-converting opt-in forms that feed directly into Contact Lists and email Broadcasts.',
    href: '/forms',
    ctaLabel: 'Open Forms',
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
    summary: 'Verify your KYC once, link your bank, and turn on weekly/monthly auto-withdrawals plus email OTP protection.',
    href: '/settings?tab=payouts',
    ctaLabel: 'Open Payout Settings',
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
    bullets: [
      'Add @zivanahub_bot as an Admin in your private Telegram channel or group.',
      'Paste your Telegram Chat ID (-100...) in your Community product settings.',
      'ZivanaHub automatically generates 1-use invite links and emails 3-day renewal reminders.',
    ],
  },
];

export default function LearningResourcesPage() {
  const [searchQ, setSearchQ] = useState('');
  const [activePlaybook, setActivePlaybook] = useState<PlaybookItem | null>(null);
  const [activeGuide, setActiveGuide] = useState<GuideItem | null>(null);

  const filteredGuides = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return ALL_GUIDES;
    return ALL_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q),
    );
  }, [searchQ]);

  return (
    <div className="space-y-9 w-full max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Learn
        </h1>
        <p className="text-[13.5px] text-[#475569] mt-1">
          Step-by-step playbooks and walkthroughs to launch products, grow your list, and scale on ZivanaHub.
        </p>
      </div>

      {/* SECTION 1: PLAYBOOKS (3 Cards matching Screenshot) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#16191D]">Playbooks</h2>
          <p className="text-xs text-[#64686F] mt-0.5">
            Step-by-step ways to earn more as a ZivanaHub creator.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLAYBOOKS.map((pb, idx) => (
            <button
              key={pb.id}
              type="button"
              onClick={() => setActivePlaybook(pb)}
              className="group text-left rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#001F3F] overflow-hidden transition flex flex-col cursor-pointer"
            >
              <div
                className="h-44 p-5 flex flex-col justify-between relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${pb.accentFrom}, ${pb.accentTo})`,
                }}
              >
                <span
                  className={`self-start px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    idx === 0
                      ? 'bg-white/15 text-white'
                      : 'bg-white/80 text-[#0B1628]'
                  }`}
                >
                  {pb.badge} · {pb.readTime}
                </span>

                <div className="flex items-end justify-between">
                  <div
                    className={`h-12 w-12 rounded-2xl flex items-center justify-center shadow-sm ${
                      idx === 0
                        ? 'bg-white text-[#001F3F]'
                        : idx === 1
                        ? 'bg-[#001F3F] text-white'
                        : 'bg-[#0B1628] text-white'
                    }`}
                  >
                    {idx === 0 ? (
                      <Sparkles className="h-6 w-6" />
                    ) : idx === 1 ? (
                      <TrendingUp className="h-6 w-6" />
                    ) : (
                      <Users className="h-6 w-6" />
                    )}
                  </div>
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      idx === 0
                        ? 'bg-white/20 text-white'
                        : 'bg-white/85 text-[#0B1628]'
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-1.5 flex-1">
                <h3 className="text-sm font-bold text-[#16191D] group-hover:text-[#001F3F]">
                  {pb.title}
                </h3>
                <p className="text-xs text-[#64686F] leading-relaxed">{pb.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 2: START HERE (4 Video/Walkthrough Cards) */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-[#16191D]">Start here</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {START_HERE_VIDEOS.map((vid) => (
            <button
              key={vid.id}
              type="button"
              onClick={() => setActiveGuide(vid)}
              className="group text-left space-y-2.5 cursor-pointer"
            >
              <div className="aspect-[16/10] rounded-2xl bg-gradient-to-br from-[#001F3F] via-[#072B47] to-[#0D5C56] p-4 flex flex-col justify-between text-white border border-[#E7E4DA] group-hover:shadow-md transition">
                <span className="text-[10px] font-bold text-[#5EEAD4]">↗ ZivanaHub</span>
                <p className="text-xs font-extrabold leading-snug line-clamp-2">{vid.title}</p>
                <div className="flex items-center justify-between">
                  <span className="h-7 w-7 rounded-full bg-white/15 border border-white/25 flex items-center justify-center">
                    <Play className="h-3 w-3 fill-current ml-0.5" />
                  </span>
                  <span className="text-[10px] text-white/75 font-mono">{vid.duration}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#16191D] group-hover:text-[#001F3F] leading-snug">
                  {vid.title}
                </h3>
                <p className="text-[11px] text-[#64686F] mt-0.5">{vid.kind}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 3: ALL GUIDES */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#16191D]">All guides</h2>
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search guides..."
              className="w-full h-9 pl-9 pr-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
          {filteredGuides.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGuide(g)}
              className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] cursor-pointer transition"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center shrink-0 mt-0.5">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#16191D]">{g.title}</p>
                  <p className="text-xs text-[#64686F] mt-0.5 line-clamp-1">{g.summary}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0D9488] shrink-0 hidden sm:inline">
                {g.duration} →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* PLAYBOOK READER MODAL */}
      {activePlaybook && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5 my-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                  {activePlaybook.badge} · {activePlaybook.readTime}
                </p>
                <h3 className="text-xl font-extrabold text-[#16191D] mt-0.5">
                  {activePlaybook.title}
                </h3>
                <p className="text-xs text-[#64686F] mt-1">{activePlaybook.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePlaybook(null)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {activePlaybook.steps.map((s) => (
                <div
                  key={s.heading}
                  className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] p-4 space-y-1"
                >
                  <p className="text-xs font-bold text-[#0B1628]">{s.heading}</p>
                  <p className="text-xs text-[#475569] leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActivePlaybook(null)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
              >
                Close
              </button>
              <Link
                href={activePlaybook.ctaHref}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold"
              >
                {activePlaybook.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* GUIDE READER MODAL */}
      {activeGuide && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5 my-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                  {activeGuide.category} · {activeGuide.duration}
                </p>
                <h3 className="text-lg font-extrabold text-[#16191D] mt-0.5">
                  {activeGuide.title}
                </h3>
                <p className="text-xs text-[#64686F] mt-1">{activeGuide.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="space-y-2.5 text-xs text-[#334155]">
              {activeGuide.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                className="px-4 py-2 rounded-xl border border-[#E7E4DA] text-xs font-semibold text-[#4B4F56] cursor-pointer"
              >
                Close
              </button>
              <Link
                href={activeGuide.href}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold"
              >
                {activeGuide.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
