'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Download,
  KeyRound,
  LayoutGrid,
  Mail,
  Plug,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Webhook,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PlanGate } from '@/components/PlanGate';

interface ToolItem {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  statusLabel: string;
  config?: Record<string, string> | null;
}

interface WorkspaceSettingsSummary {
  studioName?: string;
  payoutBank?: string;
  payoutAccountMask?: string;
  paystackSubaccountCode?: string;
  instantFulfilment?: boolean;
  emailNotifications?: boolean;
}

const TOOL_FIELDS: Record<string, { field: string; label: string; placeholder: string }[]> = {
  'meta-pixel': [
    { field: 'pixelId', label: 'Meta Pixel ID', placeholder: 'e.g. 123456789012345' },
  ],
  'google-analytics': [
    { field: 'gaId', label: 'GA4 Measurement ID', placeholder: 'e.g. G-XXXXXXXXXX' },
  ],
  convertkit: [
    { field: 'apiKey', label: 'Kit API Key', placeholder: 'Paste your Kit API key' },
    { field: 'formId', label: 'Kit Form ID', placeholder: 'e.g. 5432109' },
  ],
  mailchimp: [
    { field: 'apiKey', label: 'Mailchimp API Key', placeholder: 'xxxxx-us21' },
    { field: 'audienceId', label: 'Audience / List ID', placeholder: 'e.g. a1b2c3d4e5' },
  ],
  'tiktok-pixel': [
    { field: 'pixelId', label: 'TikTok Pixel ID', placeholder: 'e.g. C9XXXXXXXXXXXXXX' },
  ],
  'snapchat-pixel': [
    { field: 'pixelId', label: 'Snapchat Pixel ID', placeholder: 'e.g. 12345678-xxxx-xxxx-xxxx' },
  ],
  'google-calendar': [
    { field: 'calendarId', label: 'Google Calendar Email / Booking Link', placeholder: 'e.g. studio@gmail.com or cal link' },
  ],
};

