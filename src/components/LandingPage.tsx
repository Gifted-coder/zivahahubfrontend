'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, formatMoney, getAuthToken, resolveAssetUrl } from '@/lib/api';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calculator,
  CalendarCheck,
  Check,
  ChevronDown,
  CreditCard,
  FileText,
  Globe2,
  HardDrive,
  HeartHandshake,
  Layers,
  Link2,
  Lock,
  MailCheck,
  Menu,
  MessageCircle,
  MessageSquareHeart,
  Package,
  PlayCircle,
  QrCode,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Table2,
  Ticket,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';

const SOLUTIONS_USE_CASES = [
  { title: 'Sell digital products', desc: 'Ebooks, UI kits, templates & files', href: '/products/new' },
  { title: 'Teach online courses', desc: 'Video lessons, drip content, certificates', href: '/products' },
  { title: 'Run a paid community', desc: 'Automated Telegram & WhatsApp access', href: '/connected-tools' },
  { title: 'Take paid bookings', desc: '1:1 coaching sessions on your calendar', href: '/dashboard' },
  { title: 'Host events & webinars', desc: 'Tickets, reminders & smooth check-in', href: '/dashboard' },
  { title: 'Sell bundles & upsells', desc: 'Group products at custom prices', href: '/products/groups' },
  { title: 'Receive Fan Support', desc: 'Direct appreciation from fans anywhere', href: '/payments' },
  { title: 'Sell globally', desc: 'NGN, USD, GHS, KES & global cards', href: '/payments' },
];

const SOLUTIONS_EXPERTISE = [
  { title: 'Designers & Developers', desc: 'UI kits, code templates & cohorts' },
  { title: 'Business Consultants', desc: 'Playbooks, audits & paid calls' },
  { title: 'Career Coaches', desc: 'CV reviews, mentoring & courses' },
  { title: 'Digital Marketers', desc: 'Frameworks, swipe files & memberships' },
  { title: 'Finance & Real Estate', desc: 'Masterclasses & private communities' },
  { title: 'Content & UGC Creators', desc: 'Guides, presets & paid content' },
  { title: 'Authors & Writers', desc: 'Ebooks, workshops & newsletters' },
];

const SOLUTIONS_AUTOMATION = [
  { title: 'Abandoned cart recovery', desc: 'Win back unpaid checkouts automatically' },
  { title: 'Community access bot', desc: 'Auto-invite & remove expired members' },
  { title: 'Instant file delivery', desc: 'Encrypted links & receipts right after pay' },
  { title: 'Auto-certificates', desc: 'Issued upon course completion' },
  { title: 'CRM & welcome emails', desc: 'Sync buyers to Kit, Mailchimp & pixels' },
  { title: 'Disputes & chargebacks', desc: 'Automatic delivery proof protection' },
];

const CLOTHESLINE_ITEMS = [
  { icon: BookOpen, color: '#0D9488', title: 'Ebooks & PDFs', tint: '#E6F8F5', href: '/products/new' },
  { icon: PlayCircle, color: '#B45309', title: 'Video Courses', tint: '#FEF3C7', href: '/products' },
  { icon: Users, color: '#3730A3', title: 'Paid Groups', tint: '#E0E7FF', href: '/connected-tools' },
  { icon: CalendarCheck, color: '#15803D', title: '1:1 Bookings', tint: '#DCFCE7', href: '/dashboard' },
  { icon: Ticket, color: '#BE123C', title: 'Event Tickets', tint: '#FFE4E6', href: '/dashboard' },
  { icon: Package, color: '#C2410C', title: 'Bundles', tint: '#FFEDD5', href: '/products/groups' },
  { icon: HeartHandshake, color: '#A16207', title: 'Fan Support', tint: '#FEF9C3', href: '/payments' },
  { icon: Globe2, color: '#0B1628', title: 'Multi-Currency', tint: '#E8EEF5', href: '/payments' },
];

const FEATURE_TABS = {
  monetize: {
    label: 'Sell & Monetize',
    url: 'zivanahub.com/your-studio',
    items: [
      {
        icon: ShoppingBag,
        title: 'Digital Downloads & UI Kits',
        desc: 'Upload PDFs, ZIPs, Figma files, audio, or Notion templates with instant encrypted download links.',
      },
      {
        icon: PlayCircle,
        title: 'Courses & Auto-Certificates',
        desc: 'Host structured video courses with progress tracking, anti-piracy playback, and verified certificates.',
      },
      {
        icon: MessageSquareHeart,
        title: 'Paid Telegram & WhatsApp Groups',
        desc: 'Automatically invite buyers into exclusive channels and remove members when subscriptions lapse.',
      },
      {
        icon: Ticket,
        title: 'Event Tickets & Masterclasses',
        desc: 'Sell passes for live workshops, webinars, and physical events with automated reminders.',
      },
      {
        icon: CalendarCheck,
        title: 'Paid 1:1 Bookings',
        desc: 'Monetize consulting, coaching, and portfolio reviews with synced calendar slots.',
      },
      {
        icon: Layers,
        title: 'Bundles & Checkout Upsells',
        desc: 'Package related products at special bundle pricing to lift your average order value.',
      },
    ],
  },
  grow: {
    label: 'Grow & Affiliates',
    url: 'zivanahub.com/affiliates',
    items: [
      {
        icon: Users,
        title: 'Built-in Affiliate Network',
        desc: 'Let marketers promote your catalog for performance-based commissions with automated splits.',
      },
      {
        icon: MailCheck,
        title: 'Abandoned Cart Recovery',
        desc: 'Detect drop-offs at payment or OTP stage and trigger smart recovery emails automatically.',
      },
      {
        icon: HeartHandshake,
        title: 'Fan Support & Patronage',
        desc: 'Accept direct tips and donations from your audience in NGN, USD, GHS, KES, and GBP.',
      },
      {
        icon: Award,
        title: 'Creator Milestones & Plaques',
        desc: 'Track live revenue tiers from Rising Studio to Pro Creator with milestone rewards.',
      },
      {
        icon: BookOpen,
        title: 'Custom Storefront & Landing Pages',
        desc: 'Launch a clean mobile-first storefront at zivanahub.com/yourname in under 3 minutes.',
      },
      {
        icon: Zap,
        title: 'Pixels & Audience Sync',
        desc: 'Connect Meta Pixel, Google Analytics, and Kit/ConvertKit to retarget and nurture every buyer.',
      },
    ],
  },
  payments: {
    label: 'Global Payouts',
    url: 'zivanahub.com/payments',
    items: [
      {
        icon: Globe2,
        title: 'Multi-Currency Checkout',
        desc: 'Price in Naira or USD and let buyers pay in their local currency via cards, transfers, USSD, or PayPal.',
      },
      {
        icon: Wallet,
        title: 'Automated T+1 Bank Payouts',
        desc: 'Track cleared vs. clearing funds in real time and settle straight to Moniepoint, GTB, Access, or Wise.',
      },
      {
        icon: ShieldCheck,
        title: 'Dispute & Chargeback Shield',
        desc: 'Every purchase logs webhook verification and delivery timestamps so you win unfair disputes fast.',
      },
    ],
  },
};

const CREATOR_STORIES = [
  {
    kicker: 'DESIGN & CODE',
    name: 'Kemi Adebayo · Solaris UI',
    badge: '₦4.8M+ earned',
    category: 'UI Kits & Courses',
    quote:
      'Moved my Figma kits and cohort videos to ZivanaHub in one afternoon. Buyers get instant downloads and my payouts hit Moniepoint automatically.',
    initials: 'KA',
    bg: '#001F3F',
  },
  {
    kicker: 'PAID COMMUNITIES',
    name: 'Chuka Obi · BuildAfrica',
    badge: '1,240 members',
    category: 'Telegram Community',
    quote:
      'No more manually adding and removing people from Telegram every month. The community bot handles renewals and expired access automatically.',
    initials: 'CO',
    bg: '#0D9488',
  },
  {
    kicker: 'COACHING & EBOOKS',
    name: 'Ama Serwaa · Accra',
    badge: '₵92k+ earned',
    category: 'Ebooks & 1:1 Calls',
    quote:
      'My clients in Lagos, Accra, and London pay in their local currency and book 1:1 career reviews straight on my calendar with zero back-and-forth.',
    initials: 'AS',
    bg: '#D97736',
  },
];

const AUTOMATION_PILLARS = [
  {
    color: '#0D9488',
    title: '01 · Instant Encrypted Delivery',
    desc: 'Every buyer receives a verified receipt and secure download link seconds after payment — zero manual Google Drive links.',
  },
  {
    color: '#D97736',
    title: '02 · Telegram & WhatsApp Bot',
    desc: 'Auto-invite paying members into private communities and revoke access cleanly when a subscription expires.',
  },
  {
    color: '#001F3F',
    title: '03 · Abandoned Cart Recovery',
    desc: 'Detect drop-offs at card or bank transfer stage and trigger polite follow-up emails that recover lost revenue automatically.',
  },
  {
    color: '#4361EE',
    title: '04 · Dispute & Chargeback Shield',
    desc: 'Timestamped payment webhooks and download logs give you instant proof whenever a buyer files an unfair dispute.',
  },
];

const PRICING_PLANS = [
  {
    name: 'Starter',
    price: '₦0',
    period: '/month',
    desc: 'Everything you need to launch your first digital product today.',
    features: [
      'Unlimited digital products & e-books',
      '5% transaction fee on sales',
      'Multi-currency checkout (NGN, USD, GHS, KES)',
      'Instant automated file delivery',
      'T+1 bank payouts',
    ],
    cta: 'Start selling',
    href: '/signup',
    highlight: false,
  },
  {
    name: 'Pro Studio',
    price: '₦15,000',
    period: '/month',
    desc: 'For growing creators running courses, communities, and affiliates.',
    features: [
      'Lower 2.5% transaction fee',
      'Hosted video courses & auto-certificates',
      'Telegram & WhatsApp paid community bots',
      'Abandoned cart recovery emails',
      'Built-in Affiliate Network & custom domain',
    ],
    cta: 'Launch Pro Studio',
    href: '/signup',
    highlight: true,
  },
  {
    name: 'Teams & Academies',
    price: 'Custom',
    period: '',
    desc: 'Dedicated infrastructure for high-volume academies and media brands.',
    features: [
      'Custom volume transaction rates',
      'Multi-seat team permissions',
      'Dedicated account & payout support',
      'Custom API & webhook integrations',
      'Priority chargeback & dispute shield',
    ],
    cta: 'Open Dashboard',
    href: '/dashboard',
    highlight: false,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    tag: '2 mins setup',
    title: 'Upload your product & set your price',
    desc: 'Add PDFs, ZIPs, course videos, coaching slots, or a Telegram/WhatsApp group. Price once in NGN or USD — ZivanaHub converts cleanly across NGN, USD, GHS & KES.',
    note: 'no code needed',
    accent: '#0D9488',
  },
  {
    step: '02',
    tag: 'One clean link',
    title: 'Share your storefront anywhere',
    desc: 'Drop zivanahub.com/yourname in your Instagram bio, X profile, WhatsApp status, or newsletter. Buyers check out in 15 seconds with cards, transfer, or USSD.',
    note: 'mobile-first checkout',
    accent: '#D97736',
  },
  {
    step: '03',
    tag: '100% autopilot',
    title: 'Auto-deliver & settle straight to bank',
    desc: 'Buyers get encrypted download links, course access, or Telegram invites immediately. Your earnings clear automatically to Moniepoint, GTB, Access, or Wise on T+1.',
    note: 'zero manual DMs',
    accent: '#001F3F',
  },
];

const ROTATING_FORMATS = [
  'audio packs',
  'ebooks & UI kits',
  'video courses',
  'paid communities',
  '1:1 sessions',
];

const HERO_LIVE_EVENTS = [
  {
    tag: 'INSTANT SALE',
    title: 'Fintech UI Kit · ₦25,000',
    sub: 'Encrypted ZIP delivered in 2s · Lagos',
    accent: '#14B8A6',
    symbol: '₦',
  },
  {
    tag: 'TELEGRAM BOT',
    title: 'BuildAfrica Circle · ₦12,000/mo',
    sub: 'Single-use invite link sent automatically',
    accent: '#F5C542',
    symbol: '✈',
  },
  {
    tag: 'GLOBAL CHECKOUT',
    title: '1:1 Career Audit · £45.00',
    sub: 'Paid via Apple Pay · London → Accra',
    accent: '#60A5FA',
    symbol: '£',
  },
  {
    tag: 'T+1 SETTLEMENT',
    title: 'Payout Cleared · ₦191,900',
    sub: 'Settled automatically to Moniepoint',
    accent: '#34D399',
    symbol: '✓',
  },
];

