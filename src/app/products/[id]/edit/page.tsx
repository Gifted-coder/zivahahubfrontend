'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BellRing,
  Check,
  Image as ImageIcon,
  KeyRound,
  Lock,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { API_BASE, apiFetch, getAuthToken, resolveAssetUrl } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface LicenseKeyItem {
  id: string;
  code: string;
  assigned: boolean;
  assignedToEmail?: string | null;
  saleReference?: string | null;
}

interface WaitlistItem {
  id: string;
  name: string;
  email: string;
  notified: boolean;
}

interface ProductDetail {
  id: string;
  title: string;
  slug: string;
  format: string;
  category: string;
  group: string;
  priceNgn: number;
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  deliveryType: string;
  description: string;
  metadata?: Record<string, any> | null;
  licenseKeys?: LicenseKeyItem[];
  waitlist?: WaitlistItem[];
  waitlistCount?: number;
  availableKeysCount?: number;
}

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { notify } = useApp();
  const id = params?.id || '';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [launchingWaitlist, setLaunchingWaitlist] = useState(false);
  const [addingKeys, setAddingKeys] = useState(false);
  const [keysInput, setKeysInput] = useState('');
  const [planKey, setPlanKey] = useState('starter');

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [form, setForm] = useState({
    title: '',
    format: 'Ebooks',
    category: '',
    group: '',
    priceNgn: '0',
    status: 'active' as 'active' | 'draft' | 'archived',
    deliveryType: 'Instant Download',
    description: '',
    featured: false,
    pwyw: false,
    preOrder: false,
    launchDate: '',
    coverUrl: '',
    fileName: '',
    storedName: '',
    bunnyPath: '',
  });

  const isProPlan = planKey === 'pro' || planKey === 'turbo';

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [prod, plan] = await Promise.all([
        apiFetch<ProductDetail>(`/products/${encodeURIComponent(id)}`),
        apiFetch<{ key?: string; planKey?: string }>('/plans/me').catch(() => ({
          key: 'starter',
          planKey: 'starter',
        })),
      ]);
      setProduct(prod);
      setPlanKey(String(plan.key || plan.planKey || 'starter').toLowerCase());
      const meta = (prod.metadata || {}) as Record<string, any>;
      setForm({
        title: prod.title || '',
        format: prod.format || 'Ebooks',
        category: prod.category || '',
        group: prod.group || '',
        priceNgn: String(prod.priceNgn ?? 0),
        status: prod.status || 'active',
        deliveryType: prod.deliveryType || 'Instant Download',
        description: prod.description || '',
        featured: Boolean(prod.featured),
        pwyw: Boolean(meta.pwyw),
        preOrder: Boolean(meta.preOrder),
        launchDate: String(meta.launchDate || ''),
        coverUrl: String(meta.coverUrl || ''),
        fileName: String(meta.fileName || ''),
        storedName: String(meta.storedName || ''),
        bunnyPath: String(meta.bunnyPath || ''),
      });
    } catch {
      notify('Could not load product');
      router.push('/products');
    } finally {
      setLoading(false);
    }
  }, [id, notify, router]);

  useEffect(() => {
    load();
  }, [load]);

  const uploadAsset = async (file: File, kind: 'file' | 'cover') => {
    const fd = new FormData();
    fd.append('file', file);
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/products/upload?kind=${kind}`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const up = await uploadAsset(file, 'cover');
      setForm((prev) => ({ ...prev, coverUrl: up.coverUrl || '' }));
      notify('Cover artwork updated — click Save Changes to apply');
    } catch {
      notify('Cover upload failed');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const up = await uploadAsset(file, 'file');
      setForm((prev) => ({
        ...prev,
        fileName: up.fileName || file.name,
        storedName: up.storedName || '',
        bunnyPath: up.bunnyPath || '',
      }));
      notify(`Uploaded "${file.name}" — click Save Changes to apply`);
    } catch {
      notify('File upload failed');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Title is required');
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: form.title.trim(),
          format: form.format,
          category: form.category.trim() || 'General',
          group: form.group.trim() || 'Flagship Releases',
          priceNgn: Math.max(0, Number(form.priceNgn) || 0),
          status: form.status,
          featured: form.featured,
          deliveryType: form.deliveryType,
          description: form.description,
          metadata: {
            ...(form.coverUrl ? { coverUrl: form.coverUrl } : {}),
            ...(form.fileName ? { fileName: form.fileName } : {}),
            ...(form.storedName ? { storedName: form.storedName } : {}),
            ...(form.bunnyPath ? { bunnyPath: form.bunnyPath } : {}),
            pwyw: isProPlan ? form.pwyw : false,
            preOrder: isProPlan ? form.preOrder : false,
            launchDate: isProPlan && form.preOrder ? form.launchDate || null : null,
          },
        }),
      });
      notify('Product changes saved');
      load();
    } catch (err: any) {
      notify(err?.message || 'Could not save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleAddKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keysInput.trim()) return;
    setAddingKeys(true);
    try {
      const res = await apiFetch<{ added: number }>(`/products/${encodeURIComponent(id)}/license-keys`, {
        method: 'POST',
        body: JSON.stringify({ keys: keysInput }),
      });
      notify(`Added ${res.added} license key(s)`);
      setKeysInput('');
      load();
    } catch (err: any) {
      notify(err?.message || 'Could not add license keys');
    } finally {
      setAddingKeys(false);
    }
  };

  const handleDeleteKey = async (keyId: string) => {
    try {
      await apiFetch(`/products/${encodeURIComponent(id)}/license-keys/${encodeURIComponent(keyId)}`, {
        method: 'DELETE',
      });
      notify('License key removed');
      load();
    } catch {
      notify('Could not delete key');
    }
  };

  const handleLaunchWaitlist = async () => {
    setLaunchingWaitlist(true);
    try {
      const res = await apiFetch<{ notifiedCount: number }>(
        `/products/${encodeURIComponent(id)}/launch-waitlist`,
        { method: 'POST' },
      );
      notify(`Product is live! Notified ${res.notifiedCount} waitlisted subscriber(s).`);
      load();
    } catch (err: any) {
      notify(err?.message || 'Could not launch waitlist');
    } finally {
      setLaunchingWaitlist(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="rounded-2xl bg-white border border-[#E7E4DA] p-12 text-center text-sm text-[#475569]">
        Loading product editor...
      </div>
    );
  }

  const coverPreview = resolveAssetUrl(form.coverUrl);
  const licenseKeys = product.licenseKeys || [];
  const unusedKeysCount = licenseKeys.filter((k) => !k.assigned).length;
  const waitlist = product.waitlist || [];
  const unnotifiedCount = waitlist.filter((w) => !w.notified).length;

  return (
    <div className="w-full space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DA]">
        <div className="space-y-1.5">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B1628]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
          </Link>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Edit <span className="ed-dash-accent">Product.</span>
          </h1>
          <p className="text-xs text-[#475569]">
            Update pricing, files, cover artwork, license keys, or launch your waitlist without
            breaking your product link.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Core Details Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#0B1628]">Product Details</h2>

            <div>
              <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Price (NGN)</label>
                <input
                  type="number"
                  min={0}
                  value={form.priceNgn}
                  onChange={(e) => setForm({ ...form, priceNgn: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-sm font-bold text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'active' | 'draft' | 'archived' })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white"
                >
                  <option value="active">Active (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1628] mb-1.5">Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3.5 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628] focus:bg-white resize-y"
              />
            </div>

            {/* Cover & File Swap */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F0EDE5]">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#0B1628]">Cover Artwork</label>
                {coverPreview && (
                  <img
                    src={coverPreview}
                    alt={form.title}
                    className="h-28 w-full rounded-xl object-cover border border-[#E7E4DA]"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D8D4C8] hover:border-[#0B1628] text-xs font-semibold text-[#0B1628] cursor-pointer">
                  <ImageIcon className="h-3.5 w-3.5" />
                  {uploadingCover ? 'Uploading...' : 'Swap cover image'}
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#0B1628]">Digital File</label>
                <p className="text-xs text-[#475569] font-mono truncate">
                  {form.fileName || 'No file attached yet'}
                </p>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D8D4C8] hover:border-[#0B1628] text-xs font-semibold text-[#0B1628] cursor-pointer">
                  <UploadCloud className="h-3.5 w-3.5" />
                  {uploadingFile ? 'Uploading...' : 'Upload new file'}
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Pro Options */}
            <div className="pt-4 border-t border-[#F0EDE5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                  Pro Selling Modes
                </span>
                {!isProPlan && (
                  <Link
                    href="/billing"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:underline"
                  >
                    <Lock className="h-3 w-3" /> Upgrade to Pro
                  </Link>
                )}
              </div>

              <label
                className={`flex items-center justify-between p-3 rounded-xl border border-[#E7E4DA] bg-[#FAF9F6] ${
                  isProPlan ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-bold text-[#0B1628]">Pay what you want</span>
                <input
                  type="checkbox"
                  disabled={!isProPlan}
                  checked={isProPlan && form.pwyw}
                  onChange={(e) => setForm({ ...form, pwyw: e.target.checked })}
                  className="h-4 w-4 accent-[#0B1628]"
                />
              </label>

              <label
                className={`flex items-center justify-between p-3 rounded-xl border border-[#E7E4DA] bg-[#FAF9F6] ${
                  isProPlan ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-bold text-[#0B1628]">Pre-order &amp; waitlist mode</span>
                <input
                  type="checkbox"
                  disabled={!isProPlan}
                  checked={isProPlan && form.preOrder}
                  onChange={(e) => setForm({ ...form, preOrder: e.target.checked })}
                  className="h-4 w-4 accent-[#0B1628]"
                />
              </label>

              {isProPlan && form.preOrder && (
                <input
                  type="date"
                  value={form.launchDate}
                  onChange={(e) => setForm({ ...form, launchDate: e.target.value })}
                  className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-xs text-[#0B1628]"
                />
              )}
            </div>
          </div>
        </form>

        {/* Right: Waitlist Launch + License Keys Pool */}
        <div className="lg:col-span-5 space-y-5">
          {/* Waitlist Launch Card */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-[#0D9488]" />
                <h2 className="text-sm font-bold text-[#0B1628]">Pre-Order Waitlist</h2>
              </div>
              <span className="font-mono text-xs font-bold text-[#0B1628]">
                {waitlist.length} joined
              </span>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Ready to launch? One click marks this product live and emails all{' '}
              <strong className="text-[#0B1628]">{unnotifiedCount}</strong> waiting subscriber(s)
              with a direct buy link.
            </p>

            <button
              type="button"
              onClick={handleLaunchWaitlist}
              disabled={launchingWaitlist || (!form.preOrder && unnotifiedCount === 0)}
              className="w-full h-10 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <BellRing className="h-3.5 w-3.5" />
              {launchingWaitlist
                ? 'Launching & notifying...'
                : `Launch & Notify Waitlist (${unnotifiedCount})`}
            </button>
          </div>

          {/* License Keys / Unique Access Codes Card */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#0D9488]" />
                <h2 className="text-sm font-bold text-[#0B1628]">License Keys &amp; Codes</h2>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F8F5] text-[#0D9488] font-mono text-[11px] font-bold">
                {unusedKeysCount} available
              </span>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Paste software keys, voucher codes, or plugin licenses (one per line). ZivanaHub
              automatically assigns and emails one unique key per verified purchase.
            </p>

            <form onSubmit={handleAddKeys} className="space-y-2.5">
              <textarea
                rows={4}
                value={keysInput}
                onChange={(e) => setKeysInput(e.target.value)}
                placeholder={'ZIV-PRO-1001\nZIV-PRO-1002\nZIV-PRO-1003'}
                className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] font-mono text-xs text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white resize-none"
              />
              <button
                type="submit"
                disabled={addingKeys || !keysInput.trim()}
                className="w-full h-10 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {addingKeys ? 'Adding keys...' : 'Add License Keys'}
              </button>
            </form>

            {licenseKeys.length > 0 && (
              <div className="pt-3 border-t border-[#F0EDE5] max-h-56 overflow-y-auto divide-y divide-[#F2EFE8]">
                {licenseKeys.map((k) => (
                  <div
                    key={k.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-bold text-[#0B1628] truncate">{k.code}</p>
                      {k.assigned && (
                        <p className="text-[11px] text-[#475569] truncate">
                          Assigned to {k.assignedToEmail} ({k.saleReference})
                        </p>
                      )}
                    </div>
                    {k.assigned ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488] shrink-0">
                        <Check className="h-3 w-3" /> Issued
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeleteKey(k.id)}
                        className="h-7 w-7 rounded-md border border-[#E5E2D9] text-[#64748B] hover:text-[#DC2626] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
