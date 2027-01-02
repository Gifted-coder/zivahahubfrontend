'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bold,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  FileText,
  Image as ImageIcon,
  Italic,
  Layers,
  Link2,
  List,
  ListOrdered,
  Lock,
  Minus,
  Package,
  PlayCircle,
  Sparkles,
  Star,
  Ticket,
  Trash2,
  Truck,
  UploadCloud,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  API_BASE,
  apiFetch,
  CURRENCIES,
  CurrencyCode,
  formatMoney,
  getAuthToken,
  resolveAssetUrl,
} from '@/lib/api';
import { useApp } from '@/components/AppContext';

const DEFAULT_NGN_PER_UNIT: Record<CurrencyCode, number> = {
  NGN: 1,
  USD: 1550,
  GBP: 1980,
  GHS: 105,
  KES: 12,
  ZAR: 85,
  EUR: 1680,
};

const PRODUCT_TYPE_CARDS = [
  {
    format: 'Ebooks',
    title: 'Ebook / PDF Guide',
    desc: 'PDF playbooks, handbooks, workbooks, and EPUB publications.',
    deliveryType: 'Instant Download',
    deliveryTag: 'Encrypted PDF / EPUB',
    tint: '#E6F8F5',
    color: '#0D9488',
    icon: BookOpen,
    popular: true,
  },
  {
    format: 'UI Kits',
    title: 'Design Asset / UI Kit',
    desc: 'Figma design systems, icon packs, code kits, and ZIP bundles.',
    deliveryType: 'Instant Download',
    deliveryTag: 'Instant ZIP Delivery',
    tint: '#E0E7FF',
    color: '#3730A3',
    icon: Layers,
  },
  {
    format: 'Courses',
    title: 'Hosted Online Course',
    desc: 'Structured video modules, drip schedules & auto E-Certificates.',
    deliveryType: 'Hosted Course',
    deliveryTag: 'Course Player + Certs',
    tint: '#FEF3C7',
    color: '#B45309',
    icon: PlayCircle,
    popular: true,
  },
  {
    format: 'Templates',
    title: 'Template & Document',
    desc: 'Notion workspaces, spreadsheets, slide decks, and SOPs.',
    deliveryType: 'Instant Download',
    deliveryTag: 'File or Duplicate Link',
    tint: '#ECFCCB',
    color: '#3F6212',
    icon: FileText,
  },
  {
    format: 'Bundles',
    title: 'Product Bundle',
    desc: 'Package multiple digital files or toolkits at one special price.',
    deliveryType: 'Instant Download',
    deliveryTag: 'Multi-Asset Pack',
    tint: '#FCE7F3',
    color: '#9D174D',
    icon: Package,
  },
  {
    format: 'Communities',
    title: 'Paid Community',
    desc: 'Private Telegram & WhatsApp groups with automated invites.',
    deliveryType: 'Community Access',
    deliveryTag: 'Auto Invite Bot',
    tint: '#E0F2FE',
    color: '#0369A1',
    icon: Users,
  },
  {
    format: 'Event Tickets',
    title: 'Event Ticket / Masterclass',
    desc: 'Live workshops & webinars with scannable QR passes and check-in.',
    deliveryType: 'Event Ticket / QR Pass',
    deliveryTag: 'Scannable QR Pass',
    tint: '#F3E8FF',
    color: '#6B21A8',
    icon: Ticket,
  },
  {
    format: 'Bookings',
    title: '1:1 Booking / Coaching',
    desc: 'Paid consultations & calls with live calendar slot picking.',
    deliveryType: '1:1 Booking Slot',
    deliveryTag: 'Live Slot Picker',
    tint: '#FFEDD5',
    color: '#C2410C',
    icon: Calendar,
  },
  {
    format: 'Physical Goods',
    title: 'Physical Product / Merch',
    desc: 'Books, apparel, kits & tangible items shipped with courier waybill tracking.',
    deliveryType: 'Physical Shipping',
    deliveryTag: 'Waybill & Courier Tracking',
    tint: '#E0F2FE',
    color: '#0369A1',
    icon: Truck,
  },
];