const FORMAT_TICKER_ITEMS = [
  'MEMBERSHIPS',
  'TEMPLATE VAULTS',
  'EBOOKS & PDFS',
  'MINI COURSES',
  'EVENT TICKETS',
  'DESIGN PRESETS',
  'COACHING CALLS',
  'AUDIO PACKS',
  'PAID COMMUNITIES',
  'UI KITS',
];

const TRUST_MARQUEE_ITEMS = [
  'Multi-Currency (NGN · USD · GHS · KES)',
  'Paystack & Flutterwave',
  'Moniepoint T+1 Payouts',
  'GTBank · Access · Kuda · Wise',
  'Telegram Paid Community Bot',
  'WhatsApp Group Automation',
  'Encrypted File Delivery',
  'Abandoned Cart Recovery',
  'Built-In Affiliate Network',
  'Meta Pixel & Kit Sync',
];

const FOUR_WAYS_TABS = {
  downloads: {
    tabLabel: 'Digital downloads',
    kicker: 'DIGITAL DOWNLOADS',
    title: 'Sell files the second you upload them.',
    desc: 'Ebooks, presets, audio, spreadsheets, zips. Add a file, set a price, and buyers get a secure download link the moment payment clears.',
    bullets: [
      'Files up to 5 GB, delivered as encrypted expiring links',
      'Add licences, download limits, or free version updates',
      'Works for PDFs, zips, Figma kits, audio, and video files',
    ],
    cardTitle: 'The Brand Voice Playbook',
    cardMeta: 'PDF · 84 pages · 12 worksheets',
    cardPrice: '₦24,000',
    cardCta: 'Buy now',
    cardLeftFoot: 'Instant delivery',
    cardRightFoot: 'Card · Transfer · Mobile money',
    cardAccent: '#0D9488',
  },
  courses: {
    tabLabel: 'Online courses',
    kicker: 'ONLINE COURSES',
    title: 'Host video courses that stay protected.',
    desc: 'Upload lessons by module, drip content on schedule, track student completion, and issue branded certificates automatically.',
    bullets: [
      'Anti-piracy video streaming with mobile-friendly playback',
      'Auto-issued completion certificates & student progress',
      'Zero extra LMS fees — included right inside ZivanaHub',
    ],
    cardTitle: 'Next.js & SaaS Launch Bootcamp',
    cardMeta: '14 HD Lessons · 6h 40m · Certificate',
    cardPrice: '₦45,000',
    cardCta: 'Enroll now',
    cardLeftFoot: 'Lifetime access',
    cardRightFoot: 'Protected stream · Certificate',
    cardAccent: '#001F3F',
  },
  tickets: {
    tabLabel: 'Event tickets',
    kicker: 'EVENT TICKETS',
    title: 'Sell passes & scan guests at the door.',
    desc: 'Launch tiered tickets for workshops, webinars, pop-ups, and conferences. Every buyer gets a unique QR pass and automated reminders.',
    bullets: [
      'Early-bird, VIP, and group ticket tiers with live stock caps',
      'Fast QR check-in from any phone — even on low network',
      'Automatic email & WhatsApp reminders before doors open',
    ],
    cardTitle: 'Lagos Design & Creators Summit',
    cardMeta: 'Sat, Nov 14 · Landmark Centre · VIP Pass',
    cardPrice: '₦18,500',
    cardCta: 'Reserve seat',
    cardLeftFoot: 'QR pass emailed',
    cardRightFoot: '148 / 200 seats claimed',
    cardAccent: '#D97736',
  },
  bookings: {
    tabLabel: 'Bookings',
    kicker: '1:1 BOOKINGS',
    title: 'Get paid upfront for every coaching call.',
    desc: 'Stop chasing unpaid calendar invites. Sync your availability, collect payment at booking, and send automatic meeting links.',
    bullets: [
      'Collect NGN, USD, GBP, or GHS before a slot is confirmed',
      'Automatic timezone conversion for diaspora & global clients',
      'Instant calendar invite with reschedule protection built in',
    ],
    cardTitle: '60-Min Career & Global Tech Audit',
    cardMeta: 'Video Call · Google Meet · Thu 2:00 PM',
    cardPrice: '₦35,000',
    cardCta: 'Book session',
    cardLeftFoot: 'Calendar synced',
    cardRightFoot: 'Paid upfront · Zero no-shows',
    cardAccent: '#4361EE',
  },
} as const;

const BENTO_CURRENCIES = [
  { code: 'NGN', sample: '₦24,000' },
  { code: 'USD', sample: '$18.00' },
  { code: 'GBP', sample: '£14.00' },
  { code: 'GHS', sample: '₵275.00' },
  { code: 'KES', sample: 'KSh 2,350' },
  { code: 'ZAR', sample: 'R330.00' },
  { code: 'EUR', sample: '€16.50' },
] as const;

const AFFILIATE_LEDGER = [
  { handle: 'chizzy.ref', meta: '12 sales · 20% cut', amount: '₦48,000' },
  { handle: 'designweekly', meta: '8 sales · 20% cut', amount: '₦32,000' },
  { handle: 'tola.shares', meta: '4 sales · 20% cut', amount: '₦16,000' },
];

const MARKETPLACE_SAMPLES = [
  {
    id: 'uikit',
    format: 'BRAND & UI',
    title: 'Solaris UI Studio',
    handle: 'zivanahub.com/solaris-ui · 6 products',
    creator: 'Kemi Adebayo',
    price: '₦25,000',
    rating: '4.9',
    sales: '412 sold',
    tint: '#E6F8F5',
    badgeColor: '#0F766E',
  },
  {
    id: 'course',
    format: 'COURSES',
    title: 'Tunde Teaches',
    handle: 'zivanahub.com/tunde · 3 courses',
    creator: 'Tunde Balogun',
    price: '₦45,000',
    rating: '5.0',
    sales: '289 enrolled',
    tint: '#FEF3C7',
    badgeColor: '#B45309',
  },
  {
    id: 'community',
    format: 'COMMUNITY',
    title: 'BuildAfrica Circle',
    handle: 'zivanahub.com/buildafrica · 1,240 members',
    creator: 'Chuka Obi',
    price: '₦12,000/mo',
    rating: '4.9',
    sales: '1,240 members',
    tint: '#E0E7FF',
    badgeColor: '#3730A3',
  },
  {
    id: 'booking',
    format: 'BOOKINGS',
    title: 'Ama Career Lab',
    handle: 'zivanahub.com/ama · Open this week',
    creator: 'Ama Serwaa',
    price: '₦35,000',
    rating: '4.9',
    sales: '176 sessions',
    tint: '#DCFCE7',
    badgeColor: '#166534',
  },
  {
    id: 'events',
    format: 'EVENTS',
    title: 'Lagos Design Week',
    handle: 'zivanahub.com/ldw · 4 ticket tiers',
    creator: 'LDW Collective',
    price: '₦18,500',
    rating: '4.9',
    sales: '640 passes',
    tint: '#FFE4E6',
    badgeColor: '#BE123C',
  },
  {
    id: 'audio',
    format: 'AUDIO & PRESETS',
    title: 'Soundroom Packs',
    handle: 'zivanahub.com/soundroom · 9 packs',
    creator: 'Dapo Beats',
    price: '₦15,000',
    rating: '5.0',
    sales: '530 downloads',
    tint: '#FFEDD5',
    badgeColor: '#C2410C',
  },
] as const;

const PAYMENT_RAILS = [
  'Bank Transfer (NGN)',
  'Visa & Mastercard',
  'Verve Cards',
  'USSD & Pay with Transfer',
  'Mobile Money (GHS / KES)',
  'Apple Pay & Google Pay',
  'USD / GBP / EUR Cards',
  'PayPal International',
];

const COMPARISON_ROWS = [
  {
    feature: 'Multi-Currency Checkout',
    oldWay: 'Manual DM account numbers & screenshot verification',
    zivanaWay: 'Instant NGN, USD, GHS, KES & GBP checkout in 15 seconds',
  },
  {
    feature: 'File & Course Delivery',
    oldWay: 'Copy-pasting Google Drive links at midnight',
    zivanaWay: 'Encrypted instant download links & hosted video player',
  },
  {
    feature: 'Paid Telegram & WhatsApp Groups',
    oldWay: 'Manually adding buyers and chasing expired renewals',
    zivanaWay: 'Automated invite links & clean auto-removal on expiry',
  },
  {
    feature: 'Lost Checkout Recovery',
    oldWay: 'Zero visibility when buyers drop off',
    zivanaWay: 'Smart abandoned-cart emails recover 15–22% of lost sales',
  },
  {
    feature: 'Affiliate Marketing',
    oldWay: 'Spreadsheets and manual commission payouts',
    zivanaWay: 'Built-in affiliate links with automated commission splits',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How fast do I receive my payouts in Nigeria, Ghana, or abroad?',
    a: 'All Naira sales settle automatically on a T+1 schedule straight to your linked Nigerian bank account (Moniepoint, GTBank, Access, Kuda, Zenith, etc.). International USD/GBP/EUR and GHS/KES payouts settle cleanly to your local or Wise/domiciliary payout account.',
  },
  {
    q: 'How does the Telegram & WhatsApp paid community bot work?',
    a: 'Connect your private Telegram channel or WhatsApp group once in Connected Tools. Whenever someone pays, ZivanaHub generates a unique single-use invite link. When their monthly or quarterly subscription expires, the bot reminds them to renew and removes non-renewing members automatically.',
  },
  {
    q: 'Do I need to pay anything upfront to start selling?',
    a: 'No. The Starter plan is ₦0/month forever — you only pay a simple 5% transaction fee when you actually make a sale. When your volume grows, upgrading to Pro Studio drops your fee to 2.5% and unlocks hosted courses, cart recovery, and community bots.',
  },
  {
    q: 'Can my buyers outside Africa pay with their local cards?',
    a: 'Yes. Buyers in the US, UK, Canada, Europe, Ghana, Kenya, and South Africa see prices converted into their local currency and can pay smoothly with Visa, Mastercard, Apple Pay, PayPal, or Mobile Money.',
  },
  {
    q: 'How do you protect my ebooks and video courses from piracy?',
    a: 'Digital files are served through time-limited, buyer-stamped encrypted links rather than public URLs, and hosted video lessons use secure streaming playback so your content stays protected.',
  },
  {
    q: 'Can I migrate my existing products from Selar, Gumroad, or Paystack?',
    a: 'Absolutely. You can upload your existing catalog in minutes, import your buyer email list, and point your social bio links or custom domain straight to your new ZivanaHub storefront.',
  },
];