function StatusPill({ active, label }: { active: boolean; label?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
        active
          ? 'bg-[#E7F5EE] text-[#147A52] border border-[#CBEAD9]'
          : 'bg-[#FEF4E6] text-[#B86A11] border border-[#F8DFBD]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#147A52]' : 'bg-[#D97736]'}`}
      />
      {label || (active ? 'Active' : 'Setup Pending')}
    </span>
  );
}

export default function ConnectedToolsPage() {
  const { notify } = useApp();
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettingsSummary>({});
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showApps, setShowApps] = useState(false);
  const [webhooks, setWebhooks] = useState<
    Array<{
      id: string;
      label: string;
      url: string;
      secret: string;
      events: string[];
      lastTriggeredAt: string | null;
      lastStatusCode: number | null;
    }>
  >([]);
  const [whLabel, setWhLabel] = useState('Zapier / Make Automation');
  const [whUrl, setWhUrl] = useState('');
  const [whSaving, setWhSaving] = useState(false);
  const [testingWhId, setTestingWhId] = useState<string | null>(null);
  const [apiKeys, setApiKeys] = useState<
    Array<{ id: string; label: string; keyPrefix: string; createdAt: string }>
  >([]);
  const [apiKeyLabel, setApiKeyLabel] = useState('Production REST API Key');
  const [creatingKey, setCreatingKey] = useState(false);
  const [newlyCreatedSecret, setNewlyCreatedSecret] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [toolsRes, settingsRes, whRes, keysRes] = await Promise.all([
        apiFetch<{ items: ToolItem[] }>('/workspace/tools').catch(() => ({ items: [] })),
        apiFetch<WorkspaceSettingsSummary>('/workspace/settings').catch(() => ({})),
        apiFetch<{ items: typeof webhooks }>('/workspace/webhooks').catch(() => ({ items: [] })),
        apiFetch<{ items: typeof apiKeys }>('/workspace/api-keys').catch(() => ({ items: [] })),
      ]);
      setTools(toolsRes.items);
      setSettings(settingsRes);
      setWebhooks(whRes.items || []);
      setApiKeys(keysRes.items || []);
      const nextDrafts: Record<string, Record<string, string>> = {};
      for (const t of toolsRes.items) {
        nextDrafts[t.id] = { ...(t.config || {}) };
      }
      setDrafts(nextDrafts);
    } catch {
      setTools([]);
    }
  }, []);

  const createApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await apiFetch<{ secretKey: string }>('/workspace/api-keys', {
        method: 'POST',
        body: JSON.stringify({ label: apiKeyLabel }),
      });
      setNewlyCreatedSecret(res.secretKey);
      notify('API key created — copy it now!');
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create API key.');
    } finally {
      setCreatingKey(false);
    }
  };

  const revokeApiKey = async (id: string) => {
    await apiFetch(`/workspace/api-keys/${id}`, { method: 'DELETE' });
    notify('API key revoked');
    load();
  };

  const addWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whUrl.trim()) return;
    setWhSaving(true);
    try {
      await apiFetch('/workspace/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          label: whLabel,
          url: whUrl,
          events: ['sale.paid', 'tip.received', 'payout.requested', 'order.shipped'],
        }),
      });
      setWhUrl('');
      notify('Zapier / Make webhook added!');
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add webhook.');
    } finally {
      setWhSaving(false);
    }
  };

  const testWebhook = async (id: string) => {
    setTestingWhId(id);
    try {
      const res = await apiFetch<{ ok: boolean; message: string }>(`/workspace/webhooks/${id}/test`, {
        method: 'POST',
      });
      notify(res.message);
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Webhook test failed.');
    } finally {
      setTestingWhId(null);
    }
  };

  const deleteWebhook = async (id: string) => {
    try {
      await apiFetch(`/workspace/webhooks/${id}`, { method: 'DELETE' });
      notify('Webhook deleted');
      load();
    } catch {
      notify('Could not delete webhook');
    }
  };

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (tool: ToolItem) => {
    try {
      const updated = await apiFetch<ToolItem>(`/workspace/tools/${tool.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          connected: !tool.connected,
          config: drafts[tool.id] || {},
        }),
      });
      notify(updated.connected ? `Connected ${updated.name}` : `Disconnected ${updated.name}`);
      load();
    } catch {
      notify('Could not update tool status');
    }
  };

  const saveConfig = async (tool: ToolItem) => {
    setSavingId(tool.id);
    try {
      await apiFetch<ToolItem>(`/workspace/tools/${tool.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          connected: true,
          config: drafts[tool.id] || {},
        }),
      });
      notify(`Saved & activated ${tool.name}`);
      load();
    } catch {
      notify('Could not save tool configuration');
    } finally {
      setSavingId(null);
    }
  };

  const bankConnected = Boolean(
    settings.paystackSubaccountCode || (settings.payoutBank && settings.payoutAccountMask),
  );
  const senderStudio = settings.studioName?.trim() || 'Your Store';
  const connectedAppCount = tools.filter((t) => t.connected).length;

  const coreServices = [
    {
      title: 'Card, Bank Transfer & USSD Checkout',
      category: 'Payments & Payouts',
      active: bankConnected,
      statusText: bankConnected ? 'Active' : 'Setup Pending',
      description: bankConnected
        ? `Connected to ${settings.payoutBank}${settings.payoutAccountMask ? ` (${settings.payoutAccountMask})` : ''}. Accepts cards, bank transfers, USSD, and mobile money with automatic payouts.`
        : 'Accepts cards, transfers & mobile money across Africa and globally. Connect your settlement bank account to receive automatic payouts.',
      ctaLabel: 'Manage payout bank',
      href: '/settings',
      icon: CreditCard,
      iconBg: 'bg-[#E7F5EE] text-[#147A52]',
    },
    {
      title: 'Protected File Delivery',
      category: 'Digital Downloads',
      active: settings.instantFulfilment !== false,
      statusText: settings.instantFulfilment !== false ? 'Active' : 'Paused',
      description:
        'Private cloud vaults unlock signed download links and hosted course streams automatically right after payment confirmation.',
      ctaLabel: 'Configure delivery',
      href: '/settings',
      icon: Download,
      iconBg: 'bg-[#E8EEF5] text-[#001F3F]',
    },
    {
      title: 'Automated Buyer Receipts',
      category: 'Customer Emails',
      active: settings.emailNotifications !== false,
      statusText: settings.emailNotifications !== false ? 'Active' : 'Paused',
      description: `Dispatches branded order confirmations and instant access links from "${senderStudio} via ZivanaHub" right after checkout.`,
      ctaLabel: 'Edit sender name',
      href: '/settings',
      icon: Mail,
      iconBg: 'bg-[#FEF4E6] text-[#B86A11]',
    },
    {
      title: 'Payment Verification & Safety',
      category: 'Store Security',
      active: true,
      statusText: 'Active',
      description:
        'Verifies Paystack, Flutterwave, and Stripe webhooks server-side before unlocking digital files, QR passes, or community invites.',
      ctaLabel: 'View orders',
      href: '/sales/orders',
      icon: ShieldCheck,
      iconBg: 'bg-[#F0ECFA] text-[#5B3CC4]',
    },
  ];

  return (
    <div className="space-y-7 w-full">
      <div className="pb-5 border-b border-[#E7E4DA]">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Connected Tools &amp; <span className="ed-dash-accent">Services.</span>
        </h1>
        <p className="text-[13.5px] text-[#475569] mt-1">
          Live payment, delivery, and customer receipt status synced with your ZivanaHub store settings.
        </p>
      </div>

      {/* 2x2 Core Platform Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {coreServices.map((svc) => {
          const Icon = svc.icon;
          return (
            <div
              key={svc.title}
              className="rounded-2xl bg-white border border-[#E7E4DA] p-6 flex flex-col justify-between gap-4 hover:border-[#0B1628]/35 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="h-10 w-10 rounded-xl bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-bold text-[#0B1628] leading-snug">
                        {svc.title}
                      </h2>
                      <p className="text-xs text-[#475569] mt-0.5">{svc.category}</p>
                    </div>
                  </div>
                  <StatusPill active={svc.active} label={svc.statusText} />
                </div>

                <div className="mt-4 pt-4 border-t border-[#F0EDE5]">
                  <p className="text-[13px] text-[#334155] leading-relaxed">{svc.description}</p>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Link
                  href={svc.href}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D8D4C8] hover:border-[#0B1628] hover:bg-[#FAF9F6] text-xs font-semibold text-[#0B1628] transition"
                >
                  {svc.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Horizontal Strip — Marketing Pixels & Email Apps */}
      <div className="zivana-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowApps((prev) => !prev)}
          className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#FAF9F6] transition cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="h-10 w-10 rounded-xl bg-[#E8F4F2] text-[#0F6E56] flex items-center justify-center shrink-0">
              <LayoutGrid className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[14.5px] font-bold text-[#16191D]">
                Marketing Pixels, Email Apps &amp; Community Bots
              </h2>
              <p className="text-xs text-[#64686F] mt-0.5">
                Meta Pixel, Google Analytics 4, Kit (ConvertKit), Mailchimp, and automated delivery hooks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="px-3 py-1 rounded-full bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#4B4F56]">
              {connectedAppCount > 0 ? `${connectedAppCount} Active` : 'Configure Apps'}
            </span>
            {showApps ? (
              <ChevronUp className="h-4 w-4 text-[#64686F]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#64686F]" />
            )}
          </div>
        </button>

        {showApps && (
          <div className="px-6 pb-6 pt-4 border-t border-[#F0EDE5] bg-[#FCFBF9]">
            <PlanGate
              feature="pixels_crm"
              requiredPlan="pro"
              title="Pixels, Analytics & CRM Automations"
              description="Inject Meta Pixel & GA4 on your storefront and automatically sync every buyer to Kit (ConvertKit) and Mailchimp."
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tools.map((tool) => {
                  const fields = TOOL_FIELDS[tool.key] || [];
                  const cfg = drafts[tool.id] || {};
                  return (
                    <div
                      key={tool.id}
                      className="rounded-2xl bg-white border border-[#ECE9E0] p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="h-9 w-9 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center shrink-0">
                              <Plug className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="text-sm font-bold text-[#16191D]">{tool.name}</h3>
                              <p className="text-[11px] text-[#64686F]">{tool.category}</p>
                            </div>
                          </div>
                          <StatusPill active={tool.connected} label={tool.statusLabel} />
                        </div>

                        <p className="text-xs text-[#64686F] mt-3 leading-relaxed">
                          {tool.description}
                        </p>

                        {fields.length > 0 && (
                          <div className="mt-3.5 space-y-2.5">
                            {fields.map((f) => (
                              <div key={f.field}>
                                <label className="block text-[11px] font-semibold text-[#4B4F56] mb-1">
                                  {f.label}
                                </label>
                                <input
                                  type="text"
                                  value={cfg[f.field] || ''}
                                  onChange={(e) =>
                                    setDrafts((prev) => ({
                                      ...prev,
                                      [tool.id]: {
                                        ...(prev[tool.id] || {}),
                                        [f.field]: e.target.value,
                                      },
                                    }))
                                  }
                                  placeholder={f.placeholder}
                                  className="w-full h-9 px-3 rounded-lg bg-[#F7F6F2] border border-[#E5E2D9] text-xs font-mono focus:outline-none focus:border-[#001F3F]"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-end gap-2">
                        {fields.length > 0 && (
                          <button
                            onClick={() => saveConfig(tool)}
                            disabled={savingId === tool.id}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E8EEF5] text-[#001F3F] hover:bg-[#DAE5F2] text-xs font-semibold transition cursor-pointer"
                          >
                            <Save className="h-3 w-3" />
                            {savingId === tool.id ? 'Saving...' : 'Save'}
                          </button>
                        )}
                        <button
                          onClick={() => toggle(tool)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                            tool.connected
                              ? 'bg-[#F2F0EA] text-[#16191D] hover:bg-[#E7E4DA]'
                              : 'bg-[#001F3F] text-white hover:bg-[#00152B]'
                          }`}
                        >
                          {tool.connected ? 'Disconnect' : 'Connect'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </PlanGate>
          </div>
        )}
      </div>
      {/* Zapier & Make Outbound Webhooks (5,000+ App Automations) */}
      <div className="zivana-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="h-10 w-10 rounded-xl bg-[#001F3F] text-[#5EEAD4] flex items-center justify-center shrink-0">
              <Webhook className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold text-[#16191D]">
                Zapier &amp; Make Outbound Webhooks
              </h2>
              <p className="text-xs text-[#64686F] mt-0.5">
                Connect ZivanaHub to Google Sheets, WhatsApp, Notion, Slack &amp; 5,000+ apps. Signed with HMAC-SHA256 on every sale, tip, payout &amp; shipment.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={addWebhook} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            value={whLabel}
            onChange={(e) => setWhLabel(e.target.value)}
            placeholder="Label (e.g. Zapier Google Sheets)"
            className="sm:col-span-3 h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] text-xs font-medium text-[#16191D] focus:outline-none focus:border-[#001F3F]"
          />
          <input
            type="url"
            required
            value={whUrl}
            onChange={(e) => setWhUrl(e.target.value)}
            placeholder="https://hooks.zapier.com/hooks/catch/..."
            className="sm:col-span-7 h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] text-xs font-mono text-[#16191D] focus:outline-none focus:border-[#001F3F]"
          />
          <button
            type="submit"
            disabled={whSaving}
            className="sm:col-span-2 h-10 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {whSaving ? 'Adding...' : 'Add Webhook'}
          </button>
        </form>

        {webhooks.length > 0 && (
          <div className="space-y-2.5">
            {webhooks.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-[#ECE9E0] bg-[#FAF9F6] p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0B1628]">{w.label}</span>
                    {w.lastStatusCode != null && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          w.lastStatusCode >= 200 && w.lastStatusCode < 300
                            ? 'bg-[#E6F8F5] text-[#0F766E]'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        HTTP {w.lastStatusCode || 'ERR'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-[#64748B] truncate max-w-md">{w.url}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(w.secret);
                      notify('Webhook signing secret copied!');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E2D9] text-[11px] font-semibold text-[#0B1628] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Secret
                  </button>
                  <button
                    type="button"
                    disabled={testingWhId === w.id}
                    onClick={() => testWebhook(w.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="h-3 w-3" /> {testingWhId === w.id ? 'Sending...' : 'Send Test'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWebhook(w.id)}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Developer REST API Keys */}
      <div className="zivana-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-[#E6F8F5] text-[#0F766E] flex items-center justify-center shrink-0">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#0B1628]">
                Developer REST API Keys
              </h2>
              <p className="text-xs text-[#64748B]">
                Connect external websites, custom checkouts, or automations to your ZivanaHub
                storefront via Bearer API keys.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={createApiKey} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={apiKeyLabel}
            onChange={(e) => setApiKeyLabel(e.target.value)}
            placeholder="Key label (e.g. Website Storefront Sync)"
            className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E2D9] text-xs font-medium text-[#16191D] focus:outline-none focus:border-[#001F3F]"
          />
          <button
            type="submit"
            disabled={creatingKey}
            className="h-10 px-5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-60 shrink-0"
          >
            {creatingKey ? 'Generating...' : 'Generate API Key'}
          </button>
        </form>

        {newlyCreatedSecret && (
          <div className="rounded-xl bg-[#E6F8F5] border border-[#99F6E4] p-4 space-y-2">
            <p className="text-xs font-extrabold text-[#0F766E]">
              Copy your new secret API key now — it won&apos;t be shown again:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs font-mono bg-white border border-[#CBEAD9] rounded-lg px-3 py-2 text-[#0B1628] break-all">
                {newlyCreatedSecret}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(newlyCreatedSecret);
                  notify('API secret key copied!');
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#001F3F] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
          </div>
        )}

        {apiKeys.length > 0 && (
          <div className="space-y-2">
            {apiKeys.map((k) => (
              <div
                key={k.id}
                className="rounded-xl border border-[#ECE9E0] bg-[#FAF9F6] px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B1628]">{k.label}</p>
                  <p className="text-[11px] font-mono text-[#64748B]">{k.keyPrefix}</p>
                </div>
                <button
                  type="button"
                  onClick={() => revokeApiKey(k.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