interface UploadedAsset {
  fileName: string;
  storedName: string;
  bunnyPath?: string;
  storage?: 'bunny' | 'local';
  fileSize: number;
  coverUrl?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function NewProductPage() {
  const router = useRouter();
  const { notify } = useApp();

  const [submitting, setSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [pickedFormat, setPickedFormat] = useState(false);
  const [listingCurrency, setListingCurrency] = useState<CurrencyCode>('NGN');
  const [ngnPerUnit, setNgnPerUnit] = useState<Record<CurrencyCode, number>>(DEFAULT_NGN_PER_UNIT);

  useEffect(() => {
    apiFetch<{ rates: { currency: CurrencyCode; ngnPerUnit: number }[] }>('/storefront/exchange-rates')
      .then((res) => {
        if (res?.rates?.length) {
          const next = { ...DEFAULT_NGN_PER_UNIT };
          for (const r of res.rates) {
            if (r.currency in next && r.ngnPerUnit > 0) {
              next[r.currency] = r.ngnPerUnit;
            }
          }
          setNgnPerUnit(next);
        }
      })
      .catch(() => null);
  }, []);
  const [isFree, setIsFree] = useState(false);
  const [leaveIntent, setLeaveIntent] = useState<'products' | 'change-format' | { href: string } | null>(null);
  const allowLeaveRef = useRef(false);
  const [planKey, setPlanKey] = useState<string>('starter');
  const [savedCategories, setSavedCategories] = useState<string[]>([]);
  const [pwyw, setPwyw] = useState(false);
  const [preOrder, setPreOrder] = useState(false);
  const [launchDate, setLaunchDate] = useState('');
  const [allowInstallments, setAllowInstallments] = useState(false);
  const [maxInstallments, setMaxInstallments] = useState('3');
  const [installmentInterval, setInstallmentInterval] = useState<'monthly' | 'weekly'>('monthly');
  const [shortDescription, setShortDescription] = useState('');
  const fullDescRef = useRef<HTMLTextAreaElement | null>(null);
  const isProPlan = planKey === 'pro' || planKey === 'turbo';

  const insertDescSnippet = (snippet: string) => {
    const el = fullDescRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, description: `${prev.description}${snippet}` }));
      return;
    }
    const start = el.selectionStart ?? form.description.length;
    const end = el.selectionEnd ?? form.description.length;
    const next = form.description.slice(0, start) + snippet + form.description.slice(end);
    setForm((prev) => ({ ...prev, description: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const wrapDescSelection = (before: string, after: string, fallback: string) => {
    const el = fullDescRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, description: `${prev.description}${before}${fallback}${after}` }));
      return;
    }
    const start = el.selectionStart ?? form.description.length;
    const end = el.selectionEnd ?? form.description.length;
    const selected = form.description.slice(start, end);
    const inner = selected || fallback;
    let replacement: string;
    let selStart: number;
    let selEnd: number;
    if (selected && selected.startsWith(before) && selected.endsWith(after) && selected.length > before.length + after.length) {
      // Toggle off if already wrapped
      replacement = selected.slice(before.length, selected.length - after.length);
      selStart = start;
      selEnd = start + replacement.length;
    } else {
      replacement = `${before}${inner}${after}`;
      selStart = start + before.length;
      selEnd = selStart + inner.length;
    }
    const next = form.description.slice(0, start) + replacement + form.description.slice(end);
    setForm((prev) => ({ ...prev, description: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(selStart, selEnd);
    });
  };

  const prefixDescLines = (ordered: boolean) => {
    const el = fullDescRef.current;
    if (!el) return;
    const start = el.selectionStart ?? form.description.length;
    const end = el.selectionEnd ?? form.description.length;
    const selected = form.description.slice(start, end);
    if (!selected.trim()) {
      insertDescSnippet(ordered ? '\n1. First item\n2. Second item' : '\n- Bullet point\n- Bullet point');
      return;
    }
    const formatted = selected
      .split('\n')
      .map((line, i) => (ordered ? `${i + 1}. ${line.replace(/^\d+\.\s*/, '')}` : `- ${line.replace(/^[-•*]\s*/, '')}`))
      .join('\n');
    const next = form.description.slice(0, start) + formatted + form.description.slice(end);
    setForm((prev) => ({ ...prev, description: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + formatted.length);
    });
  };

  const applyDescriptionOutline = () => {
    const outline =
      form.format === 'Physical Goods'
        ? `## What's Inside the Box\n- Main item with premium finish\n- Care instructions & warranty card\n\n## Specifications & Sizing\n- Material:\n- Dimensions / Weight:\n\n## Delivery & Pickup\n- Ships nationwide within 2–4 business days\n- Local pickup available upon order confirmation`
        : `## What's Included\n- Step-by-step guide / templates ready to use today\n- Bonus checklists & real-world examples\n- Instant access immediately after checkout\n\n## Who This Is For\n- Creators, entrepreneurs, or beginners who want faster results\n- Anyone tired of guesswork who wants a proven playbook\n\n## How to Use It\nStep 1: Download or open your files right after checkout\nStep 2: Follow the quick-start checklist inside\nStep 3: Apply it to your next project and see results`;
    setForm((prev) => ({
      ...prev,
      description: prev.description.trim() ? `${prev.description.trim()}\n\n${outline}` : outline,
    }));
  };

  useEffect(() => {
    apiFetch<{ key?: string; planKey?: string }>('/plans/me')
      .then((res) => setPlanKey(String(res.key || res.planKey || 'starter').toLowerCase()))
      .catch(() => setPlanKey('starter'));
    apiFetch<{ items?: { name: string }[] }>('/products/categories')
      .then((res) =>
        setSavedCategories(
          Array.from(new Set((res.items || []).map((c) => c.name).filter(Boolean))),
        ),
      )
      .catch(() => {});
  }, []);

  const [digitalFile, setDigitalFile] = useState<UploadedAsset | null>(null);
  const [coverAsset, setCoverAsset] = useState<UploadedAsset | null>(null);

  const [form, setForm] = useState({
    title: '',
    format: 'Ebooks',
    category: 'Business & Growth',
    group: 'Flagship Releases',
    priceNgn: '15000',
    deliveryType: 'Instant Download',
    externalUrl: '',
    eventDate: '',
    eventVenue: '',
    telegramChatId: '',
    billingInterval: 'one_time',
    dripIntervalDays: '0',
    stockQuantity: '25',
    shippingNote: 'Ships nationwide in 2–4 business days via GIG / DHL',
    featured: true,
    description: '',
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const preset = new URLSearchParams(window.location.search).get('format');
    if (preset) {
      const card = PRODUCT_TYPE_CARDS.find(
        (c) => c.format.toLowerCase() === preset.toLowerCase(),
      );
      if (card) {
        setForm((prev) => ({ ...prev, format: card.format, deliveryType: card.deliveryType }));
        setPickedFormat(true);
      }
    }
  }, []);

  const isDirty =
    pickedFormat &&
    (form.title.trim().length > 0 ||
      form.description.trim().length > 0 ||
      Boolean(digitalFile) ||
      Boolean(coverAsset));

  useEffect(() => {
    if (!pickedFormat || submitting) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (allowLeaveRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    const handleDocumentClick = (e: MouseEvent) => {
      if (allowLeaveRef.current) return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }
      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }
      if (nextUrl.origin !== window.location.origin) return;
      const currentPath = window.location.pathname;
      if (nextUrl.pathname === currentPath) return;

      e.preventDefault();
      e.stopPropagation();
      setLeaveIntent({ href: `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}` });
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('click', handleDocumentClick, true);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleDocumentClick, true);
    };
  }, [pickedFormat, submitting]);

  const rawPrice = isFree ? 0 : Math.max(0, Number(form.priceNgn) || 0);
  const priceNum = Math.round(rawPrice * (ngnPerUnit[listingCurrency] || 1));
  const rawFee = Number((rawPrice * 0.05).toFixed(2));
  const rawNet = Number((rawPrice - rawFee).toFixed(2));
  const feeNum = Number((priceNum * 0.05).toFixed(2));
  const netNum = Number((priceNum - feeNum).toFixed(2));

  const uploadToBackend = async (file: File, kind: 'file' | 'cover') => {
    const fd = new FormData();
    fd.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/products/upload?kind=${kind}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    if (!res.ok) throw new Error('Upload failed');
    return (await res.json()) as UploadedAsset;
  };

  const handleDigitalFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const uploaded = await uploadToBackend(file, 'file');
      setDigitalFile(uploaded);
      notify(`Uploaded "${uploaded.fileName}" — buyers will download it automatically after checkout`);
    } catch {
      notify('File upload failed — max 50MB');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const uploaded = await uploadToBackend(file, 'cover');
      setCoverAsset(uploaded);
      notify('Cover image uploaded');
    } catch {
      notify('Cover upload failed');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Please enter a product title');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          format: form.format,
          category: form.category,
          group: form.group,
          priceNgn: isFree ? 0 : priceNum || 10000,
          deliveryType: form.deliveryType,
          featured: form.featured,
          description: form.description.trim() || shortDescription.trim(),
          status: 'active',
          metadata: {
            listingCurrency,
            listingPrice: isFree ? 0 : rawPrice,
            ...(shortDescription.trim() ? { shortDescription: shortDescription.trim() } : {}),
            ...(isFree ? { isFree: true } : {}),
            ...(isProPlan && pwyw && !isFree ? { pwyw: true } : {}),
            ...(isProPlan && preOrder
              ? { preOrder: true, ...(launchDate ? { launchDate } : {}) }
              : {}),
            ...(allowInstallments && !isFree
              ? {
                  allowInstallments: true,
                  maxInstallments: Math.min(10, Math.max(2, Number(maxInstallments) || 3)),
                  installmentInterval,
                }
              : {}),
            ...(form.deliveryType === 'Read-Only (No Download)' ? { readOnly: true } : {}),
            ...(digitalFile
              ? {
                  fileName: digitalFile.fileName,
                  storedName: digitalFile.storedName,
                  bunnyPath: digitalFile.bunnyPath,
                  fileSize: digitalFile.fileSize,
                }
              : {}),
            ...(coverAsset?.coverUrl ? { coverUrl: coverAsset.coverUrl } : {}),
            ...(form.externalUrl.trim() ? { externalUrl: form.externalUrl.trim() } : {}),
            ...(form.eventDate.trim() ? { eventDate: form.eventDate.trim() } : {}),
            ...(form.eventVenue.trim() ? { eventVenue: form.eventVenue.trim() } : {}),
            ...(form.telegramChatId.trim() ? { telegramChatId: form.telegramChatId.trim() } : {}),
            ...(form.billingInterval !== 'one_time'
              ? { billingInterval: form.billingInterval }
              : {}),
            ...(Number(form.dripIntervalDays) > 0
              ? { dripIntervalDays: Number(form.dripIntervalDays) }
              : {}),
            ...(form.format === 'Physical Goods'
              ? {
                  stockQuantity: Math.max(0, Number(form.stockQuantity) || 0),
                  shippingNote: form.shippingNote.trim(),
                }
              : {}),
          },
        }),
      });
      allowLeaveRef.current = true;
      notify(`Published "${form.title}" to your ZivanaHub storefront!`);
      router.push('/products');
    } catch {
      notify('Failed to publish — check that the NestJS backend is running');
    } finally {
      setSubmitting(false);
    }
  };

  const coverFullUrl = resolveAssetUrl(coverAsset?.coverUrl);

  const checklist = [
    { label: 'Product title added', done: form.title.trim().length >= 3 },
    { label: 'Price set (NGN)', done: priceNum >= 500 },
    {
      label:
        form.format === 'Physical Goods'
          ? 'Stock & shipping note set'
          : form.deliveryType === 'Instant Download'
            ? 'E-book / digital file uploaded'
            : 'Access link or file attached',
      done:
        form.format === 'Physical Goods'
          ? Number(form.stockQuantity) > 0
          : Boolean(digitalFile || form.externalUrl.trim()),
    },
    { label: 'Buyer description written', done: form.description.trim().length >= 10 },
  ];

  const requestLeave = (intent: 'products' | 'change-format') => {
    if (pickedFormat) {
      setLeaveIntent(intent);
      return;
    }
    if (intent === 'change-format') setPickedFormat(false);
    else router.push('/products');
  };

  if (!pickedFormat) {
    return (
      <div className="w-full space-y-7">
        {/* Header + Step Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
          <div className="space-y-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#16191D] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
            </Link>
            <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
              What are you <span className="ed-dash-accent">selling?</span>
            </h1>
            <p className="text-[13.5px] text-[#64686F]">
              Choose a digital format below — buyers receive access automatically after verified
              checkout.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E5E2D9] text-xs font-semibold self-start sm:self-auto">
            <span className="h-5 w-5 rounded-md bg-[#0B1628] text-white text-[10.5px] font-bold inline-flex items-center justify-center">
              1
            </span>
            <span className="text-[#16191D]">Choose format</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#94A3B8]" />
            <span className="h-5 w-5 rounded-md bg-[#F2F0EA] text-[#8C9098] text-[10.5px] font-bold inline-flex items-center justify-center">
              2
            </span>
            <span className="text-[#8C9098]">Details &amp; publish</span>
          </div>
        </div>

        {/* Balanced 2x4 Format Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRODUCT_TYPE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.format}
                type="button"
                onClick={() => {
                  setForm((prev) => ({
                    ...prev,
                    format: card.format,
                    deliveryType: card.deliveryType,
                  }));
                  setPickedFormat(true);
                }}
                className="group text-left rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-5 transition cursor-pointer flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-10 w-10 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] group-hover:bg-[#0B1628] group-hover:border-[#0B1628] group-hover:text-white flex items-center justify-center shrink-0 transition">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    {card.popular ? (
                      <span className="px-2 py-0.5 rounded-md bg-[#E6F8F5] text-[#0D9488] text-[10.5px] font-semibold">
                        Popular
                      </span>
                    ) : (
                      <ArrowRight className="h-4 w-4 text-[#B0B4BC] group-hover:text-[#0B1628] group-hover:translate-x-0.5 transition" />
                    )}
                  </div>

                  <div>
                    <h2 className="text-[15px] font-bold text-[#16191D]">{card.title}</h2>
                    <p className="text-xs text-[#64686F] mt-1 leading-relaxed">{card.desc}</p>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#F2EFE8] flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-[#8C9098]">{card.deliveryTag}</span>
                  <span className="font-semibold text-[#16191D] group-hover:text-[#0D9488] inline-flex items-center gap-1 transition">
                    Select <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Calm Reassurance Footer Strip */}
        <div className="rounded-xl bg-white border border-[#E7E4DA] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64686F]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
              NGN, USD, GHS &amp; KES via Paystack
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
              Instant automated delivery &amp; receipts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
              Automated T+1 bank payouts
            </span>
          </div>
          <span className="font-semibold text-[#16191D]">Zero setup fees</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => requestLeave('products')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#001F3F] mb-2 cursor-pointer bg-transparent border-0 p-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
          </button>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
              Add New <span className="ed-dash-accent">{form.format}.</span>
            </h1>
            <button
              type="button"
              onClick={() => requestLeave('change-format')}
              className="px-3 py-1 rounded-full bg-[#E8EEF5] hover:bg-[#DAE5F2] text-[#001F3F] text-[11px] font-bold cursor-pointer"
            >
              Change format
            </button>
          </div>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            {form.format === 'Physical Goods'
              ? 'Upload your product photo, set pricing & stock — buyers enter their delivery address at checkout'
              : 'Upload your files and set pricing — buyers get instant automated delivery after checkout'}
          </p>
        </div>
      </div>

      {/* 2-Column Responsive Studio Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Product Details + Real File Upload */}
        <form onSubmit={handleSubmit} className="xl:col-span-7 zivana-card p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
              Product Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder={
                form.format === 'Physical Goods'
                  ? 'e.g. Limited Edition Studio Hoodie or Printed Playbook'
                  : 'e.g. Complete Creator Launch Ebook'
              }
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>

          {/* Pricing & Currency Selector */}
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E7E4DA] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#16191D]">Pricing &amp; Currency</span>
              <div className="inline-flex rounded-full bg-white border border-[#E7E4DA] p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setIsFree(false)}
                  className={`px-3 py-1 rounded-full cursor-pointer transition ${
                    !isFree ? 'bg-[#001F3F] text-white' : 'text-[#64686F]'
                  }`}
                >
                  Paid product
                </button>
                <button
                  type="button"
                  onClick={() => setIsFree(true)}
                  className={`px-3 py-1 rounded-full cursor-pointer transition ${
                    isFree ? 'bg-[#001F3F] text-white' : 'text-[#64686F]'
                  }`}
                >
                  Free download
                </button>
              </div>
            </div>

            {!isFree && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#64686F] mb-1">
                    Sales Price ({listingCurrency})
                  </label>
                  <input
                    type="number"
                    min={listingCurrency === 'NGN' ? 500 : 1}
                    value={form.priceNgn}
                    onChange={(e) => setForm({ ...form, priceNgn: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#64686F] mb-1">
                    Currency
                  </label>
                  <select
                    value={listingCurrency}
                    onChange={(e) => setListingCurrency(e.target.value as CurrencyCode)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E7E4DA] text-xs font-bold text-[#001F3F] focus:outline-none focus:border-[#001F3F]"
                  >
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
                      <option key={c} value={c}>
                        {CURRENCIES[c].flag} {c} — {CURRENCIES[c].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Category</label>
              <input
                type="text"
                list="creator-categories-list"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Pick or type a category"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
              <datalist id="creator-categories-list">
                {Array.from(
                  new Set([
                    ...savedCategories,
                    'Business & Growth',
                    'Design & Creative',
                    'Tech & Coding',
                    'Merch & Apparel',
                    'Books & Guides',
                  ]),
                ).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Product Group
              </label>
              <input
                type="text"
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Delivery Mode
              </label>
              <select
                value={form.deliveryType}
                onChange={(e) => setForm({ ...form, deliveryType: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              >
                {(form.format === 'Physical Goods'
                  ? ['Physical Shipping', 'Local Pickup', 'Physical Shipping + Local Pickup']
                  : form.format === 'Ebooks'
                  ? ['Instant Download', 'Read-Only (No Download)', 'External Redirect']
                  : form.format === 'Courses'
                  ? ['Hosted Course', 'Instant Download', 'External Redirect']
                  : form.format === 'Communities'
                  ? ['Community Access', 'External Redirect']
                  : form.format === 'Bookings'
                  ? ['1:1 Booking Slot', 'External Redirect']
                  : form.format === 'Event Tickets'
                  ? ['Event Ticket / QR Pass', 'External Redirect']
                  : ['Instant Download', 'Read-Only (No Download)', 'External Redirect']
                ).map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.deliveryType === 'Read-Only (No Download)' && (
            <div className="rounded-xl bg-[#E8EEF5] border border-[#D4DFEC] px-4 py-3 text-xs text-[#001F3F]">
              <strong>Read-Only Anti-Piracy Mode:</strong> Buyers read your PDF directly inside
              ZivanaHub&apos;s protected browser reader with downloads disabled and their email +
              order reference watermarked on screen.
            </div>
          )}

          {form.format === 'Physical Goods' && (
            <div className="rounded-xl bg-[#E8EEF5] border border-[#D4DFEC] px-4 py-3 text-xs text-[#001F3F] space-y-1">
              {form.deliveryType === 'Local Pickup' ? (
                <>
                  <strong>Local Pickup:</strong> Buyers pay online and collect the item in person
                  from your studio, shop, or event venue (no courier shipping required).
                </>
              ) : form.deliveryType === 'Physical Shipping + Local Pickup' ? (
                <>
                  <strong>Physical Shipping + Local Pickup:</strong> Nearby buyers can pick up in
                  person, while out-of-state buyers receive courier delivery with waybill tracking
                  from <strong>Sales → Orders</strong>.
                </>
              ) : (
                <>
                  <strong>Physical Shipping:</strong> You dispatch the item to the buyer&apos;s
                  delivery address via a courier (e.g. GIG Logistics, DHL, FedEx, Sendbox, or local
                  dispatch) and send them a waybill tracking number from{' '}
                  <strong>Sales → Orders</strong>.
                </>
              )}
            </div>
          )}

          {/* Pro Selling Options: Pay-What-You-Want & Pre-Order / Waitlist */}
          <div className="rounded-2xl border border-[#E7E4DA] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                Advanced Selling Options
              </p>
              {!isProPlan && (
                <Link
                  href="/billing"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-bold text-[#0B1628] hover:border-[#0B1628] transition"
                >
                  <Lock className="h-3 w-3 text-[#0D9488]" /> Pro feature · Upgrade
                </Link>
              )}
            </div>

            <label
              className={`flex items-start justify-between gap-3 p-3 rounded-xl border ${
                isProPlan
                  ? 'bg-[#FAF9F6] border-[#E5E2D9] cursor-pointer'
                  : 'bg-[#FAF9F6]/60 border-[#EFECE4] opacity-60 cursor-not-allowed'
              }`}
            >
              <div>
                <span className="text-[13px] font-bold text-[#0B1628] block">
                  Pay what you want
                </span>
                <span className="text-xs text-[#475569]">
                  Your price becomes the minimum — buyers can choose to pay more at checkout.
                </span>
              </div>
              <input
                type="checkbox"
                disabled={!isProPlan || isFree}
                checked={isProPlan && pwyw && !isFree}
                onChange={(e) => setPwyw(e.target.checked)}
                className="h-4 w-4 mt-1 accent-[#0B1628]"
              />
            </label>

            <label
              className={`flex items-start justify-between gap-3 p-3 rounded-xl border ${
                isProPlan
                  ? 'bg-[#FAF9F6] border-[#E5E2D9] cursor-pointer'
                  : 'bg-[#FAF9F6]/60 border-[#EFECE4] opacity-60 cursor-not-allowed'
              }`}
            >
              <div>
                <span className="text-[13px] font-bold text-[#0B1628] block">
                  Pre-order &amp; waitlist mode
                </span>
                <span className="text-xs text-[#475569]">
                  Mark as upcoming and collect waitlist emails while you finish the product.
                </span>
              </div>
              <input
                type="checkbox"
                disabled={!isProPlan}
                checked={isProPlan && preOrder}
                onChange={(e) => setPreOrder(e.target.checked)}
                className="h-4 w-4 mt-1 accent-[#0B1628]"
              />
            </label>

            {isProPlan && preOrder && (
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                  Planned launch date
                </label>
                <input
                  type="date"
                  value={launchDate}
                  onChange={(e) => setLaunchDate(e.target.value)}
                  className="w-full sm:w-64 h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628]"
                />
              </div>
            )}

            <label
              className={`flex items-start justify-between gap-3 p-3 rounded-xl border ${
                !isFree
                  ? 'bg-[#FAF9F6] border-[#E5E2D9] cursor-pointer'
                  : 'bg-[#FAF9F6]/60 border-[#EFECE4] opacity-60 cursor-not-allowed'
              }`}
            >
              <div>
                <span className="text-[13px] font-bold text-[#0B1628] block">
                  Allow Split Payments (2–10 Instalments)
                </span>
                <span className="text-xs text-[#475569]">
                  Let buyers pay in smaller instalments instead of all at once — great for courses,
                  bootcamps, and high-ticket offers.
                </span>
              </div>
              <input
                type="checkbox"
                disabled={isFree}
                checked={allowInstallments && !isFree}
                onChange={(e) => setAllowInstallments(e.target.checked)}
                className="h-4 w-4 mt-1 accent-[#0B1628]"
              />
            </label>

            {allowInstallments && !isFree && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                    Max Instalments (2 – 10)
                  </label>
                  <select
                    value={maxInstallments}
                    onChange={(e) => setMaxInstallments(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-xs font-bold text-[#0B1628]"
                  >
                    {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={String(n)}>
                        Up to {n} instalments ({formatMoney(Math.ceil(priceNum / n), listingCurrency)} each)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                    Payment Schedule
                  </label>
                  <select
                    value={installmentInterval}
                    onChange={(e) =>
                      setInstallmentInterval(e.target.value as 'monthly' | 'weekly')
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#DFDCD1] text-xs font-bold text-[#0B1628]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Billing Interval (Subscriptions) & Course Drip Schedule */}
          {(form.format === 'Communities' || form.format === 'Courses') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Billing Frequency
                </label>
                <select
                  value={form.billingInterval}
                  onChange={(e) => setForm({ ...form, billingInterval: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                >
                  <option value="one_time">One-Time Payment</option>
                  <option value="monthly">Monthly Subscription (Auto-Renew)</option>
                  <option value="yearly">Yearly Subscription (Auto-Renew)</option>
                </select>
              </div>

              {form.format === 'Courses' && (
                <div>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    Lesson Drip Schedule
                  </label>
                  <select
                    value={form.dripIntervalDays}
                    onChange={(e) => setForm({ ...form, dripIntervalDays: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
                  >
                    <option value="0">Unlock all lessons immediately</option>
                    <option value="1">Drip 1 module every day</option>
                    <option value="3">Drip 1 module every 3 days</option>
                    <option value="7">Drip 1 module every 7 days (Weekly)</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Physical Goods Product Photo + Stock & Logistics OR Digital File Upload */}
          {form.format === 'Physical Goods' ? (
            <div className="space-y-4">
              {/* Dedicated Product Photo Uploader */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#16191D]">
                  Product Photo (PNG, JPG, WEBP — shown on your storefront &amp; checkout)
                </label>
                {coverAsset ? (
                  <div className="rounded-2xl bg-[#E8EEF5] border border-[#D4DFEC] px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {coverFullUrl ? (
                        <img
                          src={coverFullUrl}
                          alt="Product preview"
                          className="h-12 w-12 rounded-xl object-cover border border-white shrink-0"
                        />
                      ) : (
                        <span className="h-10 w-10 rounded-xl bg-[#001F3F] text-white flex items-center justify-center shrink-0">
                          <ImageIcon className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#001F3F] truncate">
                          {coverAsset.fileName}
                        </p>
                        <p className="text-[11px] text-[#4B4F56]">
                          Product image ready · Visible on storefront card
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCoverAsset(null)}
                      className="h-8 w-8 rounded-lg bg-white border border-[#D4DFEC] text-[#64686F] hover:text-[#E76F51] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D8D4C8] bg-[#FAF9F6] hover:border-[#001F3F]/50 px-4 py-6 text-center cursor-pointer transition">
                    <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                      <ImageIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#16191D]">
                        {uploadingCover ? 'Uploading product photo...' : 'Click to upload product photo'}
                      </p>
                      <p className="text-[11px] text-[#8C9098] mt-0.5">
                        Clear high-resolution PNG, JPG, or WEBP photo of your physical item
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleCoverChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F0F4F9] border border-[#D4DFEC] p-4">
                <div>
                  <label className="block text-xs font-semibold text-[#001F3F] mb-1.5">
                    Available Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.stockQuantity}
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                    placeholder="e.g. 50"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] text-xs font-mono focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#001F3F] mb-1.5">
                    Estimated Dispatch &amp; Delivery Note
                  </label>
                  <input
                    type="text"
                    value={form.shippingNote}
                    onChange={(e) => setForm({ ...form, shippingNote: e.target.value })}
                    placeholder="e.g. Ships in 2–4 business days via GIG Logistics"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
                <p className="sm:col-span-2 text-[11px] text-[#475569]">
                  Buyers will be asked for their delivery address &amp; phone number at checkout. You can attach courier waybills and notify buyers from{' '}
                  <strong className="text-[#0B1628]">Sales → Orders</strong>.
                </p>
              </div>
            </div>
          ) : (
          <div className="space-y-3 pt-1">
            <label className="block text-xs font-semibold text-[#16191D]">
              Digital Product File (E-book PDF, EPUB, ZIP, Template — max 50MB)
            </label>

            {digitalFile ? (
              <div className="rounded-2xl bg-[#E8EEF5] border border-[#D4DFEC] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-[#001F3F] text-white flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#001F3F] truncate">
                      {digitalFile.fileName}
                    </p>
                    <p className="text-[11px] text-[#4B4F56]">
                      {formatBytes(digitalFile.fileSize)} · Ready for instant buyer download
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDigitalFile(null)}
                  className="h-8 w-8 rounded-lg bg-white border border-[#D4DFEC] text-[#64686F] hover:text-[#E76F51] flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D8D4C8] bg-[#FAF9F6] hover:border-[#001F3F]/50 px-4 py-6 text-center cursor-pointer transition">
                <span className="h-10 w-10 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#16191D]">
                    {uploadingFile ? 'Uploading file...' : 'Click to upload your E-book or file'}
                  </p>
                  <p className="text-[11px] text-[#8C9098] mt-0.5">
                    Supports PDF, EPUB, ZIP, DOCX, PNG, MP3, MP4 · Delivered automatically after
                    payment
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.epub,.zip,.docx,.doc,.xlsx,.pptx,.png,.jpg,.mp3,.mp4"
                  onChange={handleDigitalFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
          )}

          {/* Conditional Event / Booking / Telegram Bot Fields */}
          {(form.format === 'Event Tickets' || form.format === 'Bookings') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F0F4F9] border border-[#D4DFEC] p-4">
              <div>
                <label className="block text-xs font-semibold text-[#001F3F] mb-1.5">
                  {form.format === 'Bookings' ? 'Session Duration / Availability' : 'Event Date & Time'}
                </label>
                <input
                  type="text"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  placeholder={
                    form.format === 'Bookings' ? 'e.g. 45 mins · Mon–Fri' : 'e.g. Sat, Jan 24 · 2:00 PM WAT'
                  }
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] text-xs focus:outline-none focus:border-[#001F3F]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#001F3F] mb-1.5">
                  {form.format === 'Bookings' ? 'Meeting Platform' : 'Venue / Stream Location'}
                </label>
                <input
                  type="text"
                  value={form.eventVenue}
                  onChange={(e) => setForm({ ...form, eventVenue: e.target.value })}
                  placeholder={
                    form.format === 'Bookings' ? 'Google Meet / Zoom' : 'Landmark Centre, Lagos or Zoom'
                  }
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] text-xs focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            </div>
          )}

          {form.format === 'Communities' && (
            <div className="rounded-2xl bg-[#F0F4F9] border border-[#D4DFEC] p-4">
              <label className="block text-xs font-semibold text-[#001F3F] mb-1.5">
                Telegram Channel / Group Chat ID{' '}
                <span className="font-normal text-[#64686F]">
                  (Optional — mints single-use invite links via Bot API)
                </span>
              </label>
              <input
                type="text"
                value={form.telegramChatId}
                onChange={(e) => setForm({ ...form, telegramChatId: e.target.value })}
                placeholder="e.g. -1001987654321"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#D4DFEC] font-mono text-xs focus:outline-none focus:border-[#001F3F]"
              />
            </div>
          )}

          {/* Optional External / Community Link + Cover Image (for digital formats) */}
          {form.format !== 'Physical Goods' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Community / Redirect URL{' '}
                <span className="text-[#8C9098] font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <Link2 className="h-4 w-4 text-[#8C9098] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={form.externalUrl}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  placeholder="https://t.me/+... or Notion link"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Cover Artwork <span className="text-[#8C9098] font-normal">(Optional)</span>
              </label>
              <label className="flex items-center justify-between h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] hover:border-[#001F3F]/40 text-xs cursor-pointer transition">
                <span className="inline-flex items-center gap-2 text-[#4B4F56] truncate">
                  <ImageIcon className="h-4 w-4 text-[#001F3F] shrink-0" />
                  <span className="truncate">
                    {uploadingCover
                      ? 'Uploading...'
                      : coverAsset
                      ? coverAsset.fileName
                      : 'Upload PNG / JPG cover'}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-[#001F3F] ml-2 shrink-0">
                  Browse
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          )}

          {/* Short Description (300 chars) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#16191D]">
              Short description <span className="font-normal text-[#8C9098]">(optional)</span>
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="What will buyers be able to do with it?"
              className="w-full p-3.5 rounded-xl bg-white border border-[#E7E4DA] text-sm text-[#16191D] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#001F3F] resize-y"
            />
            <p className="text-[11px] text-[#64686F]">
              {Math.max(0, 300 - shortDescription.length)} characters left
            </p>
          </div>

          {/* Full Description with Rich Formatting Toolbar + Start with an outline */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#16191D]">
              Full description <span className="font-normal text-[#8C9098]">(optional)</span>
            </label>
            <div className="rounded-xl bg-white border border-[#E7E4DA] overflow-hidden focus-within:border-[#001F3F]">
              <div className="px-3 py-2 border-b border-[#F0EDE5] bg-[#FAF9F6] flex flex-wrap items-center gap-1 text-[#4B4F56]">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === 'h2') insertDescSnippet('\n## Section Heading\n');
                    else if (v === 'h3') insertDescSnippet('\n### Subheading\n');
                    else if (v === 'step') insertDescSnippet('\nStep 1: ');
                    e.target.value = '';
                  }}
                  className="h-7 px-2 rounded-lg bg-transparent hover:bg-[#ECE9E0] text-xs font-semibold text-[#16191D] cursor-pointer focus:outline-none"
                >
                  <option value="">Text</option>
                  <option value="h2">Heading (H2)</option>
                  <option value="h3">Subheading (H3)</option>
                  <option value="step">Step heading</option>
                </select>
                <span className="h-4 w-px bg-[#E2DFD5] mx-1" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => wrapDescSelection('**', '**', 'bold text')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => wrapDescSelection('*', '*', 'italic text')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Italic"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <span className="h-4 w-px bg-[#E2DFD5] mx-1" />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => prefixDescLines(false)}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Bullet list"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => prefixDescLines(true)}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Numbered list"
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <span className="h-4 w-px bg-[#E2DFD5] mx-1" />
                <button
                  type="button"
                  onClick={() => insertDescSnippet(' https:// ')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Insert link"
                >
                  <Link2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertDescSnippet('\n[Image: paste URL]\n')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Insert image note"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertDescSnippet('\nWatch preview: https://youtube.com/...\n')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Insert video link"
                >
                  <Video className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => insertDescSnippet('\n---\n')}
                  className="p-1.5 rounded-lg hover:bg-[#ECE9E0] cursor-pointer"
                  title="Horizontal divider"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                ref={fullDescRef}
                rows={7}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell buyers what's inside, who it's for and how it helps. You can paste from Google Docs or Notion."
                className="w-full p-4 bg-white text-sm text-[#16191D] placeholder:text-[#9CA3AF] focus:outline-none resize-y leading-relaxed"
              />
            </div>
            <button
              type="button"
              onClick={applyDescriptionOutline}
              className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer pt-0.5"
            >
              Start with an outline
            </button>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-[#16191D] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="rounded accent-[#001F3F]"
            />
            Pin to Featured Products on my storefront
          </label>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Link
              href="/products"
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || uploadingFile || uploadingCover}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F4A261]" />
              {submitting ? 'Publishing...' : 'Publish Product'}
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN: Live Storefront Preview + Earnings Breakdown + Readiness */}
        <aside className="xl:col-span-5 space-y-5 xl:sticky xl:top-20">
          {/* 1. Live Storefront Card Preview */}
          <div className="zivana-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8C9098]">
                Live Buyer Preview
              </p>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8EEF5] text-[#001F3F] text-[10.5px] font-semibold">
                Storefront Card
              </span>
            </div>

            <div className="rounded-2xl border border-[#E7E4DA] overflow-hidden bg-white shadow-xs">
              <div
                className="h-36 p-4 flex flex-col justify-between text-white relative bg-cover bg-center"
                style={
                  coverFullUrl
                    ? { backgroundImage: `linear-gradient(rgba(0,31,63,0.45), rgba(0,31,63,0.75)), url(${coverFullUrl})` }
                    : { background: 'linear-gradient(135deg, #001F3F 0%, #0C3560 55%, #1D4E89 100%)' }
                }
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10.5px] font-semibold">
                    {form.format}
                  </span>
                  {form.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D97736] text-[10px] font-bold">
                      <Star className="h-3 w-3 fill-current" /> Featured
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-[11px] text-white/75">{form.category || 'Category'}</p>
                  <p className="text-xs font-mono text-[#7AE5D8] inline-flex items-center gap-1.5">
                    {digitalFile ? (
                      <>
                        <FileText className="h-3.5 w-3.5 shrink-0" />
                        {digitalFile.fileName}
                      </>
                    ) : (
                      form.deliveryType
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="text-[15.5px] font-bold text-[#16191D] leading-snug">
                  {form.title.trim() || 'Your Product Title Appears Here'}
                </h3>
                <p className="text-xs text-[#64686F] line-clamp-2">
                  {form.description.trim() ||
                    'Write a short summary of what buyers unlock immediately after payment.'}
                </p>
                <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between">
                  <div>
                    <span className="text-lg font-extrabold font-mono text-[#001F3F]">
                      {isFree ? 'Free' : formatMoney(rawPrice, listingCurrency)}
                    </span>
                    {!isFree && listingCurrency !== 'NGN' && (
                      <p className="text-[10.5px] font-mono text-[#64686F]">
                        ≈ {formatMoney(priceNum, 'NGN')} (NGN)
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#001F3F] text-white text-[11px] font-bold">
                    {isFree ? 'Get Free' : 'Buy Now'} <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Live Payout & Fee Breakdown */}
          <div className="zivana-card p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C9098]">
              Per-Sale Payout Breakdown ({listingCurrency})
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64686F]">Buyer pays</span>
                <span className="font-mono font-semibold text-[#16191D]">
                  {formatMoney(rawPrice, listingCurrency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64686F]">ZivanaHub platform fee (5%)</span>
                <span className="font-mono text-[#E76F51]">
                  -{formatMoney(rawFee, listingCurrency)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#F0EDE5] flex justify-between items-baseline">
                <span className="font-semibold text-[#16191D]">You receive (Net)</span>
                <span className="text-base font-extrabold font-mono text-[#001F3F]">
                  {formatMoney(rawNet, listingCurrency)}
                </span>
              </div>
            </div>
            <div className="pt-2 grid grid-cols-3 gap-2 text-center">
              {(
                (['NGN', 'USD', 'GBP', 'GHS', 'KES', 'EUR'] as CurrencyCode[])
                  .filter((c) => c !== listingCurrency)
                  .slice(0, 3)
              ).map((code) => (
                <div
                  key={code}
                  className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] py-2 px-1"
                >
                  <p className="text-[10px] text-[#8C9098]">{code} est.</p>
                  <p className="text-xs font-mono font-bold text-[#16191D] truncate">
                    {formatMoney(priceNum / (ngnPerUnit[code] || 1), code)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Launch Readiness Checklist */}
          <div className="zivana-card p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C9098]">
              Launch Readiness
            </p>
            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 text-xs">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#2A9D8F] shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-[#CFCBC0] shrink-0" />
                  )}
                  <span className={item.done ? 'text-[#16191D] font-medium' : 'text-[#8C9098]'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Unsaved Changes Leave Confirmation Modal */}
      {leaveIntent && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLeaveIntent(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-[#E7E4DA] shadow-2xl p-6 space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLeaveIntent(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-[#FAF9F6] text-[#64686F] hover:text-[#16191D] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="h-10 w-10 rounded-xl bg-[#FEF3C7] text-[#D97736] flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-extrabold text-[#16191D]">Leave product creation?</h3>
              <p className="text-xs text-[#64686F] mt-1 leading-relaxed">
                Your new product has not been published yet. If you leave now, your changes will be
                discarded.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLeaveIntent(null)}
                className="px-4 py-2 rounded-full border border-[#DFDCD1] bg-white hover:bg-[#FAF9F6] text-xs font-bold text-[#16191D] cursor-pointer"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = leaveIntent;
                  setLeaveIntent(null);
                  if (target === 'change-format') {
                    setPickedFormat(false);
                  } else if (typeof target === 'object' && target.href) {
                    allowLeaveRef.current = true;
                    router.push(target.href);
                  } else {
                    allowLeaveRef.current = true;
                    router.push('/products');
                  }
                }}
                className="px-5 py-2 rounded-full bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-bold cursor-pointer"
              >
                Leave and discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