export function LandingPage() {
  const router = useRouter();
  const [megaOpen, setMegaOpen] = useState<'solutions' | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<keyof typeof FEATURE_TABS>('monetize');
  const [sellWay, setSellWay] = useState<keyof typeof FOUR_WAYS_TABS>('downloads');
  const [bentoCurrency, setBentoCurrency] = useState<(typeof BENTO_CURRENCIES)[number]['code']>('NGN');
  const [calcCurrency, setCalcCurrency] = useState<'NGN' | 'USD' | 'GHS' | 'KES'>('NGN');
  const [calcProduct, setCalcProduct] = useState('Course');
  const [calcPrice, setCalcPrice] = useState(20000);
  const [calcBuyers, setCalcBuyers] = useState(30);
  const [calcPlan, setCalcPlan] = useState<'starter' | 'pro' | 'turbo'>('starter');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [storeHandle, setStoreHandle] = useState('');
  const [liveIdx, setLiveIdx] = useState(0);
  const [formatIdx, setFormatIdx] = useState(0);
  const [navScrolled, setNavScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [apiPlans, setApiPlans] = useState<
    {
      key: string;
      name: string;
      tagline: string;
      monthlyNgn: number;
      maxProducts: number;
      salesFeePercent?: number;
      fanSupportFeePercent?: number;
      recommended?: boolean;
    }[]
  >([]);

  const [liveShops, setLiveShops] = useState<
    {
      handle: string;
      studioName: string;
      creatorName: string;
      productsCount: number;
      minPriceNgn: number;
      totalSales: number;
      topFormat: string;
      coverUrl?: string | null;
    }[]
  >([]);

  useEffect(() => {
    let cancelled = false;
    const loadLiveData = () => {
      if (cancelled) return;
      apiFetch<{ items?: any[] }>('/plans')
        .then((res) => {
          if (!cancelled && Array.isArray(res?.items) && res.items.length > 0) {
            setApiPlans(res.items);
          }
        })
        .catch(() => {});

      apiFetch<{ items?: any[] }>('/storefront/marketplace/all')
        .then((res) => {
          if (cancelled) return;
          const items = Array.isArray(res?.items) ? res.items : [];
          const byHandle = new Map<
            string,
            {
              handle: string;
              studioName: string;
              creatorName: string;
              productsCount: number;
              minPriceNgn: number;
              totalSales: number;
              topFormat: string;
              coverUrl?: string | null;
            }
          >();
          for (const p of items) {
            const handle = String(p.storeHandle || '').trim();
            if (!handle) continue;
            const existing = byHandle.get(handle);
            const price = Number(p.priceNgn || p.price || 0);
            const sales = Number(p.salesCount || 0);
            if (!existing) {
              byHandle.set(handle, {
                handle,
                studioName: p.studioName || p.creatorName || handle,
                creatorName: p.creatorName || '',
                productsCount: 1,
                minPriceNgn: price,
                totalSales: sales,
                topFormat: p.format || 'Digital Product',
                coverUrl: p.coverUrl || null,
              });
            } else {
              existing.productsCount += 1;
              if (price > 0 && (existing.minPriceNgn === 0 || price < existing.minPriceNgn)) {
                existing.minPriceNgn = price;
              }
              existing.totalSales += sales;
              if (!existing.coverUrl && p.coverUrl) existing.coverUrl = p.coverUrl;
            }
          }
          setLiveShops(Array.from(byHandle.values()).slice(0, 6));
        })
        .catch(() => {});
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = w.requestIdleCallback
      ? w.requestIdleCallback(loadLiveData, { timeout: 2000 })
      : window.setTimeout(loadLiveData, 1200);

    return () => {
      cancelled = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveIdx((i) => (i + 1) % HERO_LIVE_EVENTS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fmtTimer = setInterval(() => {
      setFormatIdx((i) => (i + 1) % ROTATING_FORMATS.length);
    }, 2600);
    return () => clearInterval(fmtTimer);
  }, []);

  useEffect(() => {
    setIsLoggedIn(Boolean(getAuthToken()));
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const next = window.scrollY > 24;
      setNavScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    rafId = window.requestAnimationFrame(updateScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = storeHandle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '');
    router.push(clean ? `/signup?handle=${encodeURIComponent(clean)}` : '/signup');
  };

  const activeLive = HERO_LIVE_EVENTS[liveIdx];

  const CALC_CURRENCIES: Record<
    'NGN' | 'USD' | 'GHS' | 'KES',
    { symbol: string; defaultPrice: number; step: number; max: number }
  > = {
    NGN: { symbol: '₦', defaultPrice: 20000, step: 1000, max: 5000000 },
    USD: { symbol: '$', defaultPrice: 20, step: 5, max: 50000 },
    GHS: { symbol: '₵', defaultPrice: 200, step: 10, max: 500000 },
    KES: { symbol: 'KSh', defaultPrice: 2000, step: 100, max: 5000000 },
  };
  const CALC_PLAN_DEFAULTS: Record<'starter' | 'pro' | 'turbo', { label: string; feePct: number }> = {
    starter: {
      label: 'Starter',
      feePct: apiPlans.find((p) => p.key === 'starter')?.salesFeePercent ?? 5,
    },
    pro: {
      label: 'Pro',
      feePct: apiPlans.find((p) => p.key === 'pro')?.salesFeePercent ?? 4,
    },
    turbo: {
      label: 'Turbo',
      feePct: apiPlans.find((p) => p.key === 'turbo')?.salesFeePercent ?? 3,
    },
  };
  const activeCalcCur = CALC_CURRENCIES[calcCurrency];
  const activeCalcPlan = CALC_PLAN_DEFAULTS[calcPlan];
  const safeBuyers = Math.max(0, Math.min(100000, Number.isFinite(calcBuyers) ? calcBuyers : 0));
  const safePrice = Math.max(0, Math.min(activeCalcCur.max, Number.isFinite(calcPrice) ? calcPrice : 0));
  const grossMonthly = safePrice * safeBuyers;
  const platformFeeMonthly = Math.round(grossMonthly * (activeCalcPlan.feePct / 100));
  const netMonthly = Math.max(0, grossMonthly - platformFeeMonthly);
  const netYearly = netMonthly * 12;
  const fmtCalc = (n: number) => `${activeCalcCur.symbol}${Math.round(n).toLocaleString('en-US')}`;
  const switchCalcCurrency = (next: 'NGN' | 'USD' | 'GHS' | 'KES') => {
    setCalcCurrency(next);
    setCalcPrice(CALC_CURRENCIES[next].defaultPrice);
  };

  return (
    <div className="ed">
      {/* ── Sticky Craft Navbar ─────────────────────────────────────────── */}
      <header className={`ed-nav ${navScrolled ? 'scrolled' : ''}`}>
        <div className="ed-wrap ed-nav-in">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/zivanahub-icon.webp"
              alt="ZivanaHub"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-cover shadow-sm"
            />
            <div className="leading-tight">
              <span className="block text-[17px] font-extrabold tracking-tight text-[#141D38]">
                Zivana<span className="text-[#0F766E]">Hub</span>
              </span>
              <span className="block text-[9.5px] font-extrabold tracking-[0.14em] text-[#4E586E] uppercase">
                Creator Studio
              </span>
            </div>
          </Link>

          {/* Desktop Center Links */}
          <nav className="ed-links">
            <button
              type="button"
              onClick={() => setMegaOpen(megaOpen === 'solutions' ? null : 'solutions')}
              className="inline-flex items-center gap-1 cursor-pointer bg-transparent border-0"
            >
              Solutions
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${megaOpen === 'solutions' ? 'rotate-180' : ''}`}
              />
            </button>
            <Link href="/how-it-works">How it Works</Link>
            <Link href="/marketplace" className="inline-flex items-center gap-1.5">
              Marketplace
              <span className="px-1.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-extrabold">
                New
              </span>
            </Link>
            <Link href="/connected-tools">Integrations</Link>
            <Link href="/pricing">Pricing</Link>
          </nav>

          {/* Right Auth CTAs */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Link href="/dashboard" className="ed-btn-ink">
                Dashboard &rarr;
              </Link>
            ) : (
              <>
                <Link href="/login" className="ed-btn-link hidden sm:inline-block">
                  Sign in
                </Link>
                <Link href="/signup" className="ed-btn-ink">
                  Start selling &rarr;
                </Link>
              </>
            )}
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileMenu((m) => !m)}
              className="lg:hidden h-10 w-10 rounded-xl border border-[#DDD5C5] bg-white flex items-center justify-center text-[#141D38]"
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Solutions Mega-Menu */}
        {megaOpen === 'solutions' && (
          <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-[76px] w-[min(92vw,980px)] rounded-3xl bg-white text-[#141D38] shadow-2xl border border-[#E6DEC8] p-8 z-50">
            <div className="grid grid-cols-3 gap-8">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E586E] mb-4">
                  By use case
                </p>
                <div className="space-y-3">
                  {SOLUTIONS_USE_CASES.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => setMegaOpen(null)}
                      className="block group"
                    >
                      <p className="text-[13.5px] font-bold text-[#141D38] group-hover:text-[#0F766E] transition">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#475569]">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E586E] mb-4">
                  By expertise
                </p>
                <div className="space-y-3">
                  {SOLUTIONS_EXPERTISE.map((item) => (
                    <Link
                      key={item.title}
                      href="/dashboard"
                      onClick={() => setMegaOpen(null)}
                      className="block group"
                    >
                      <p className="text-[13.5px] font-bold text-[#141D38] group-hover:text-[#0F766E] transition">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#475569]">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E586E] mb-4">
                  Automation
                </p>
                <div className="space-y-3">
                  {SOLUTIONS_AUTOMATION.map((item) => (
                    <Link
                      key={item.title}
                      href="/connected-tools"
                      onClick={() => setMegaOpen(null)}
                      className="block group"
                    >
                      <p className="text-[13.5px] font-bold text-[#141D38] group-hover:text-[#0F766E] transition">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#475569]">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenu && (
          <div className="lg:hidden px-5 pb-5 pt-3 space-y-2.5 bg-[#FAF8F3] border-t border-[#EAE4D7] text-sm font-semibold">
            <Link href="/how-it-works" onClick={() => setMobileMenu(false)} className="block py-1">
              How it Works
            </Link>
            <Link href="/marketplace" onClick={() => setMobileMenu(false)} className="block py-1">
              Marketplace
            </Link>
            <Link
              href="/connected-tools"
              onClick={() => setMobileMenu(false)}
              className="block py-1"
            >
              Integrations
            </Link>
            <Link href="/pricing" onClick={() => setMobileMenu(false)} className="block py-1">
              Pricing
            </Link>
            <div className="pt-2 flex gap-2">
              {isLoggedIn ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenu(false)}
                  className="ed-btn-ink flex-1 text-center text-xs py-2.5"
                >
                  Go to Dashboard &rarr;
                </Link>
              ) : (
                <>
                  <Link href="/login" className="ed-btn-paper flex-1 text-center text-xs py-2.5">
                    Sign in
                  </Link>
                  <Link href="/signup" className="ed-btn-ink flex-1 text-center text-xs py-2.5">
                    Start selling
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ── Full-Bleed Cinematic Hero Banner ────────────────────────────── */}
      <section
        className="relative w-full min-h-[580px] lg:min-h-[680px] flex items-center overflow-hidden bg-[#061326]"
        onClick={() => megaOpen && setMegaOpen(null)}
      >
        {/* Background Editorial Studio Photograph */}
        <Image
          src="/images/hero-creator-studio.webp"
          alt="African creators collaborating on digital products and courses in a sunlit studio"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Directional Navy-Charcoal Readability Scrim (keeps right side bright) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(6, 19, 38, 0.92) 0%, rgba(6, 19, 38, 0.72) 44%, rgba(6, 19, 38, 0.24) 76%, rgba(6, 19, 38, 0.12) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: 'linear-gradient(to top, rgba(6, 19, 38, 0.65), transparent)',
          }}
        />

        <div className="ed-wrap relative z-10 w-full">
          <div className="max-w-2xl pt-9 pb-14 sm:py-16 lg:py-24">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[9.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#F5C542] mb-6 whitespace-nowrap max-w-full">
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#14B8A6] shrink-0" />
              <span>Creator Commerce &middot; Courses &middot; Paid Communities</span>
            </div>

            <h1
              className="ed-serif text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-white leading-[1.04] tracking-[-0.03em] mb-5"
              style={{ textShadow: '0 4px 24px rgba(0, 0, 0, 0.28)' }}
            >
              Turn your knowledge into{' '}
              <span className="italic text-[#F5C542]">global digital income.</span>
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-xl mb-8">
              The all-in-one storefront studio for African and global creators. Sell ebooks, UI
              kits, video courses, 1:1 bookings, and paid Telegram or WhatsApp communities with
              instant delivery and T+1 bank payouts.
            </p>

            {/* Interactive Claim Your Storefront Link Bar */}
            <form
              onSubmit={handleClaimSubmit}
              className="mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-1.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 max-w-xl shadow-xl"
            >
              <div className="flex items-center flex-1 px-3 py-2 rounded-xl bg-white/95 text-[#141D38] text-sm">
                <label htmlFor="hero-store-handle" className="sr-only">
                  Claim your storefront handle
                </label>
                <span className="font-mono text-xs sm:text-[13px] font-bold text-[#475569] select-none shrink-0">
                  zivanahub.com/
                </span>
                <input
                  id="hero-store-handle"
                  type="text"
                  value={storeHandle}
                  onChange={(e) => setStoreHandle(e.target.value)}
                  placeholder="your-studio"
                  aria-label="Claim your storefront handle"
                  className="w-full bg-transparent outline-none font-mono text-xs sm:text-[13px] font-extrabold text-[#001F3F] placeholder:text-[#525D73]"
                />
              </div>
              <button
                type="submit"
                className="ed-btn-teal justify-center whitespace-nowrap cursor-pointer border-0"
                style={{ padding: '12px 20px', fontSize: 13.5 }}
              >
                Claim Free Link <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-bold text-xs sm:text-sm transition"
              >
                Preview Live Dashboard
              </Link>
              <a
                href="https://play.google.com/store/apps/details?id=com.kingmindtech.zivanahub"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0B1628]/90 hover:bg-[#0B1628] border border-white/25 text-white font-bold text-xs sm:text-sm transition shadow-lg"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.436V3.25c0-.56.23-1.067.609-1.436zM15.208 13.416l2.633 2.633-11.21 6.382 8.577-9.015zm3.743-2.13c.73.415.73 1.463 0 1.878l-1.91 1.087-2.838-2.838 2.838-2.838 1.91 1.087v1.624zm-12.32-9.717l11.21 6.382-2.633 2.633-8.577-9.015z" />
                </svg>
                <span>Get it on Google Play</span>
              </a>
              <a
                href="#editorial-studio"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-bold text-white/90 hover:text-white underline underline-offset-4 transition"
              >
                See live storefront &darr;
              </a>
            </div>

            <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#5EEAD4]" /> Free to launch (₦0/mo)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#5EEAD4]" /> Multi-currency (NGN, USD, GHS, KES)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#5EEAD4]" /> Automated T+1 bank payouts
              </span>
            </div>
          </div>

          {/* Floating Live Creator Activity Toast (Bottom-Right on Desktop) */}
          <div className="hidden lg:block absolute right-6 bottom-10 w-[300px]">
            <div
              key={liveIdx}
              className="ed-toast-in rounded-2xl bg-[#061326]/80 backdrop-blur-xl border border-white/20 p-4 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#5EEAD4]">
                  <span className="h-2 w-2 rounded-full bg-[#14B8A6] animate-pulse" />
                  {activeLive.tag}
                </span>
                <div className="flex items-center gap-0">
                  {HERO_LIVE_EVENTS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show live event ${idx + 1}`}
                      onClick={() => setLiveIdx(idx)}
                      className="min-w-[24px] min-h-[24px] flex items-center justify-center cursor-pointer border-0 bg-transparent p-0"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all ${idx === liveIdx ? 'w-4 bg-[#F5C542]' : 'w-1.5 bg-white/40'
                          }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center font-extrabold text-base text-[#061326] shrink-0"
                  style={{ background: activeLive.accent }}
                >
                  {activeLive.symbol}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-white truncate">
                    {activeLive.title}
                  </p>
                  <p className="text-[11px] text-white/75 truncate">{activeLive.sub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Smooth Infinite Trust Marquee ───────────────────────────────── */}
      <div className="ed-marquee" aria-label="Supported payment rails and creator tools">
        <div className="ed-marquee-track">
          {[...TRUST_MARQUEE_ITEMS, ...TRUST_MARQUEE_ITEMS].map((item, i) => (
            <span key={`${item}-${i}`} className="ed-marquee-item">
              <span className="ed-marquee-dot" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ── Editorial Craft Storefront Preview (ZivanaClean Pattern) ────── */}
      <section
        id="editorial-studio"
        className="ed-hero"
        onClick={() => megaOpen && setMegaOpen(null)}
      >
        <div className="ed-wrap ed-hero-grid">
          <div>
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Creator Studio</span>
              <span>NGN &middot; USD &middot; GHS &middot; KES &middot; Global Cards &rarr;</span>
            </div>

            <h2
              className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.05] mb-5"
              style={{ fontSize: 'clamp(34px, 4.3vw, 52px)' }}
            >
              Sell digital products, courses &amp; communities.{' '}
              <span className="ed-hero-accent">On autopilot.</span>
            </h2>

            <p className="ed-hero-sub">
              <b>ZivanaHub</b> combines an effortless digital storefront with automated file
              delivery, Telegram/WhatsApp community bots, affiliates, and T+1 bank payouts — built
              for African and global creators.
            </p>

            <div className="ed-hero-ctas">
              <Link href="/signup" className="ed-btn-ink lg">
                Start selling for free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/dashboard" className="ed-btn-paper">
                Preview Live Dashboard
              </Link>
            </div>

            <div className="ed-hero-foot">
              Free to launch &middot; Instant file &amp; Telegram delivery &middot; Automated T+1
              bank payouts
            </div>
          </div>

          {/* Right Polaroid Live Creator Storefront Card */}
          <div className="ed-polaroid-wrap">
            <div className="ed-polaroid">
              <div className="ed-tape" />
              <div className="ed-seal overflow-hidden p-0">
                <img
                  src="/images/zivanahub-icon.webp"
                  alt="ZivanaHub Seal"
                  width={74}
                  height={74}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Live Storefront Earnings Preview inside Polaroid */}
              <div className="rounded-xl bg-[#001F3F] text-white p-5 border border-[#0B335C]">
                <div className="flex items-center justify-between text-[11px] text-white/80 mb-3">
                  <span className="font-mono truncate">solaris-ui.zivanahub.com</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#2A9D8F]/25 text-[#5EEAD4] font-bold shrink-0">
                    Live Store
                  </span>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-4">
                  <p className="text-[11px] text-white/80">Net Store Earnings (NGN)</p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono">
                      ₦191,900.00
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#2A9D8F]/30 text-[#7AE5D8] text-[11px] font-bold">
                      +21.6%
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#14B8A6] to-[#F5B82E]" />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[10.5px] text-white/80">Fulfilment</p>
                    <p className="mt-0.5 text-sm font-bold font-mono">100% Auto</p>
                    <p className="text-[10px] text-white/80">Files &amp; Telegram</p>
                  </div>
                  <div className="rounded-xl bg-white/10 border border-white/10 p-3">
                    <p className="text-[10.5px] text-white/80">Bank Payouts</p>
                    <p className="mt-0.5 text-sm font-bold font-mono">T+1 Settled</p>
                    <p className="text-[10px] text-white/80">Moniepoint · GTB · Wise</p>
                  </div>
                </div>
              </div>

              <div className="ed-polaroid-cap">
                <span className="ed-hand">auto-payouts &middot; zero wahala</span>
                <span className="ed-polaroid-pill">MULTI-CURRENCY</span>
              </div>
            </div>

            {/* Tilted Mini-Polaroid Live Sale Toast */}
            <div className="ed-mini-polaroid">
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-lg bg-[#E6F8F5] text-[#0F766E] flex items-center justify-center text-sm font-bold">
                  ₦
                </span>
                <div className="leading-tight">
                  <b className="block text-[11.5px] text-[#141D38]">New Sale · ₦25,000</b>
                  <span className="block text-[10px] text-[#475569]">
                    UI Kit delivered in 2s
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Editorial Metrics Trust Strip ───────────────────────────────── */}
      <section className="border-y border-[#E8E1D2] bg-[#F3EFE6]/80 py-7">
        <div className="ed-wrap grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: '₦0', label: 'Free to launch your storefront' },
            { value: 'Multi-Currency', label: 'NGN, USD, GHS, KES & global cards' },
            { value: 'T+1', label: 'Automated bank settlements' },
            { value: 'Instant', label: 'Encrypted file & bot delivery' },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#141D38] tracking-tight">
                {stat.value}
              </span>
              <span className="mt-0.5 text-xs font-semibold text-[#525D73]">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Sell It From One Link — Live 2×2 Storefront Showcase ────────── */}
      <section className="ed-sec" style={{ paddingTop: 64, paddingBottom: 56 }}>
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E6DEC8] shadow-xs text-xs font-semibold text-[#475569] mb-6">
              <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
              Creator commerce, without the friction
            </div>

            <h2
              className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.03] mb-5"
              style={{ fontSize: 'clamp(40px, 4.8vw, 60px)' }}
            >
              Sell it from
              <br />
              one <span className="text-[#0F766E] italic">link.</span>
            </h2>

            <p className="text-base sm:text-[17px] text-[#525D73] leading-relaxed mb-7">
              The storefront for your{' '}
              <span
                key={formatIdx}
                className="inline-block font-extrabold text-[#0F766E] ed-toast-in"
              >
                {ROTATING_FORMATS[formatIdx]}
              </span>
              . Launch a shop in minutes, get paid in NGN, USD, GHS &amp; KES, and keep every
              customer yours.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-8">
              <Link href="/signup" className="ed-btn-teal" style={{ borderRadius: 999 }}>
                Start selling free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="ed-btn-paper"
                style={{ borderRadius: 999, padding: '12px 22px' }}
              >
                Open the dashboard
              </Link>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex -space-x-2">
                <span className="h-9 w-9 rounded-full bg-[#0F766E] text-white text-xs font-extrabold flex items-center justify-center ring-2 ring-[#FAF8F3]">
                  AO
                </span>
                <span className="h-9 w-9 rounded-full bg-[#F5B82E] text-[#141D38] text-xs font-extrabold flex items-center justify-center ring-2 ring-[#FAF8F3]">
                  TA
                </span>
                <span className="h-9 w-9 rounded-full bg-[#001F3F] text-white text-xs font-extrabold flex items-center justify-center ring-2 ring-[#FAF8F3]">
                  KM
                </span>
              </div>
              <div className="text-xs leading-snug">
                <b className="block text-[#141D38] font-extrabold">
                  Built for African &amp; global creators
                </b>
                <span className="text-[#475569]">
                  No monthly fee &middot; 5% per sale &middot; T+1 bank payouts
                </span>
              </div>
            </div>
          </div>

          {/* Right Live 2×2 Storefront Browser Frame */}
          <div className="lg:col-span-7 relative pb-8 sm:pb-6 sm:pr-4">
            <div className="rounded-[26px] bg-white border border-[#E6DEC8] shadow-[0_24px_60px_rgba(20,29,56,0.1)] p-3.5 sm:p-5 relative">
              {/* Browser Top Bar */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#EFEAE0]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2D9C6]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2D9C6]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E2D9C6]" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FAF8F3] border border-[#EAE2D2] text-[11px] font-mono font-semibold text-[#525D73]">
                  <Lock className="h-3 w-3 text-[#0F766E]" />
                  zivanahub.com/ayo.studio
                </div>
                <div className="w-8" />
              </div>

              {/* Store Profile Row */}
              <div className="flex items-center gap-3 mb-4">
                <span className="h-10 w-10 rounded-full bg-[#0F766E] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                  AO
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <b className="text-sm font-extrabold text-[#141D38]">Ayo Studio</b>
                    <span className="h-4 w-4 rounded-full bg-[#E6F8F5] text-[#0F766E] flex items-center justify-center">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">
                    Brand kits &amp; design courses for founders
                  </p>
                </div>
              </div>

              {/* 2×2 Product Grid */}
              <div className="grid grid-cols-2 gap-3.5">
                {/* Card 1: Ebook */}
                <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F3]/60 p-2.5">
                  <div className="h-28 sm:h-32 rounded-xl bg-gradient-to-br from-[#D8E2DC] to-[#C4D3CB] flex items-center justify-center mb-2.5">
                    {/* Tactile Book Mockup */}
                    <div className="w-16 h-22 rounded-r-md rounded-l-xs bg-[#0E4D45] shadow-[6px_8px_16px_rgba(0,0,0,0.22)] border-l-4 border-[#08332D] flex items-center justify-center relative">
                      <span className="h-4 w-4 rounded-full bg-[#F5C542]/90" />
                    </div>
                  </div>
                  <b className="block text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                    Brand Voice Playbook
                  </b>
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span className="text-[#475569]">Ebook</span>
                    <b className="font-mono text-[#141D38]">₦24,000</b>
                  </div>
                </div>

                {/* Card 2: Course */}
                <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F3]/60 p-2.5">
                  <div className="h-28 sm:h-32 rounded-xl bg-gradient-to-br from-[#D8E2DC] to-[#C9D6CF] flex items-center justify-center mb-2.5">
                    {/* Tactile Laptop Mockup */}
                    <div className="flex flex-col items-center">
                      <div className="w-24 h-15 rounded-t-lg bg-[#141D38] p-1.5 shadow-md border border-slate-600">
                        <div className="w-full h-full rounded bg-[#FAF8F3] p-1.5 flex flex-col justify-between">
                          <div className="h-1.5 w-10 rounded bg-[#0F766E]" />
                          <div className="grid grid-cols-3 gap-1">
                            <div className="h-4 rounded bg-[#001F3F]/20" />
                            <div className="h-4 rounded bg-[#F5B82E]/50" />
                            <div className="h-4 rounded bg-[#0F766E]/30" />
                          </div>
                        </div>
                      </div>
                      <div className="w-28 h-2 rounded-b-md bg-[#94A3B8] shadow" />
                    </div>
                  </div>
                  <b className="block text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                    Logo Systems 101
                  </b>
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span className="text-[#475569]">Course</span>
                    <b className="font-mono text-[#141D38]">₦45,000</b>
                  </div>
                </div>

                {/* Card 3: Template Vault */}
                <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F3]/60 p-2.5">
                  <div className="h-28 sm:h-32 rounded-xl bg-gradient-to-br from-[#DCE4DF] to-[#CBD6D0] flex items-center justify-center mb-2.5">
                    {/* Fanned Swatch Cards */}
                    <div className="relative w-24 h-16 flex items-center justify-center">
                      <span className="absolute w-10 h-14 rounded-md bg-[#0E4D45] -rotate-24 -translate-x-4 shadow" />
                      <span className="absolute w-10 h-14 rounded-md bg-[#D97736] -rotate-10 -translate-x-1 shadow" />
                      <span className="absolute w-10 h-14 rounded-md bg-[#14B8A6] rotate-6 translate-x-2 shadow" />
                      <span className="absolute w-10 h-14 rounded-md bg-[#FAF8F3] rotate-18 translate-x-5 shadow-md border border-[#E6DEC8]" />
                    </div>
                  </div>
                  <b className="block text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                    Template Vault
                  </b>
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span className="text-[#475569]">Bundle</span>
                    <b className="font-mono text-[#141D38]">₦18,000</b>
                  </div>
                </div>

                {/* Card 4: Ticket */}
                <div className="rounded-2xl border border-[#EFEAE0] bg-[#FAF8F3]/60 p-2.5">
                  <div className="h-28 sm:h-32 rounded-xl bg-gradient-to-br from-[#D8E2DC] to-[#C4D3CB] flex items-center justify-center mb-2.5">
                    {/* Angled Ticket Pass */}
                    <div className="w-26 h-12 rounded-md bg-[#0E4D45] -rotate-12 shadow-lg flex items-center justify-between px-2.5 border border-white/10">
                      <div className="space-y-1">
                        <span className="block h-1.5 w-10 rounded bg-white/80" />
                        <span className="block h-1 w-6 rounded bg-white/40" />
                      </div>
                      <span className="h-full w-1.5 bg-[#F5B82E]" />
                    </div>
                  </div>
                  <b className="block text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                    Lagos Design Week
                  </b>
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span className="text-[#475569]">Ticket</span>
                    <b className="font-mono text-[#141D38]">₦20,000</b>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Top-Right New Sale Toast */}
            <div className="hidden sm:block absolute -top-2 right-0 w-56 rounded-2xl bg-white border border-[#E6DEC8] shadow-[0_16px_36px_rgba(20,29,56,0.14)] p-3.5 z-10">
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#0F766E] mb-1">
                <span className="h-4 w-4 rounded-full bg-[#E6F8F5] flex items-center justify-center">
                  <Check className="h-2.5 w-2.5" />
                </span>
                New sale
              </div>
              <p className="text-xs font-extrabold text-[#141D38]">Brand Voice Playbook</p>
              <div className="mt-1 flex items-baseline justify-between">
                <b className="font-mono text-sm font-extrabold text-[#001F3F]">+₦24,000</b>
                <span className="text-[10px] text-[#525D73]">just now</span>
              </div>
            </div>

            {/* Floating Bottom-Left Dark Payout Card */}
            <div className="hidden sm:block absolute -bottom-5 -left-8 w-56 rounded-2xl bg-[#0B1628] text-white border border-white/10 shadow-[0_18px_40px_rgba(0,31,63,0.28)] p-4 z-10">
              <span className="block text-[10.5px] text-slate-300 font-semibold">Next payout</span>
              <p className="mt-0.5 text-xl font-extrabold font-mono text-white">₦1,240,500</p>
              <span className="block mt-1 text-[10.5px] text-slate-400">
                Tomorrow &middot; GTBank •••• 4412
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Crisp Bordered Format Ticker Line (Before Section 01) ───────── */}
      <div className="ed-marquee-light" aria-label="Digital product formats">
        <div className="ed-marquee-track">
          {[...FORMAT_TICKER_ITEMS, ...FORMAT_TICKER_ITEMS].map((item, i) => (
            <span key={`${item}-${i}`} className="ed-marquee-light-item">
              <span className="ed-marquee-light-dot" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ── 01 · Clothesline Strip: Everything Creators Sell ────────────── */}
      <section className="ed-sec" style={{ paddingTop: 52 }}>
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">01 &middot; EVERY FORMAT COVERED</span>
              <h2 className="ed-h2">
                Built for <em>digital products, courses &amp; communities.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              Stop duct-taping payment links, Google Drive folders, and manual WhatsApp groups —
              run everything cleanly from one studio.
            </p>
          </div>

          <div className="ed-line-wrap">
            <svg
              className="ed-line-svg"
              viewBox="0 0 1200 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,12 Q300,32 600,16 T1200,14"
                fill="none"
                stroke="#D6CCB8"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>

            <div className="ed-pegs">
              {CLOTHESLINE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.title} href={item.href} className="ed-peg-card">
                    <span className="ed-peg-pin" />
                    <div className="ed-peg-ic" style={{ background: item.tint, color: item.color }}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <b>{item.title}</b>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 01B · Four Ways to Get Paid (Interactive Checkout Showcase) ─── */}
      <section className="ed-sec sand">
        <div className="ed-wrap">
          <div className="max-w-2xl mb-7">
            <span className="ed-kicker">WHAT YOU CAN SELL</span>
            <h2 className="ed-h2">
              Four ways to get paid, <em className="teal">one place to run it all.</em>
            </h2>
            <p className="mt-3 text-[15px] text-[#525D73] leading-relaxed">
              Pick a format, add your thing, share the link. ZivanaHub handles checkout, delivery,
              and receipts so you never chase a payment again.
            </p>
          </div>

          {/* Format Pill Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {(Object.keys(FOUR_WAYS_TABS) as Array<keyof typeof FOUR_WAYS_TABS>).map((key) => {
              const active = sellWay === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSellWay(key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-extrabold transition cursor-pointer border ${active
                    ? 'bg-[#001F3F] text-white border-[#001F3F] shadow-sm'
                    : 'bg-white text-[#475569] border-[#E2D9C6] hover:border-[#0D9488] hover:text-[#141D38]'
                    }`}
                >
                  {FOUR_WAYS_TABS[key].tabLabel}
                </button>
              );
            })}
          </div>

          {/* Split Checkout Preview Panel */}
          {(() => {
            const way = FOUR_WAYS_TABS[sellWay];
            return (
              <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 sm:p-9 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6">
                  <span className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#0F766E]">
                    {way.kicker}
                  </span>
                  <h3 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#141D38] mt-2 leading-tight">
                    {way.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#525D73] leading-relaxed">{way.desc}</p>

                  <ul className="mt-6 space-y-2.5 text-[13.5px] font-medium text-[#141D38]">
                    {way.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span className="h-5 w-5 rounded-full bg-[#E6F8F5] text-[#0F766E] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right Live Interactive Product Checkout Card */}
                <div className="lg:col-span-6">
                  <div className="rounded-2xl border border-[#EAE2D2] bg-[#FAF8F3] p-5 sm:p-6 shadow-md">
                    <div className="flex items-start gap-4">
                      <div
                        className="h-20 w-20 rounded-xl shrink-0 flex items-center justify-center text-white font-extrabold text-xl shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${way.cardAccent}, #001F3F)`,
                        }}
                      >
                        Z
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base font-extrabold text-[#141D38] leading-snug">
                          {way.cardTitle}
                        </h4>
                        <p className="text-xs text-[#475569] mt-1">{way.cardMeta}</p>
                        <p className="mt-3 text-2xl font-extrabold font-mono text-[#001F3F]">
                          {way.cardPrice}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/signup"
                      className="mt-5 block w-full text-center py-3 rounded-xl text-sm font-extrabold text-white transition shadow-sm hover:opacity-95"
                      style={{ background: way.cardAccent }}
                    >
                      {way.cardCta} &rarr;
                    </Link>

                    <div className="mt-4 pt-3 border-t border-[#E6DEC8] flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                      <span className="inline-flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5 text-[#0F766E]" />
                        {way.cardLeftFoot}
                      </span>
                      <span>{way.cardRightFoot}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── 02 · Dark Band: Live Before Your Coffee Goes Cold ───────────── */}
      <section className="py-20 bg-[#0B1628] text-white">
        <div className="ed-wrap">
          <div className="max-w-2xl mb-12">
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#5EEAD4] mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
              02 &middot; HOW IT WORKS
            </span>
            <h2 className="ed-serif text-3xl sm:text-5xl font-extrabold text-white leading-[1.08] tracking-[-0.025em]">
              Live before your coffee <span className="italic text-[#F5C542]">goes cold.</span>
            </h2>
            <p className="mt-3.5 text-[15px] text-slate-300 leading-relaxed">
              No theme to configure, no plugins to install, no developer to hire. Three steps and
              you are open for business.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-white/10">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="space-y-3">
                <span className="block text-xs font-mono font-bold text-[#5EEAD4]">
                  Step {item.step}
                </span>
                <h3 className="ed-serif text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-[13.5px] text-slate-300/90 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-white">
              Free to start
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
              No monthly fee on Starter
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
              Average setup time: under 10 minutes
            </span>
          </div>
        </div>
      </section>

      {/* ── 02B · Bento Feature Grid: Everything a Shop Needs ───────────── */}
      <section className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">BUILT FOR GETTING PAID</span>
              <h2 className="ed-h2">
                Everything a shop needs, <em className="teal">without the setup.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              Checkout, delivery, tickets, payouts, and the numbers that tell you what is working —
              already wired together.
            </p>
          </div>

          {/* Top Row: 2 Wide Product-UI Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
            {/* Paid in Local & Global Currencies */}
            <div className="lg:col-span-7 rounded-3xl border border-[#E6DEC8] bg-white p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="ed-serif text-xl sm:text-2xl font-extrabold text-[#141D38]">
                  Paid in local &amp; global currencies
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#525D73] leading-relaxed">
                  Buyers check out in the currency they hold, with the cards, wallets, and bank
                  rails they already use. ZivanaHub settles you in yours.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {BENTO_CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setBentoCurrency(c.code)}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold font-mono cursor-pointer transition border ${bentoCurrency === c.code
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-[#FAF8F3] text-[#3F4A63] border-[#E6DEC8] hover:border-[#0F766E]'
                        }`}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-semibold">
                  {['Visa', 'Mastercard', 'Verve', 'Apple Pay', 'Bank transfer', 'Mobile money'].map(
                    (m) => (
                      <span key={m} className="inline-flex items-center gap-1">
                        <Check className="h-3.5 w-3.5 text-[#0F766E]" /> {m}
                      </span>
                    )
                  )}
                </div>
                <span className="font-mono font-extrabold text-[#001F3F] px-2.5 py-1 rounded-lg bg-[#E6F8F5]">
                  Live price:{' '}
                  {BENTO_CURRENCIES.find((c) => c.code === bentoCurrency)?.sample ?? '₦24,000'}
                </span>
              </div>
            </div>

            {/* Payouts Your Way */}
            <div className="lg:col-span-5 rounded-3xl border border-[#E6DEC8] bg-white p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="ed-serif text-xl sm:text-2xl font-extrabold text-[#141D38]">
                  Payouts your way
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#525D73] leading-relaxed">
                  Withdraw on demand, or let ZivanaHub send it daily, weekly, or monthly to your
                  bank or mobile money wallet.
                </p>
              </div>

              <div className="mt-5 rounded-2xl bg-[#0B1628] text-white p-5 border border-[#1E293B] shadow-md">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5EEAD4]">
                  NEXT PAYOUT
                </span>
                <p className="mt-1 text-3xl font-extrabold font-mono text-white">₦482,500</p>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11.5px] text-slate-300">
                  <span>Tomorrow, 9:00 AM</span>
                  <span className="font-mono text-white/90">GTBank •••• 4412</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Mini-UI Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Courses that stay yours */}
            <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="ed-serif text-lg font-extrabold text-[#141D38]">
                  Courses that stay yours
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] text-[#525D73] leading-relaxed">
                  Stream lessons with DRM protection, offline-safe progress, and a player that just
                  works on any phone.
                </p>
              </div>
              <div className="mt-5 rounded-2xl bg-[#F3EFE6] border border-[#E6DEC8] p-4">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#0F766E] mb-4">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                    Protected stream
                  </span>
                  <span className="font-mono text-[#475569]">14:22</span>
                </div>
                <div className="flex items-center justify-center py-3">
                  <span className="h-11 w-11 rounded-full bg-[#0F766E] text-white flex items-center justify-center shadow-md">
                    <PlayCircle className="h-6 w-6" />
                  </span>
                </div>
                <div className="mt-4 h-1.5 w-full rounded-full bg-[#E2D9C6] overflow-hidden">
                  <div className="h-full w-1/2 rounded-full bg-[#0F766E]" />
                </div>
              </div>
            </div>

            {/* Tickets that scan */}
            <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="ed-serif text-lg font-extrabold text-[#141D38]">
                  Tickets that scan
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] text-[#525D73] leading-relaxed">
                  Every guest gets a QR ticket by email. Check them in from any phone, even when
                  the venue wifi is not cooperating.
                </p>
              </div>
              <div className="mt-5 rounded-2xl bg-[#FAF8F3] border border-[#E6DEC8] p-4 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-[#001F3F] text-white flex items-center justify-center shrink-0">
                  <QrCode className="h-7 w-7 text-[#5EEAD4]" />
                </div>
                <div>
                  <p className="text-xl font-extrabold font-mono text-[#141D38]">148 / 200</p>
                  <p className="text-xs text-[#475569]">checked in at the door</p>
                  <div className="mt-2 h-1.5 w-32 rounded-full bg-[#E6DEC8] overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-[#0F766E]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Affiliates on autopilot */}
            <div className="rounded-3xl border border-[#E6DEC8] bg-white p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="ed-serif text-lg font-extrabold text-[#141D38]">
                  Affiliates on autopilot
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] text-[#525D73] leading-relaxed">
                  Hand partners a link, choose their cut, and let ZivanaHub track clicks, sales,
                  and commissions for you.
                </p>
              </div>
              <div className="mt-5 space-y-2">
                {AFFILIATE_LEDGER.map((row) => (
                  <div
                    key={row.handle}
                    className="rounded-xl bg-[#FAF8F3] border border-[#EAE2D2] px-3.5 py-2.5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <b className="block text-[#141D38] font-mono">{row.handle}</b>
                      <span className="text-[10.5px] text-[#475569]">{row.meta}</span>
                    </div>
                    <span className="font-mono font-extrabold text-[#0F766E]">{row.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 · Interactive Craft Browser Window (Feature Tabs) ────────── */}
      <section id="features" className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">03 &middot; ALL-IN-ONE CREATOR STUDIO</span>
              <h2 className="ed-h2">
                Sell, automate &amp; settle <em className="teal">without friction.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              Switch between Monetization, Growth &amp; Affiliates, and Global Payouts to see
              everything built into your ZivanaHub dashboard.
            </p>
          </div>

          <div className="ed-window">
            <div className="ed-win-bar">
              <div className="flex items-center gap-3">
                <div className="ed-dots">
                  <i style={{ background: '#EF4444' }} />
                  <i style={{ background: '#F59E0B' }} />
                  <i style={{ background: '#10B981' }} />
                </div>
                <span className="ed-win-url">{FEATURE_TABS[activeTab].url}</span>
              </div>

              <div className="ed-win-tabs">
                {(Object.keys(FEATURE_TABS) as Array<keyof typeof FEATURE_TABS>).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`ed-win-tab ${activeTab === key ? 'on' : ''}`}
                  >
                    {FEATURE_TABS[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ed-win-body">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEATURE_TABS[activeTab].items.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="rounded-2xl border border-[#EAE2D2] bg-[#FAF8F3] p-5 hover:border-[#0D9488] hover:bg-white transition flex flex-col gap-3"
                    >
                      <span className="h-11 w-11 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="text-[15.5px] font-extrabold text-[#141D38]">{feat.title}</h3>
                      <p className="text-xs sm:text-[13.5px] text-[#525D73] leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 04 · Real Shops, Built on ZivanaHub (6-Card Gallery) ────────── */}
      <section className="ed-sec sand">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">04 &middot; STOREFRONT GALLERY</span>
              <h2 className="ed-h2">
                {liveShops.length > 0 ? (
                  <>
                    Real shops, built on <em>ZivanaHub.</em>
                  </>
                ) : (
                  <>
                    What you can build on <em>ZivanaHub.</em>
                  </>
                )}
              </h2>
            </div>
            <Link href="/marketplace" className="ed-btn-paper text-xs">
              Explore Marketplace &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Live Creator Shops from PostgreSQL */}
            {liveShops.map((shop) => (
              <Link
                key={shop.handle}
                href={`/${shop.handle}`}
                className="group rounded-2xl border border-[#E6DEC8] bg-white p-5 shadow-sm hover:border-[#0D9488] hover:-translate-y-1 transition flex flex-col justify-between"
              >
                <div>
                  <div
                    className="h-40 rounded-xl mb-4 relative overflow-hidden border border-black/5 flex items-end justify-center bg-gradient-to-br from-[#001F3F] via-[#0B335C] to-[#0D9488]"
                    style={
                      shop.coverUrl
                        ? {
                            backgroundImage: `url(${resolveAssetUrl(shop.coverUrl)})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : undefined
                    }
                  >
                    <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white/95 shadow-xs text-[9.5px] font-extrabold tracking-wider text-[#001F3F] uppercase">
                      {shop.topFormat}
                    </span>
                    <span className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E7F5EE]/95 text-[#147A52] text-[9.5px] font-extrabold tracking-wider">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#147A52]" />
                      LIVE SHOP
                    </span>
                    {!shop.coverUrl && (
                      <div className="p-4 text-center">
                        <span className="inline-flex h-12 w-12 rounded-2xl bg-white/15 border border-white/25 text-white text-lg font-extrabold items-center justify-center mb-1.5">
                          {shop.studioName.slice(0, 2).toUpperCase()}
                        </span>
                        <p className="text-[11px] font-mono text-white/80">
                          {shop.handle}.zivanahub.com
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15.5px] font-extrabold text-[#141D38] leading-snug group-hover:text-[#0F766E] transition truncate">
                        {shop.studioName}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] font-mono text-[#475569] truncate">
                        {shop.handle}.zivanahub.com &middot; {shop.productsCount}{' '}
                        {shop.productsCount === 1 ? 'product' : 'products'}
                      </p>
                    </div>
                    <span className="h-8 w-8 rounded-full border border-[#E6DEC8] bg-[#FAF8F3] group-hover:bg-[#001F3F] group-hover:text-white group-hover:border-[#001F3F] flex items-center justify-center text-xs font-bold shrink-0 transition">
                      ↗
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EFEAE0] flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-[#001F3F]">
                    {shop.minPriceNgn > 0 ? `From ${formatMoney(shop.minPriceNgn, 'NGN')}` : 'Free'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#147A52]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {shop.totalSales > 0 ? `${shop.totalSales} sales` : 'Verified Shop'}
                  </span>
                </div>
              </Link>
            ))}

            {/* Format Preview fallback cards for remaining slots */}
            {MARKETPLACE_SAMPLES.slice(0, Math.max(0, 6 - liveShops.length)).map((item) => (
              <Link
                key={item.title}
                href="/signup"
                className="group rounded-2xl border border-[#E6DEC8] bg-white p-5 shadow-sm hover:border-[#0D9488] hover:-translate-y-1 transition flex flex-col justify-between"
              >
                <div>
                  <div
                    className="h-40 rounded-xl mb-4 relative overflow-hidden border border-black/5 p-3 flex items-end justify-center"
                    style={{ background: item.tint }}
                  >
                    <span
                      className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white/95 shadow-xs text-[9.5px] font-extrabold tracking-wider"
                      style={{ color: item.badgeColor }}
                    >
                      {item.format}
                    </span>
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-white/90 text-[#475569] text-[9px] font-bold tracking-wider uppercase">
                      Format Preview
                    </span>

                    {/* Bespoke Mini Editorial Cover Art per Format */}
                    {item.id === 'uikit' && (
                      <div className="flex items-end gap-2 translate-y-2">
                        <div className="w-16 h-24 rounded-t-xl bg-[#001F3F] p-2 shadow-md border border-white/15">
                          <div className="h-1.5 w-7 rounded-full bg-[#5EEAD4] mb-1.5" />
                          <div className="h-5 rounded-md bg-white/15 mb-1.5" />
                          <div className="grid grid-cols-2 gap-1">
                            <div className="h-6 rounded bg-[#F5B82E]/80" />
                            <div className="h-6 rounded bg-[#14B8A6]/80" />
                          </div>
                        </div>
                        <div className="w-20 h-28 rounded-t-xl bg-white p-2.5 shadow-lg border border-[#E2D9C6]">
                          <div className="h-1.5 w-9 rounded-full bg-[#001F3F] mb-2" />
                          <div className="h-7 rounded-md bg-[#E6F8F5] mb-1.5 flex items-center px-1.5">
                            <span className="h-2 w-8 rounded bg-[#0F766E]" />
                          </div>
                          <div className="space-y-1">
                            <div className="h-2 w-full rounded bg-[#F3EFE6]" />
                            <div className="h-2 w-3/4 rounded bg-[#F3EFE6]" />
                          </div>
                        </div>
                      </div>
                    )}

                    {item.id === 'course' && (
                      <div className="w-full max-w-[215px] h-24 rounded-xl bg-[#001F3F] p-3 shadow-lg border border-white/15 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                          </div>
                          <span className="text-[9px] font-mono text-[#5EEAD4]">HD · 14 Lessons</span>
                        </div>
                        <div className="flex items-center justify-center">
                          <span className="h-9 w-9 rounded-full bg-[#F5B82E] text-[#001F3F] flex items-center justify-center shadow">
                            <PlayCircle className="h-5 w-5" />
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                          <div className="h-full w-2/3 rounded-full bg-[#14B8A6]" />
                        </div>
                      </div>
                    )}

                    {item.id === 'community' && (
                      <div className="w-full max-w-[215px] space-y-1.5">
                        <div className="rounded-xl bg-white/95 p-2 shadow-sm border border-[#C7D2FE] flex items-center gap-2">
                          <span className="h-6 w-6 rounded-full bg-[#001F3F] text-white text-[9px] font-extrabold flex items-center justify-center">
                            CO
                          </span>
                          <div className="flex-1 space-y-1">
                            <div className="h-1.5 w-20 rounded bg-[#141D38]/80" />
                            <div className="h-1.5 w-28 rounded bg-[#94A3B8]/50" />
                          </div>
                        </div>
                        <div className="rounded-xl bg-[#001F3F] text-white px-2.5 py-2 shadow-md flex items-center justify-between text-[10px] font-bold">
                          <span className="text-[#5EEAD4]">Bot Auto-Invite</span>
                          <span className="px-1.5 py-0.5 rounded bg-white/15 font-mono">
                            +1,240
                          </span>
                        </div>
                      </div>
                    )}

                    {item.id === 'booking' && (
                      <div className="w-full max-w-[210px] rounded-xl bg-white p-2.5 shadow-md border border-[#BBF7D0]">
                        <div className="flex items-center justify-between text-[9.5px] font-extrabold text-[#141D38] mb-2">
                          <span>Thu · 1:1 Slot</span>
                          <span className="text-[#0F766E]">Confirmed</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[9px] font-mono font-bold text-center">
                          <span className="py-1 rounded bg-[#F3EFE6] text-[#475569]">10:00</span>
                          <span className="py-1 rounded bg-[#001F3F] text-white">14:00</span>
                          <span className="py-1 rounded bg-[#F3EFE6] text-[#475569]">16:30</span>
                        </div>
                      </div>
                    )}

                    {item.id === 'events' && (
                      <div className="w-full max-w-[210px] rounded-xl bg-[#001F3F] text-white p-3 shadow-lg border border-white/15 flex items-center justify-between">
                        <div>
                          <span className="block text-[9px] font-extrabold tracking-widest text-[#F5C542]">
                            VIP ACCESS PASS
                          </span>
                          <span className="block text-xs font-extrabold mt-0.5">
                            Lagos Design Week
                          </span>
                          <span className="block text-[9.5px] text-white/80 mt-0.5">
                            Sat · Landmark Centre
                          </span>
                        </div>
                        <span className="h-10 w-10 rounded-lg bg-white text-[#001F3F] flex items-center justify-center shrink-0">
                          <QrCode className="h-6 w-6" />
                        </span>
                      </div>
                    )}

                    {item.id === 'audio' && (
                      <div className="w-full max-w-[210px] rounded-xl bg-white p-3 shadow-md border border-[#FED7AA]">
                        <div className="flex items-center justify-between text-[10px] font-extrabold text-[#141D38] mb-2">
                          <span>Afro-LoFi Drum Pack</span>
                          <span className="font-mono text-[#C2410C]">WAV · 24-bit</span>
                        </div>
                        <div className="flex items-end gap-1 h-9">
                          {[35, 65, 90, 50, 80, 100, 60, 45, 85, 70, 40, 75, 55, 90, 45].map(
                            (h, idx) => (
                              <span
                                key={idx}
                                className="flex-1 rounded-full"
                                style={{
                                  height: `${h}%`,
                                  background: idx < 9 ? '#0D9488' : '#E2D9C6',
                                }}
                              />
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15.5px] font-extrabold text-[#141D38] leading-snug group-hover:text-[#0F766E] transition">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] font-mono text-[#475569] truncate">
                        {item.handle}
                      </p>
                    </div>
                    <span className="h-8 w-8 rounded-full border border-[#E6DEC8] bg-[#FAF8F3] group-hover:bg-[#001F3F] group-hover:text-white group-hover:border-[#001F3F] flex items-center justify-center text-xs font-bold shrink-0 transition">
                      ↗
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#EFEAE0] flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold text-[#001F3F]">
                    {item.price}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569]">
                    Launch this format &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-7 text-center text-xs font-medium text-[#475569]">
            Your storefront is yours: your handle, your colours, your customer list — and your own
            custom domain on Pro Studio.
          </p>
        </div>
      </section>

      {/* ── 05 · Automations Split Section ──────────────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap ed-roles-grid">
          <div>
            <span className="ed-kicker">05 &middot; BUILT-IN AUTOMATIONS</span>
            <h2 className="ed-h2">
              Workflows that deliver <em className="teal">while you sleep.</em>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#525D73]">
              Focus on creating your next course, template, or cohort. ZivanaHub handles encrypted
              downloads, Telegram bot invites, cart recovery emails, and bank settlements
              automatically.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/connected-tools" className="ed-btn-ink lg">
                Explore Integrations &rarr;
              </Link>
              <Link href="/products/new" className="ed-btn-paper">
                Create a Product
              </Link>
            </div>
          </div>

          <div className="ed-role-cards">
            {AUTOMATION_PILLARS.map((p) => (
              <div key={p.title} className="ed-role-card">
                <div className="ed-role-bar" style={{ background: p.color }} />
                <h3 className="text-[15.5px] font-extrabold text-[#141D38] mb-1.5">{p.title}</h3>
                <p className="text-[13.5px] text-[#525D73] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 06 · Original Craft Editorial Payout Simulator (Warm Sand) ─── */}
      <section className="ed-sec sand">
        <div className="ed-wrap space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Interactive Scenario Builder */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="ed-kicker">06 &middot; PAYOUT SIMULATOR</span>
                <h2 className="ed-h2">
                  Model your next <em className="teal">launch.</em>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#525D73] max-w-xl">
                  Choose a format, set your price and audience size, and preview your real T+1 bank
                  settlement across NGN, USD, GHS &amp; KES.
                </p>
              </div>

              {/* Format Chips */}
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E586E] mb-2.5">
                  Product format
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Course', 'Ebook', 'UI Kit', 'Template', 'Community', 'Coaching', 'Ticket'].map(
                    (fmt) => {
                      const active = calcProduct === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setCalcProduct(fmt)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer transition border ${
                            active
                              ? 'bg-[#001F3F] text-white border-[#001F3F]'
                              : 'bg-white text-[#3F4A63] border-[#DDD5C5] hover:border-[#0F766E] hover:text-[#141D38]'
                          }`}
                        >
                          {fmt}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Currency & Price / Buyers Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="sim-price"
                      className="text-xs font-extrabold text-[#141D38]"
                    >
                      Price per {calcProduct.toLowerCase()}
                    </label>
                    <div className="inline-flex rounded-lg bg-[#F3EFE6] p-0.5 border border-[#E6DEC8]">
                      {(['NGN', 'USD', 'GHS', 'KES'] as const).map((cur) => (
                        <button
                          key={cur}
                          type="button"
                          onClick={() => switchCalcCurrency(cur)}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-mono font-extrabold cursor-pointer transition border-0 ${
                            calcCurrency === cur
                              ? 'bg-[#001F3F] text-white'
                              : 'bg-transparent text-[#475569] hover:text-[#141D38]'
                          }`}
                        >
                          {cur}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DDD5C5] focus-within:border-[#0F766E]">
                    <span className="font-mono font-extrabold text-[#0F766E] text-sm mr-1.5 select-none">
                      {activeCalcCur.symbol}
                    </span>
                    <input
                      id="sim-price"
                      type="number"
                      min={0}
                      step={activeCalcCur.step}
                      value={calcPrice}
                      onChange={(e) => setCalcPrice(Number(e.target.value))}
                      aria-label={`Price per ${calcProduct} in ${calcCurrency}`}
                      className="w-full bg-transparent outline-none font-mono font-extrabold text-[#141D38] text-base"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="sim-buyers"
                      className="text-xs font-extrabold text-[#141D38]"
                    >
                      Buyers per month
                    </label>
                    <div className="inline-flex gap-1">
                      {[15, 50, 100, 250].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setCalcBuyers(preset)}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-mono font-bold cursor-pointer transition border ${
                            calcBuyers === preset
                              ? 'bg-[#E6F8F5] text-[#0F766E] border-[#99F6E4]'
                              : 'bg-[#FAF8F3] text-[#475569] border-[#E6DEC8] hover:border-[#0F766E]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="sim-buyers"
                    type="number"
                    min={1}
                    max={100000}
                    value={calcBuyers}
                    onChange={(e) => setCalcBuyers(Number(e.target.value))}
                    aria-label="Buyers per month"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#DDD5C5] focus:border-[#0F766E] focus:outline-none font-mono font-extrabold text-[#141D38] text-base"
                  />
                </div>
              </div>

              {/* Real Plan Fee Tier Selector */}
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-[#141D38]">Compare plan fee rates</p>
                  <p className="text-[11.5px] text-[#475569]">
                    Actual ZivanaHub platform fee per sale (before payment processing).
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-[#F3EFE6] p-1 border border-[#E6DEC8] shrink-0">
                  {(['starter', 'pro', 'turbo'] as const).map((tier) => {
                    const info = CALC_PLAN_DEFAULTS[tier];
                    const active = calcPlan === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setCalcPlan(tier)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition border-0 whitespace-nowrap ${
                          active
                            ? 'bg-[#001F3F] text-white shadow-xs'
                            : 'bg-transparent text-[#475569] hover:text-[#141D38]'
                        }`}
                      >
                        {info.label} &middot; {info.feePct}%
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Tactile T+1 Settlement Statement Card */}
            <div className="lg:col-span-5">
              <div
                className="rounded-3xl p-6 sm:p-7 text-white border border-[#0B335C] shadow-2xl space-y-6"
                style={{
                  background:
                    'radial-gradient(80% 80% at 90% 10%, rgba(20, 184, 166, 0.22) 0%, transparent 65%), #0B1628',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-300">
                    <Calculator className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    Monthly Settlement
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#14B8A6]/20 border border-[#5EEAD4]/35 text-[#5EEAD4] text-[10.5px] font-extrabold">
                    T+1 Bank Payout
                  </span>
                </div>

                <div>
                  <p className="text-xs text-slate-300">Estimated take-home ({activeCalcPlan.label})</p>
                  <p className="mt-1.5 text-4xl sm:text-[42px] font-extrabold font-mono tracking-tight text-white leading-none">
                    {fmtCalc(netMonthly)}
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    Projected annual net:{' '}
                    <b className="font-mono text-[#F5C542]">{fmtCalc(netYearly)} / yr</b>
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/12 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      Gross sales ({safeBuyers.toLocaleString()} &times; {fmtCalc(safePrice)})
                    </span>
                    <span className="font-mono font-bold text-white">
                      {fmtCalc(grossMonthly)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-300">
                      ZivanaHub fee ({activeCalcPlan.label} &middot; {activeCalcPlan.feePct}%)
                    </span>
                    <span className="font-mono font-bold text-[#FDA4AF]">
                      &minus;{fmtCalc(platformFeeMonthly)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/12">
                    <span className="font-bold text-white">Paid to your bank</span>
                    <span className="font-mono font-extrabold text-[#5EEAD4] text-sm">
                      {fmtCalc(netMonthly)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/signup"
                  className="ed-btn-teal w-full justify-center"
                >
                  Launch your storefront <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Payment Rails Strip */}
          <div className="pt-6 border-t border-[#E6DEC8] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#4E586E] uppercase tracking-wider">
              Checkout rails supported via Paystack
            </span>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_RAILS.map((rail) => (
                <span
                  key={rail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-semibold text-[#141D38]"
                >
                  <CreditCard className="h-3.5 w-3.5 text-[#0F766E]" />
                  {rail}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 07 · From Manual Juggling to Autopilot (Original ZivanaHub Flow) */}
      <section className="ed-sec">
        <div className="ed-wrap space-y-10">
          {/* Replaced Stack Grid */}
          <div>
            <div className="ed-sec-top" style={{ marginBottom: 24 }}>
              <div>
                <span className="ed-kicker">07 &middot; ONE STUDIO, ZERO MANUAL WORK</span>
                <h2 className="ed-h2">
                  From manual juggling <em>to autopilot.</em>
                </h2>
              </div>
              <p className="ed-sec-aside">
                Replace six disconnected apps, transfer screenshots, and late-night DM replies with
                one verified storefront workflow.
              </p>
            </div>

            <div
              className="rounded-3xl p-5 sm:p-8 lg:p-10 shadow-xl border border-[#0B335C]"
              style={{
                background:
                  'radial-gradient(65% 85% at 88% 15%, rgba(20, 184, 166, 0.22) 0%, transparent 65%), linear-gradient(135deg, #001F3F 0%, #0A2E7A 100%)',
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {[
                  {
                    icon: Building2,
                    tint: '#1E3A8A',
                    iconColor: '#93C5FD',
                    title: 'Bank transfer',
                    desc: 'Buyer sends a transfer screenshot',
                    badge: 'Manually confirming payments',
                    tilt: 'lg:-rotate-1',
                  },
                  {
                    icon: Link2,
                    tint: '#0F766E',
                    iconColor: '#5EEAD4',
                    title: 'Link-in-bio page',
                    desc: 'Ten confusing link clicks',
                    badge: 'Buyers drop off',
                    tilt: 'lg:rotate-1',
                  },
                  {
                    icon: HardDrive,
                    tint: '#B45309',
                    iconColor: '#FCD34D',
                    title: 'Google Drive',
                    desc: 'Email the file after payment',
                    badge: 'Links get shared',
                    tilt: 'lg:-rotate-1',
                  },
                  {
                    icon: Table2,
                    tint: '#166534',
                    iconColor: '#86EFAC',
                    title: 'Spreadsheet',
                    desc: 'Track every order manually',
                    badge: 'Orders slip through',
                    tilt: 'lg:rotate-1',
                  },
                  {
                    icon: MessageCircle,
                    tint: '#9D174D',
                    iconColor: '#F9A8D4',
                    title: 'Instagram DMs',
                    desc: "Answer 'how do I pay?' all day",
                    badge: 'Hours lost daily',
                    tilt: 'lg:-rotate-1',
                  },
                  {
                    icon: Send,
                    tint: '#065F46',
                    iconColor: '#6EE7B7',
                    title: 'WhatsApp broadcast',
                    desc: 'Names typed into a group chat',
                    badge: 'No check-in, no proof',
                    tilt: 'lg:rotate-1',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className={`rounded-2xl bg-[#071225] border border-white/12 p-5 shadow-lg transition-transform hover:rotate-0 hover:-translate-y-0.5 ${item.tilt}`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: item.tint, color: item.iconColor }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[14.5px] font-extrabold text-white leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-300 mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      <div className="mt-3.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#7F1D1D]/70 border border-[#F87171]/35 text-[#FECACA] text-[11px] font-bold">
                          {item.badge}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-7 text-center text-sm sm:text-base font-extrabold text-white tracking-tight">
                Stop stitching six separate apps together for every sale.
              </p>
            </div>
          </div>

          {/* Automated 3-Step Flow */}
          <div className="space-y-5">
            <h3 className="ed-serif text-2xl sm:text-4xl font-extrabold text-[#141D38] tracking-[-0.025em]">
              One automated flow <span className="italic text-[#0F766E]">in ZivanaHub.</span>
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5 relative items-stretch">
              {/* Step 1: Payment */}
              <div className="rounded-3xl bg-white border border-[#E6DEC8] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 relative">
                <div className="space-y-4">
                  <p className="text-[15px] font-extrabold text-[#141D38]">
                    Customers pay in their currency
                  </p>
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#EAE2D2] p-3.5 flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-extrabold flex items-center justify-center shrink-0">
                      AD
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                        Ada bought Creator Playbook
                      </p>
                      <p className="text-[11.5px] text-[#475569]">
                        <span className="font-mono font-bold text-[#0F766E]">₦24,000</span>{' '}
                        &middot; paid via Paystack
                      </p>
                    </div>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E6F8F5] border border-[#B8EAE2] text-[#0F766E] text-xs font-bold">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Payments are verified automatically</span>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white border border-[#DDD5C5] shadow-md items-center justify-center text-[#001F3F]"
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>

              {/* Step 2: Instant Access */}
              <div className="rounded-3xl bg-[#0B1628] border border-[#0B1628] p-5 sm:p-6 shadow-lg flex flex-col justify-between gap-4 relative text-white">
                <p className="text-[15px] font-extrabold text-white">Gets instant access</p>
                <div className="space-y-2.5">
                  {[
                    {
                      icon: HardDrive,
                      iconBg: '#E0F2FE',
                      iconColor: '#0369A1',
                      title: 'Course & templates',
                      sub: 'Protected library vault',
                    },
                    {
                      icon: FileText,
                      iconBg: '#FEE2E2',
                      iconColor: '#B91C1C',
                      title: 'Playbook guide.pdf',
                      sub: 'Read online or download',
                    },
                    {
                      icon: MessageCircle,
                      iconBg: '#DCFCE7',
                      iconColor: '#15803D',
                      title: 'Creator community',
                      sub: 'Private Telegram / WhatsApp link',
                    },
                  ].map((res) => {
                    const Icon = res.icon;
                    return (
                      <div
                        key={res.title}
                        className="rounded-xl bg-white p-3 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: res.iconBg, color: res.iconColor }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#141D38] truncate">
                              {res.title}
                            </p>
                            <p className="text-[10.5px] text-[#475569] truncate">{res.sub}</p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[10px] font-extrabold shrink-0">
                          Unlocked
                        </span>
                      </div>
                    );
                  })}
                </div>

                <span
                  aria-hidden="true"
                  className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full bg-white border border-[#DDD5C5] shadow-md items-center justify-center text-[#001F3F]"
                >
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>

              {/* Step 3: Welcome Email */}
              <div className="rounded-3xl bg-[#FBF6E9] border border-[#E6DEC8] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
                <p className="text-[15px] font-extrabold text-[#141D38]">
                  Gets your welcome email
                </p>
                <div className="space-y-3">
                  <div className="rounded-2xl bg-white border border-[#E6DEC8] p-3.5 flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full bg-[#E6F8F5] text-[#0F766E] text-xs font-extrabold flex items-center justify-center shrink-0">
                      KM
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-extrabold text-[#141D38] truncate">
                        Kemi from Polaris Studio
                      </p>
                      <p className="text-[11px] text-[#475569]">to Ada &middot; just now</p>
                    </div>
                  </div>
                  <div className="px-1">
                    <p className="text-[13.5px] font-extrabold text-[#141D38]">
                      Welcome to Creator Playbook, Ada
                    </p>
                    <p className="mt-1 text-xs text-[#475569] leading-relaxed">
                      So glad you are here. Open your library to start reading, then say hi in the
                      community.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 08 · Warm Sand Band: Creator Showcase Stories ───────────────── */}
      <section className="ed-sec sand">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">08 &middot; CREATORS ON ZIVANAHUB</span>
              <h2 className="ed-h2">
                Trusted by designers, coaches &amp; <em>community builders.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              From Lagos and Port Harcourt to Accra, Nairobi, and London — turn your expertise into
              predictable income.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CREATOR_STORIES.map((story) => (
              <div
                key={story.name}
                className="rounded-2xl border border-[#E6DEC8] bg-white p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-[10.5px] font-extrabold tracking-[0.12em] uppercase text-[#8F5E08]">
                      {story.kicker}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[11px] font-extrabold font-mono">
                      {story.badge}
                    </span>
                  </div>
                  <p className="text-sm text-[#3F4A63] leading-relaxed">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFEAE0] flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0"
                    style={{ background: story.bg }}
                  >
                    {story.initials}
                  </div>
                  <div>
                    <b className="block text-sm text-[#141D38]">{story.name}</b>
                    <span className="text-xs text-[#475569]">{story.category}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 09 · Transparent Craft Pricing ──────────────────────────────── */}
      <section id="pricing" className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">09 &middot; SIMPLE, CREATOR-FIRST PRICING</span>
              <h2 className="ed-h2">
                Start free. <em>Scale without limits.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              No setup fees and no hidden deductions. Upgrade to Pro Studio only when you’re ready
              for lower fees and automated community bots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(apiPlans.length > 0
              ? apiPlans.map((p, idx) => {
                  const fallback = PRICING_PLANS[idx] || PRICING_PLANS[0];
                  const salesFee = p.salesFeePercent ?? 5;
                  const supportFee = p.fanSupportFeePercent ?? 5;
                  return {
                    name: p.name,
                    price: p.monthlyNgn === 0 ? '₦0' : `₦${Number(p.monthlyNgn).toLocaleString()}`,
                    period: '/month',
                    desc: p.tagline || fallback.desc,
                    highlight: Boolean(p.recommended),
                    cta: p.monthlyNgn === 0 ? 'Start selling' : `Launch ${p.name}`,
                    href: `/signup?plan=${p.key}`,
                    features: [
                      p.maxProducts < 0
                        ? 'Unlimited digital products & e-books'
                        : `Up to ${p.maxProducts} digital products & e-books`,
                      `${salesFee}% transaction fee on sales · ${supportFee}% on Fan Support`,
                      ...fallback.features.slice(2),
                    ],
                  };
                })
              : PRICING_PLANS
            ).map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-7 flex flex-col justify-between transition ${plan.highlight
                  ? 'bg-[#001F3F] text-white shadow-xl border-2 border-[#001F3F]'
                  : 'bg-white text-[#141D38] border border-[#E6DEC8] shadow-sm'
                  }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="ed-serif text-xl font-extrabold">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5B82E] text-[#141D38] text-[10.5px] font-extrabold">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold font-mono">{plan.price}</span>
                    <span
                      className={`text-xs ${plan.highlight ? 'text-white/80' : 'text-[#475569]'}`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <p
                    className={`mt-2.5 text-xs leading-relaxed ${plan.highlight ? 'text-white/75' : 'text-[#525D73]'
                      }`}
                  >
                    {plan.desc}
                  </p>

                  <ul className="mt-6 space-y-2.5 text-xs">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${plan.highlight ? 'text-[#5EEAD4]' : 'text-[#0F766E]'
                            }`}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.href}
                  className={`mt-8 block text-center py-3 rounded-xl text-xs font-extrabold transition ${plan.highlight
                    ? 'bg-[#0F766E] text-white hover:bg-[#0B5F59]'
                    : 'bg-[#001F3F] text-white hover:bg-[#0B335C]'
                    }`}
                >
                  {plan.cta} &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 10 · Frequently Asked Questions (Warm Sand) ─────────────────── */}
      <section id="faq" className="ed-sec sand">
        <div className="ed-wrap">
          <div className="ed-sec-top">
            <div>
              <span className="ed-kicker">10 &middot; QUESTIONS &amp; ANSWERS</span>
              <h2 className="ed-h2">
                Everything you need to know <em className="teal">before launching.</em>
              </h2>
            </div>
            <p className="ed-sec-aside">
              Clear answers on payouts, international cards, community bots, and migrating your
              catalog.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#E6DEC8] bg-white overflow-hidden shadow-sm self-start"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer bg-transparent border-0"
                  >
                    <span className="text-[14.5px] font-extrabold text-[#141D38] leading-snug">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#475569] shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#0F766E]' : ''
                        }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-[13.5px] text-[#525D73] leading-relaxed border-t border-[#F3EFE6] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Dark Navy Final CTA Box ─────────────────────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap">
          <div className="ed-dark-box">
            <div>
              <span className="inline-block text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#5EEAD4] mb-3">
                READY IN 3 MINUTES
              </span>
              <h2>
                Launch your storefront today, <em>get paid worldwide.</em>
              </h2>
              <p className="text-[#CBD5E1] text-[15px] leading-relaxed mb-6">
                Upload your first ebook, template, video course, or paid community and start
                collecting NGN, USD, GHS, KES, and GBP with automated T+1 bank payouts.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/signup" className="ed-btn-teal">
                  Create Free Account &rarr;
                </Link>
                <Link
                  href="/dashboard"
                  className="ed-btn-paper"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    borderColor: 'rgba(255,255,255,0.2)',
                    color: '#fff',
                  }}
                >
                  Preview Dashboard
                </Link>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 space-y-3 text-sm">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-white/80">Setup Cost</span>
                <b className="font-mono text-[#5EEAD4]">₦0 Free Forever</b>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-white/80">Supported Currencies</span>
                <b className="font-mono text-white">NGN · USD · GHS · KES</b>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-white/80">Payout Settlement</span>
                <b className="font-mono text-[#F5C542]">T+1 Direct Bank</b>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">Delivery &amp; Bot Access</span>
                <b className="font-mono text-white">Instant · 24/7</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Expanded Multi-Column Craft Footer ──────────────────────────── */}
      <footer className="ed-foot">
        <div className="ed-wrap">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
            <div className="md:col-span-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/zivanahub-icon.webp"
                  alt="ZivanaHub"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15"
                />
                <div>
                  <b className="block text-white text-base">ZivanaHub</b>
                  <span className="text-xs text-slate-400">
                    Creator Commerce &amp; Digital Storefront Studio
                  </span>
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-400 leading-relaxed max-w-xs">
                Sell ebooks, video courses, paid Telegram &amp; WhatsApp communities, bookings, and
                event tickets with automated T+1 bank payouts across NGN, USD, GHS &amp; KES.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href="https://play.google.com/store/apps/details?id=com.kingmindtech.zivanahub"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition"
                >
                  <svg className="h-4 w-4 text-[#5EEAD4] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.436V3.25c0-.56.23-1.067.609-1.436zM15.208 13.416l2.633 2.633-11.21 6.382 8.577-9.015zm3.743-2.13c.73.415.73 1.463 0 1.878l-1.91 1.087-2.838-2.838 2.838-2.838 1.91 1.087v1.624zm-12.32-9.717l11.21 6.382-2.633 2.633-8.577-9.015z" />
                  </svg>
                  Get it on Google Play
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#5EEAD4]">
                  <Sparkles className="h-3.5 w-3.5" /> Built for African &amp; Global Creators
                </span>
              </div>
            </div>

            <div className="md:col-span-2 text-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-2">
                Studio
              </p>
              <Link href="/dashboard" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Creator Dashboard
              </Link>
              <Link href="/marketplace" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Marketplace
              </Link>
              <Link href="/products/new" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Create Product
              </Link>
              <Link href="/products/groups" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Bundles &amp; Groups
              </Link>
            </div>

            <div className="md:col-span-3 text-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-2">
                Growth &amp; Tools
              </p>
              <Link href="/connected-tools" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Telegram &amp; WhatsApp Bots
              </Link>
              <Link href="/payments" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Payouts &amp; Currencies
              </Link>
              <Link href="/roadmap" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Product Roadmap
              </Link>
              <Link href="/blog" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Creator Guides
              </Link>
              <Link href="/library" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                My Purchases
              </Link>
              <a href="#faq" className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]">
                Help &amp; FAQs
              </a>
            </div>

            <div className="md:col-span-3 text-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white mb-2">
                Zivana Ecosystem
              </p>
              <a
                href="https://zivanahq.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]"
              >
                Zivana HQ ↗
              </a>
              <a
                href="https://clean.zivanacare.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]"
              >
                ZivanaClean ↗
              </a>
              <a
                href="https://zivanastore.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block py-1.5 text-slate-300 hover:text-[#5EEAD4]"
              >
                ZivanaStore ↗
              </a>
              <Link href="/signup" className="block py-1.5 text-[#F5C542] font-bold hover:underline">
                Start Selling Free &rarr;
              </Link>
            </div>
          </div>

          <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
            <span>
              Part of the{' '}
              <a
                href="https://zivanahq.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 text-[#5EEAD4] font-bold hover:underline"
              >
                Zivana Ecosystem (zivanahq.com)
              </a>{' '}
              &middot; Built by Kingmind Technologies Ltd
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link href="/about" className="py-1.5 px-1 hover:text-white transition">
                About Us
              </Link>
              <Link href="/contact" className="py-1.5 px-1 hover:text-white transition">
                Contact Us
              </Link>
              <Link href="/privacy" className="py-1.5 px-1 hover:text-white transition">
                Privacy Policy
              </Link>
              <Link href="/terms" className="py-1.5 px-1 hover:text-white transition">
                Terms &amp; Conditions
              </Link>
              <span className="py-1.5">&copy; {new Date().getFullYear()} ZivanaHub</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
