'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  Image as ImageIcon,
  Link2,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { API_BASE, apiFetch, formatMoney, getAuthToken, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';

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
    featured: true,
    description: '',
  });

  const priceNum = Math.max(0, Number(form.priceNgn) || 0);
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
          priceNgn: priceNum || 10000,
          deliveryType: form.deliveryType,
          featured: form.featured,
          description: form.description,
          status: 'active',
          metadata: {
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
          },
        }),
      });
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
        form.deliveryType === 'Instant Download'
          ? 'E-book / digital file uploaded'
          : 'Access link or file attached',
      done: Boolean(digitalFile || form.externalUrl.trim()),
    },
    { label: 'Buyer description written', done: form.description.trim().length >= 10 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#001F3F] mb-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Add New Product</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Upload your e-book, UI kit, course, template, or community access — buyers get it
          automatically after checkout
        </p>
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
              placeholder="e.g. Complete Creator Launch Ebook"
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Format</label>
              <select
                value={form.format}
                onChange={(e) => {
                  const nextFormat = e.target.value;
                  setForm({
                    ...form,
                    format: nextFormat,
                    deliveryType:
                      nextFormat === 'Communities'
                        ? 'Community Access'
                        : nextFormat === 'Courses'
                        ? 'Hosted Course'
                        : nextFormat === 'Event Tickets'
                        ? 'Event Ticket / QR Pass'
                        : nextFormat === 'Bookings'
                        ? '1:1 Booking Slot'
                        : 'Instant Download',
                  });
                }}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              >
                <option value="Ebooks">Ebooks</option>
                <option value="UI Kits">UI Kits</option>
                <option value="Courses">Courses</option>
                <option value="Templates">Templates</option>
                <option value="Bundles">Product Bundles</option>
                <option value="Communities">Communities</option>
                <option value="Event Tickets">Event Tickets</option>
                <option value="Bookings">1:1 Bookings</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Price (NGN)
              </label>
              <input
                type="number"
                min={500}
                value={form.priceNgn}
                onChange={(e) => setForm({ ...form, priceNgn: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
              />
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
                <option value="Instant Download">Instant Download</option>
                <option value="Hosted Course">Hosted Course</option>
                <option value="Community Access">Community Access</option>
                <option value="Event Ticket / QR Pass">Event Ticket / QR Pass</option>
                <option value="1:1 Booking Slot">1:1 Booking Slot</option>
                <option value="External Redirect">External Redirect</option>
              </select>
            </div>
          </div>

          {/* Billing Interval (One-Time vs Recurring Subscription) & Course Drip Schedule */}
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

          {/* Digital File Upload (Ebook PDF, EPUB, ZIP, etc.) */}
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

          {/* Optional External / Community Link + Cover Image */}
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

          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Description</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what buyers receive immediately after checkout..."
              className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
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
                  <p className="text-xs font-mono text-[#7AE5D8]">
                    {digitalFile ? `📄 ${digitalFile.fileName}` : form.deliveryType}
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
                  <span className="text-lg font-extrabold font-mono text-[#001F3F]">
                    {formatMoney(priceNum, 'NGN')}
                  </span>
                  <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#001F3F] text-white text-[11px] font-bold">
                    Buy Now <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Live Payout & Fee Breakdown */}
          <div className="zivana-card p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#8C9098]">
              Per-Sale Payout Breakdown
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64686F]">Buyer pays</span>
                <span className="font-mono font-semibold text-[#16191D]">
                  {formatMoney(priceNum, 'NGN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64686F]">ZivanaHub platform fee (5%)</span>
                <span className="font-mono text-[#E76F51]">-{formatMoney(feeNum, 'NGN')}</span>
              </div>
              <div className="pt-2 border-t border-[#F0EDE5] flex justify-between items-baseline">
                <span className="font-semibold text-[#16191D]">You receive (Net)</span>
                <span className="text-base font-extrabold font-mono text-[#001F3F]">
                  {formatMoney(netNum, 'NGN')}
                </span>
              </div>
            </div>
            <div className="pt-2 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] py-2">
                <p className="text-[10px] text-[#8C9098]">USD est.</p>
                <p className="text-xs font-mono font-bold text-[#16191D]">
                  ${(priceNum / 1550).toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] py-2">
                <p className="text-[10px] text-[#8C9098]">GHS est.</p>
                <p className="text-xs font-mono font-bold text-[#16191D]">
                  ₵{(priceNum / 105).toFixed(0)}
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] py-2">
                <p className="text-[10px] text-[#8C9098]">KES est.</p>
                <p className="text-xs font-mono font-bold text-[#16191D]">
                  KSh {(priceNum / 12).toFixed(0)}
                </p>
              </div>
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
    </div>
  );
}
