'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  CreditCard,
  Download,
  Filter,
  Globe,
  Instagram,
  KeyRound,
  LineChart,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  Terminal,
  Trash2,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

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
  storeSlug?: string;
  customDomain?: string;
  payoutBank?: string;
  payoutAccountMask?: string;
  paystackSubaccountCode?: string;
  instantFulfilment?: boolean;
  emailNotifications?: boolean;
}

type IntegrationTab = 'tools' | 'webhook' | 'domains' | 'mcp';

const TOOL_FIELDS: Record<
  string,
  { field: string; label: string; placeholder: string; type?: string }[]
> = {
  'whatsapp-cloud': [
    { field: 'phoneNumberId', label: 'WhatsApp Phone Number ID', placeholder: 'e.g. 109283746512345' },
    { field: 'accessToken', label: 'Permanent Cloud API Token', placeholder: 'EAAG...', type: 'password' },
  ],
  'instagram-dm': [
    { field: 'igBusinessId', label: 'Instagram Business Account ID', placeholder: 'e.g. 17841400000000000' },
    { field: 'triggerKeyword', label: 'Default Comment Trigger Keyword', placeholder: 'e.g. LINK or COURSE' },
    { field: 'accessToken', label: 'Meta Graph Access Token', placeholder: 'EAAG...', type: 'password' },
  ],
  'whatsapp-unofficial': [
    { field: 'phoneNumber', label: 'WhatsApp Number (with country code)', placeholder: 'e.g. +2348012345678' },
    { field: 'groupInviteUrl', label: 'Private Group Invite Link (optional)', placeholder: 'https://chat.whatsapp.com/...' },
  ],
  'telegram-bot': [
    { field: 'chatId', label: 'Telegram Channel / Group Chat ID', placeholder: 'e.g. -1001234567890' },
    { field: 'botUsername', label: 'Connected Bot', placeholder: '@zivanahub_bot' },
  ],
  'google-calendar': [
    { field: 'calendarId', label: 'Google Calendar Email / Booking Link', placeholder: 'e.g. studio@gmail.com or cal.com link' },
  ],
  openai: [
    { field: 'apiKey', label: 'OpenAI API Key', placeholder: 'sk-proj-...', type: 'password' },
    { field: 'model', label: 'Preferred Model', placeholder: 'e.g. gpt-4o-mini' },
  ],
  'claude-ai': [
    { field: 'apiKey', label: 'Anthropic API Key', placeholder: 'sk-ant-...', type: 'password' },
    { field: 'model', label: 'Preferred Model', placeholder: 'e.g. claude-3-5-sonnet-latest' },
  ],
  groq: [
    { field: 'apiKey', label: 'Groq API Key', placeholder: 'gsk_...', type: 'password' },
    { field: 'model', label: 'Preferred Model', placeholder: 'e.g. llama-3.3-70b-versatile' },
  ],
  'meta-pixel': [
    { field: 'pixelId', label: 'Meta Pixel ID', placeholder: 'e.g. 123456789012345' },
    { field: 'capiToken', label: 'Conversions API Token (optional)', placeholder: 'EAAG...', type: 'password' },
  ],
  'tiktok-pixel': [
    { field: 'pixelId', label: 'TikTok Pixel ID', placeholder: 'e.g. C9XXXXXXXXXXXXXX' },
  ],
  'snapchat-pixel': [
    { field: 'pixelId', label: 'Snapchat Pixel ID', placeholder: 'e.g. 12345678-xxxx-xxxx-xxxx' },
  ],
  'google-tag-manager': [
    { field: 'containerId', label: 'GTM Container ID', placeholder: 'e.g. GTM-XXXXXXX' },
  ],
  'google-analytics': [
    { field: 'gaId', label: 'GA4 Measurement ID', placeholder: 'e.g. G-XXXXXXXXXX' },
  ],
  convertkit: [
    { field: 'apiKey', label: 'Kit API Key', placeholder: 'Paste your Kit API key', type: 'password' },
    { field: 'formId', label: 'Kit Form ID', placeholder: 'e.g. 5432109' },
  ],
  mailchimp: [
    { field: 'apiKey', label: 'Mailchimp API Key', placeholder: 'xxxxx-us21', type: 'password' },
    { field: 'audienceId', label: 'Audience / List ID', placeholder: 'e.g. a1b2c3d4e5' },
  ],
};

const TOOL_GROUPS: Array<{ title: string; keys: string[] }> = [
  { title: 'Recommended', keys: ['whatsapp-cloud', 'instagram-dm'] },
  { title: 'WhatsApp and social', keys: ['whatsapp-unofficial', 'telegram-bot'] },
  { title: 'Calendar', keys: ['google-calendar'] },
  { title: 'AI inside ZivanaHub', keys: ['openai', 'claude-ai', 'groq'] },
  {
    title: 'Ads and tracking',
    keys: ['meta-pixel', 'tiktok-pixel', 'google-tag-manager', 'google-analytics', 'snapchat-pixel'],
  },
  { title: 'Email and CRM', keys: ['convertkit', 'mailchimp'] },
];

function ToolIconBadge({ toolKey }: { toolKey: string }) {
  const box =
    'h-10 w-10 rounded-xl bg-white border border-[#E7E4DA] shadow-2xs flex items-center justify-center shrink-0';

  switch (toolKey) {
    case 'whatsapp-cloud':
    case 'whatsapp-unofficial':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <path
              fill="#25D366"
              d="M16 3C8.82 3 3 8.82 3 16c0 2.31.61 4.48 1.68 6.36L3 29l6.85-1.64A12.93 12.93 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3Z"
            />
            <path
              fill="#FFF"
              d="M22.4 19.35c-.35-.18-2.06-1.02-2.38-1.13-.32-.12-.55-.18-.78.18-.23.35-.9 1.13-1.1 1.36-.2.23-.41.26-.76.09-.35-.18-1.48-.55-2.82-1.74-1.04-.93-1.75-2.08-1.95-2.43-.2-.35-.02-.54.15-.71.16-.16.35-.41.52-.61.18-.2.23-.35.35-.58.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.59-.28-.68-.57-.59-.78-.6h-.67c-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.9s1.25 3.37 1.42 3.6c.18.23 2.46 3.76 5.96 5.27.83.36 1.48.57 1.99.73.84.27 1.6.23 2.2.14.67-.1 2.06-.84 2.35-1.66.29-.81.29-1.51.2-1.66-.09-.15-.32-.23-.67-.41Z"
            />
          </svg>
        </div>
      );
    case 'instagram-dm':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <defs>
              <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FD5949" />
                <stop offset="50%" stopColor="#D6249F" />
                <stop offset="100%" stopColor="#285AEB" />
              </linearGradient>
            </defs>
            <rect x="3" y="3" width="26" height="26" rx="7" fill="url(#igGrad)" />
            <rect x="8.5" y="8.5" width="15" height="15" rx="4.5" fill="none" stroke="#FFF" strokeWidth="2.2" />
            <circle cx="16" cy="16" r="3.6" fill="none" stroke="#FFF" strokeWidth="2.2" />
            <circle cx="21.2" cy="10.8" r="1.2" fill="#FFF" />
          </svg>
        </div>
      );
    case 'telegram-bot':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <circle cx="16" cy="16" r="13" fill="#26A5E4" />
            <path
              fill="#FFF"
              d="M22.7 10.3 20.1 22c-.2.8-.7 1-1.4.6l-3.9-2.9-1.9 1.8c-.2.2-.4.4-.8.4l.3-4 7.3-6.6c.3-.3-.1-.4-.5-.2l-9 5.7-3.9-1.2c-.8-.3-.8-.8.2-1.2l15.1-5.8c.7-.3 1.3.2 1.1 1.2Z"
            />
          </svg>
        </div>
      );
    case 'google-calendar':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <rect x="4" y="4" width="24" height="24" rx="4" fill="#FFF" stroke="#4285F4" strokeWidth="2.2" />
            <path fill="#4285F4" d="M4 8a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v3H4V8Z" />
            <path fill="#EA4335" d="M22 22h6v2a4 4 0 0 1-4 4h-2v-6Z" />
            <path fill="#34A853" d="M4 22h6v6H8a4 4 0 0 1-4-4v-2Z" />
            <path fill="#FBBC05" d="M10 22h12v6H10v-6Z" />
            <text x="16" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1A73E8" fontFamily="system-ui, sans-serif">
              31
            </text>
          </svg>
        </div>
      );
    case 'openai':
      return (
        <div className={box}>
          <svg viewBox="0 0 24 24" className="h-5.5 w-5.5" fill="#111827" aria-hidden="true">
            <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9 5.98 5.98 0 0 0 4.5 2.01 6.06 6.06 0 0 0 5.77-4.2 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.73-7.08Zm-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.09 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.66Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.8.8 0 0 0-.39.68l-.01 6.72Zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
          </svg>
        </div>
      );
    case 'claude-ai':
      return (
        <div className="h-10 w-10 rounded-xl bg-[#D97757] flex items-center justify-center shrink-0 shadow-2xs">
          <svg viewBox="0 0 24 24" className="h-6 w-6" stroke="#FFF" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
            <line x1="12" y1="3.5" x2="12" y2="20.5" />
            <line x1="3.5" y1="12" x2="20.5" y2="12" />
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </div>
      );
    case 'groq':
      return (
        <div className="h-10 w-10 rounded-xl bg-[#F55036] flex items-center justify-center shrink-0 shadow-2xs">
          <svg viewBox="0 0 24 24" className="h-5.5 w-5.5" fill="#FFF" aria-hidden="true">
            <path d="M13 2 4.5 13.5H11L10 22l9.5-12H13l0-8Z" />
          </svg>
        </div>
      );
    case 'meta-pixel':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
            <path
              d="M7.2 21.5c-2.2 0-3.7-2-3.7-4.8 0-3.9 2.3-7.7 5.3-7.7 2.4 0 4.3 2 6.5 5.4l.7 1.1.7-1.1c2.2-3.4 4.1-5.4 6.5-5.4 3 0 5.3 3.8 5.3 7.7 0 2.8-1.5 4.8-3.7 4.8-2.1 0-3.7-1.6-5.7-4.8l-1.3-2.1-1.3 2.1c-2 3.2-3.6 4.8-5.7 4.8h-3.6Z"
              stroke="#0081FB"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      );
    case 'tiktok-pixel':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <path
              fill="#010101"
              d="M21.4 10.6a5.4 5.4 0 0 1-3.1-4.9h-3.2v13.8a2.7 2.7 0 1 1-1.9-2.6v-3.3a6 6 0 1 0 5.1 5.9v-7a8.5 8.5 0 0 0 5 1.6v-3.2c-.7 0-1.3-.1-1.9-.3Z"
            />
            <path
              fill="#25F4EE"
              d="M14.2 13.6a6 6 0 0 0-4.9 5.9 6 6 0 0 0 2.4 4.8 6 6 0 0 1-1.4-3.9 6 6 0 0 1 3.9-5.6v-1.2Z"
            />
            <path
              fill="#FE2C55"
              d="M22.3 11.4a5.4 5.4 0 0 1-3.1-4.9h-.9v13.8a2.7 2.7 0 0 1-2.7 2.7c-.5 0-1-.1-1.4-.4a2.7 2.7 0 0 0 5-1.4v-7a8.5 8.5 0 0 0 4.1 1.5v-3.2c-.4 0-.7-.6-1-1.1Z"
            />
          </svg>
        </div>
      );
    case 'google-tag-manager':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <path fill="#8AB4F8" d="M16 4 6 14l4.5 4.5L20.5 8.5 16 4Z" />
            <path fill="#4285F4" d="M16 4 26 14 16 24l-4.5-4.5L17 14l-5.5-5.5L16 4Z" />
            <path fill="#246FDB" d="M16 28a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
          </svg>
        </div>
      );
    case 'google-analytics':
      return (
        <div className={box}>
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <rect x="21" y="5" width="5" height="22" rx="2.5" fill="#F9AB00" />
            <rect x="13.5" y="12" width="5" height="15" rx="2.5" fill="#E37400" />
            <circle cx="8.5" cy="24.5" r="2.5" fill="#E37400" />
          </svg>
        </div>
      );
    case 'snapchat-pixel':
      return (
        <div className="h-10 w-10 rounded-xl bg-[#FFFC00] border border-[#E5E200] flex items-center justify-center shrink-0 shadow-2xs">
          <svg viewBox="0 0 24 24" className="h-5.5 w-5.5" fill="#FFF" stroke="#111827" strokeWidth="1.5" aria-hidden="true">
            <path d="M12 3.5c-3 0-5 2.1-5 5.1 0 .9.1 1.7.2 2.2-.3.2-.8.3-1.2.3-.4 0-.7.3-.7.7 0 .5.6.9 1.6 1.2-.2 1.2-1.2 2.5-2.9 3-.5.1-.6.6-.3.9.7.6 1.9.9 2.7 1 .2.5.4 1.1 1 1.1.7 0 1.4-.4 2.6-.4h4c1.2 0 1.9.4 2.6.4.6 0 .8-.6 1-1.1.8-.1 2-.4 2.7-1 .3-.3.2-.8-.3-.9-1.7-.5-2.7-1.8-2.9-3 1-.3 1.6-.7 1.6-1.2 0-.4-.3-.7-.7-.7-.4 0-.9-.1-1.2-.3.1-.5.2-1.3.2-2.2 0-3-2-5.1-5-5.1Z" />
          </svg>
        </div>
      );
    case 'convertkit':
      return (
        <div className="h-10 w-10 rounded-xl bg-[#111827] text-white flex items-center justify-center shrink-0 shadow-2xs font-extrabold text-sm tracking-tight">
          Kit
        </div>
      );
    case 'mailchimp':
      return (
        <div className="h-10 w-10 rounded-xl bg-[#FFE01B] border border-[#E5C912] text-[#111827] flex items-center justify-center shrink-0 shadow-2xs font-extrabold text-xs">
          MC
        </div>
      );
    default:
      return (
        <div className={box}>
          <Mail className="h-4.5 w-4.5 text-[#001F3F]" />
        </div>
      );
  }
}

export default function ConnectedToolsPage() {
  const { notify } = useApp();
  const [activeTab, setActiveTab] = useState<IntegrationTab>('tools');
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettingsSummary>({});
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [activeTool, setActiveTool] = useState<ToolItem | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'connected' | 'disconnected'>('all');

  // Webhooks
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
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [whLabel, setWhLabel] = useState('Zapier / Make Automation');
  const [whUrl, setWhUrl] = useState('');
  const [whSaving, setWhSaving] = useState(false);
  const [testingWhId, setTestingWhId] = useState<string | null>(null);

  // Domains
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [domainInput, setDomainInput] = useState('');
  const [savingDomain, setSavingDomain] = useState(false);

  // API & MCP
  const [apiKeys, setApiKeys] = useState<
    Array<{ id: string; label: string; keyPrefix: string; createdAt: string }>
  >([]);
  const [apiKeyLabel, setApiKeyLabel] = useState('Production REST / MCP Key');
  const [creatingKey, setCreatingKey] = useState(false);
  const [newlyCreatedSecret, setNewlyCreatedSecret] = useState<string | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const load = useCallback(async () => {
    try {
      const [toolsRes, settingsRes, whRes, keysRes] = await Promise.all([
        apiFetch<{ items: ToolItem[] }>('/workspace/tools').catch(() => ({ items: [] })),
        apiFetch<WorkspaceSettingsSummary>('/workspace/settings').catch(
          () => ({}) as WorkspaceSettingsSummary,
        ),
        apiFetch<{ items: typeof webhooks }>('/workspace/webhooks').catch(() => ({ items: [] })),
        apiFetch<{ items: typeof apiKeys }>('/workspace/api-keys').catch(() => ({ items: [] })),
      ]);
      setTools(toolsRes.items);
      setSettings(settingsRes);
      setDomainInput(settingsRes.customDomain || '');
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

  useEffect(() => {
    load();
  }, [load]);

  const saveToolConfig = async (tool: ToolItem, connect = true) => {
    setSavingId(tool.id);
    try {
      await apiFetch<ToolItem>(`/workspace/tools/${tool.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          connected: connect,
          config: drafts[tool.id] || {},
        }),
      });
      notify(connect ? `Connected ${tool.name}` : `Disconnected ${tool.name}`);
      setActiveTool(null);
      load();
    } catch {
      notify('Could not update integration right now');
    } finally {
      setSavingId(null);
    }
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
          url: whUrl.trim(),
          events: ['sale.paid', 'tip.received', 'payout.requested', 'order.shipped'],
        }),
      });
      setWhUrl('');
      setShowWebhookModal(false);
      notify('Webhook endpoint connected!');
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
      notify('Webhook removed');
      load();
    } catch {
      notify('Could not delete webhook');
    }
  };

  const saveCustomDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    setSavingDomain(true);
    try {
      await apiFetch('/workspace/settings', {
        method: 'PATCH',
        body: JSON.stringify({ customDomain: clean }),
      });
      setSettings((prev) => ({ ...prev, customDomain: clean }));
      setShowDomainModal(false);
      notify(clean ? `Custom domain ${clean} saved!` : 'Custom domain removed');
      load();
    } catch {
      notify('Could not save custom domain');
    } finally {
      setSavingDomain(false);
    }
  };

  const createApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await apiFetch<{ secretKey: string }>('/workspace/api-keys', {
        method: 'POST',
        body: JSON.stringify({ label: apiKeyLabel }),
      });
      setNewlyCreatedSecret(res.secretKey);
      notify('API key generated — copy it now!');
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

  const toolByKey = useMemo(() => {
    const map = new Map<string, ToolItem>();
    for (const t of tools) map.set(t.key, t);
    return map;
  }, [tools]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOL_GROUPS.map((group) => {
      const matched = group.keys
        .map((k) => toolByKey.get(k))
        .filter((t): t is ToolItem => Boolean(t))
        .filter((t) => {
          if (statusFilter === 'connected' && !t.connected) return false;
          if (statusFilter === 'disconnected' && t.connected) return false;
          if (!q) return true;
          return (
            t.name.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            group.title.toLowerCase().includes(q)
          );
        });
      return { title: group.title, items: matched };
    }).filter((g) => g.items.length > 0);
  }, [toolByKey, searchQuery, statusFilter]);

  const bankConnected = Boolean(
    settings.paystackSubaccountCode || (settings.payoutBank && settings.payoutAccountMask),
  );
  const handle = (settings.storeSlug || '').split('/').pop() || 'your-handle';

  const mcpConfigSnippet = JSON.stringify(
    {
      mcpServers: {
        zivanahub: {
          url: 'https://api.zivanahub.com/api',
          headers: {
            'x-api-key': newlyCreatedSecret || 'zvh_live_YOUR_API_KEY',
          },
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="space-y-6 w-full max-w-6xl pb-6">
      {/* Header */}
      <div>
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Connected <span className="ed-dash-accent">Tools.</span>
        </h1>
        <p className="text-[14px] text-[#374151] mt-1">
          Connect WhatsApp, Instagram, Telegram, AI models, ad pixels, webhooks, custom domains, and APIs.
        </p>
      </div>

      {/* Underline Navigation Tabs */}
      <div className="border-b border-[#E5E7EB] flex items-center gap-7 overflow-x-auto">
        {(
          [
            { id: 'tools', label: 'Tools' },
            { id: 'webhook', label: 'Webhook', count: webhooks.length },
            { id: 'domains', label: 'Domains', dot: Boolean(settings.customDomain) },
            { id: 'mcp', label: 'MCP & API', count: apiKeys.length },
          ] as Array<{ id: IntegrationTab; label: string; count?: number; dot?: boolean }>
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[14px] whitespace-nowrap transition cursor-pointer flex items-center gap-2 border-b-2 -mb-px ${
                isActive
                  ? 'text-[#111827] font-semibold border-[#111827]'
                  : 'text-[#4B5563] font-medium border-transparent hover:text-[#111827]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EFF6FF] text-[#0B1628]">
                  {tab.count}
                </span>
              )}
              {tab.dot && <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: TOOLS ==================== */}
      {activeTab === 'tools' && (
        <div className="space-y-8 pt-1">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[17px] font-bold text-[#111827]">Tools</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[12px] font-semibold text-[#374151]">
                {filteredGroups.reduce(
                  (acc, g) => acc + g.items.filter((i) => i.connected).length,
                  0,
                )}{' '}
                connected
              </span>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="h-4 w-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools..."
                  aria-label="Search tools"
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[13.5px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                />
              </div>
              <div className="relative">
                <Filter className="h-3.5 w-3.5 text-[#374151] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  aria-label="Filter tools by status"
                  className="h-10 pl-8 pr-7 rounded-xl bg-white border border-[#CBD5E1] text-[13px] font-semibold text-[#111827] cursor-pointer focus:outline-none focus:border-[#0B1628]"
                >
                  <option value="all">Filter: All</option>
                  <option value="connected">Connected</option>
                  <option value="disconnected">Not connected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Spacious 2-Column Grouped Cards */}
          {filteredGroups.length === 0 ? (
            <div className="rounded-2xl bg-[#F9FAFB] border border-[#D1D5DB] p-12 text-center">
              <p className="text-[15px] font-bold text-[#111827]">No matching tools found</p>
              <p className="text-[13.5px] text-[#4B5563] mt-1">
                Try clearing your search or switching the filter to All.
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              {filteredGroups.map((group) => (
                <section key={group.title} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[12.5px] font-bold text-[#374151] uppercase tracking-[0.06em]">
                      {group.title}
                    </h3>
                    <span className="text-[11.5px] font-medium text-[#64748B]">
                      {group.items.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {group.items.map((tool) => (
                      <div
                        key={tool.id}
                        className={`rounded-2xl bg-white border p-4 sm:p-5 flex items-start justify-between gap-4 transition hover:shadow-[0_8px_24px_rgba(11,22,40,0.06)] ${
                          tool.connected
                            ? 'border-[#6EE7B7] bg-[#ECFDF5]/20'
                            : 'border-[#D1D5DB] hover:border-[#0B1628]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <ToolIconBadge toolKey={tool.key} />
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[14.5px] font-bold text-[#111827]">
                                {tool.name}
                              </span>
                              {tool.connected && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Connected
                                </span>
                              )}
                            </div>
                            <p className="text-[13px] text-[#374151] leading-relaxed">
                              {tool.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTool(tool)}
                          className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold shrink-0 cursor-pointer transition ${
                            tool.connected
                              ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                              : 'bg-[#0B1628] hover:bg-[#001F3F] text-white'
                          }`}
                        >
                          {tool.connected ? 'Manage' : 'Connect'}
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Built-In Platform Infrastructure Strip */}
          <div className="pt-2 space-y-3">
            <h3 className="text-[12.5px] font-bold text-[#374151] uppercase tracking-[0.06em]">
              Built into ZivanaHub (Always On)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  title: 'Paystack & Cards',
                  status: bankConnected ? 'Active' : 'Setup bank',
                  ok: bankConnected,
                  href: '/settings?tab=payouts',
                  icon: CreditCard,
                },
                {
                  title: 'Private File Vault',
                  status: settings.instantFulfilment !== false ? 'Active' : 'Paused',
                  ok: settings.instantFulfilment !== false,
                  href: '/settings?tab=delivery',
                  icon: Download,
                },
                {
                  title: 'Buyer Email Receipts',
                  status: settings.emailNotifications !== false ? 'Active' : 'Paused',
                  ok: settings.emailNotifications !== false,
                  href: '/settings?tab=delivery',
                  icon: Mail,
                },
                {
                  title: 'Webhook Verification',
                  status: 'Active',
                  ok: true,
                  href: '/sales/orders',
                  icon: ShieldCheck,
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <Link
                    key={s.title}
                    href={s.href}
                    className="rounded-2xl bg-[#F9FAFB] border border-[#D1D5DB] px-4 py-3.5 flex items-center justify-between gap-2 hover:border-[#0B1628] hover:bg-white transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-8 w-8 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4 text-[#0B1628]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-[#111827] truncate">{s.title}</p>
                        <p
                          className={`text-[11.5px] font-semibold ${
                            s.ok ? 'text-[#065F46]' : 'text-[#9A3412]'
                          }`}
                        >
                          {s.status}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#4B5563] shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: WEBHOOK ==================== */}
      {activeTab === 'webhook' && (
        <div className="space-y-5">
          {webhooks.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] px-6 py-16 text-center space-y-4">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center">
                <Webhook className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-bold text-[#16191D]">
                  Connect ZivanaHub to your other apps
                </h2>
                <p className="text-xs text-[#64686F] leading-relaxed">
                  Send new sales, tips, and leads out to Zapier, Make, or n8n — or trigger workflows
                  automatically whenever someone buys your products or joins your communities.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWebhookModal(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                Add webhook
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#16191D]">Outbound Webhooks</h2>
                  <p className="text-xs text-[#64686F]">
                    Signed with HMAC-SHA256 (<code className="font-mono">x-zivanahub-signature</code>) on every sale, tip, and payout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWebhookModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add webhook
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
                {webhooks.map((wh) => (
                  <div
                    key={wh.id}
                    className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-[#16191D]">{wh.label}</p>
                        {wh.lastStatusCode && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              wh.lastStatusCode >= 200 && wh.lastStatusCode < 300
                                ? 'bg-[#E7F5EE] text-[#147A52]'
                                : 'bg-[#FCE8E6] text-[#B91C1C]'
                            }`}
                          >
                            HTTP {wh.lastStatusCode}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-[#475569] break-all">{wh.url}</p>
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {wh.events.map((ev) => (
                          <span
                            key={ev}
                            className="px-2 py-0.5 rounded-md bg-[#FAF9F6] border border-[#E7E4DA] text-[10px] font-mono text-[#64686F]"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(wh.secret);
                          notify('Webhook signing secret copied');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E7E4DA] text-xs font-semibold text-[#16191D] hover:bg-[#FAF9F6] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Secret
                      </button>
                      <button
                        type="button"
                        disabled={testingWhId === wh.id}
                        onClick={() => testWebhook(wh.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EDF2F8] text-[#001F3F] text-xs font-semibold hover:bg-[#E1EBF5] cursor-pointer disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {testingWhId === wh.id ? 'Testing...' : 'Test'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteWebhook(wh.id)}
                        className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                        title="Delete webhook"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: DOMAINS ==================== */}
      {activeTab === 'domains' && (
        <div className="space-y-5">
          {!settings.customDomain ? (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] px-6 py-16 text-center space-y-4">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center">
                <Globe className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-bold text-[#16191D]">Use your own web address</h2>
                <p className="text-xs text-[#64686F] leading-relaxed">
                  For your store, your product pages, and the emails you send. Your free{' '}
                  <span className="font-mono font-semibold text-[#16191D]">
                    {handle}.zivanahub.com
                  </span>{' '}
                  address always stays active.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDomainModal(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer transition"
              >
                <Plus className="h-4 w-4" />
                Add domain
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#E7F5EE] text-[#147A52] flex items-center justify-center">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold font-mono text-[#16191D]">
                        {settings.customDomain}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E7F5EE] text-[#147A52] border border-[#CBEAD9]">
                        Configured
                      </span>
                    </div>
                    <p className="text-xs text-[#64686F] mt-0.5">
                      Points to your ZivanaHub storefront (<span className="font-mono">{handle}.zivanahub.com</span>)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDomainModal(true)}
                  className="px-4 py-2 rounded-xl border border-[#E2DFD5] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                >
                  Change domain
                </button>
              </div>

              <div className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] p-4 space-y-3">
                <p className="text-xs font-bold text-[#16191D]">DNS Setup Instructions</p>
                <p className="text-xs text-[#64686F]">
                  Add this CNAME record in your domain registrar (Namecheap, Cloudflare, GoDaddy, or WhoGoHost):
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono bg-white border border-[#E7E4DA] rounded-xl p-3">
                  <div>
                    <p className="text-[10px] uppercase text-[#8C9098]">Type</p>
                    <p className="font-bold text-[#16191D]">CNAME</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[#8C9098]">Host / Name</p>
                    <p className="font-bold text-[#16191D]">@ or store</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-[#8C9098]">Value / Target</p>
                    <p className="font-bold text-[#001F3F]">cname.vercel-dns.com</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 4: MCP & API ==================== */}
      {activeTab === 'mcp' && (
        <div className="space-y-6">
          {/* Developer API Keys */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center shrink-0">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#16191D]">Developer REST API &amp; MCP Keys</h2>
                  <p className="text-xs text-[#64686F] mt-0.5">
                    Generate secret API keys (<code className="font-mono">zvh_live_...</code>) to connect AI assistants, mobile apps, or custom storefronts.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={createApiKey} className="flex flex-wrap items-center gap-2.5">
              <input
                value={apiKeyLabel}
                onChange={(e) => setApiKeyLabel(e.target.value)}
                placeholder="Key label (e.g. Claude MCP or Production App)"
                className="flex-1 min-w-[220px] h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs text-[#16191D] focus:outline-none focus:border-[#001F3F]"
              />
              <button
                type="submit"
                disabled={creatingKey}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                {creatingKey ? 'Generating...' : 'Generate API key'}
              </button>
            </form>

            {newlyCreatedSecret && (
              <div className="rounded-xl bg-[#E7F5EE] border border-[#CBEAD9] p-4 space-y-2">
                <p className="text-xs font-bold text-[#147A52]">
                  Copy your new secret key now — it won&apos;t be shown again:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono bg-white border border-[#CBEAD9] rounded-lg px-3 py-2 text-[#0B1628] break-all">
                    {newlyCreatedSecret}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(newlyCreatedSecret);
                      notify('API key copied!');
                    }}
                    className="px-3 py-2 rounded-lg bg-[#147A52] text-white text-xs font-semibold cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}

            {apiKeys.length > 0 && (
              <div className="rounded-xl border border-[#ECE9E0] divide-y divide-[#F0EDE5]">
                {apiKeys.map((k) => (
                  <div key={k.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#16191D]">{k.label}</p>
                      <p className="text-[11px] font-mono text-[#64686F]">
                        {k.keyPrefix}•••••••••••••••• · Created {k.createdAt.slice(0, 10)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => revokeApiKey(k.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* MCP Client Config Snippet */}
          <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-4.5 w-4.5 text-[#001F3F]" />
                <div>
                  <h3 className="text-sm font-bold text-[#16191D]">MCP &amp; AI Agent Quick-Start</h3>
                  <p className="text-xs text-[#64686F]">
                    Connect Claude Desktop, Cursor, or your custom AI agent to query products, sales, and customers.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(mcpConfigSnippet);
                  setCopiedSnippet(true);
                  notify('MCP config copied');
                  setTimeout(() => setCopiedSnippet(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
              >
                {copiedSnippet ? <Check className="h-3.5 w-3.5 text-[#147A52]" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedSnippet ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
            <pre className="rounded-xl bg-[#0B1628] text-[#E2E8F0] text-xs font-mono p-4 overflow-x-auto leading-relaxed">
              {mcpConfigSnippet}
            </pre>
          </div>
        </div>
      )}

      {/* ==================== MODAL: CONFIGURE TOOL ==================== */}
      {activeTool && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ToolIconBadge toolKey={activeTool.key} />
                <div>
                  <h3 className="text-base font-bold text-[#16191D]">{activeTool.name}</h3>
                  <p className="text-xs text-[#64686F]">{activeTool.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTool(null)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {(TOOL_FIELDS[activeTool.key] || []).map((f) => (
                <div key={f.field}>
                  <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                    {f.label}
                  </label>
                  <input
                    type={f.type || 'text'}
                    value={drafts[activeTool.id]?.[f.field] || ''}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [activeTool.id]: {
                          ...(prev[activeTool.id] || {}),
                          [f.field]: e.target.value,
                        },
                      }))
                    }
                    placeholder={f.placeholder}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono text-[#16191D] focus:outline-none focus:bg-white focus:border-[#001F3F]"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0EDE5]">
              {activeTool.connected ? (
                <button
                  type="button"
                  disabled={savingId === activeTool.id}
                  onClick={() => saveToolConfig(activeTool, false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                >
                  Disconnect
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTool(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingId === activeTool.id}
                  onClick={() => saveToolConfig(activeTool, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingId === activeTool.id ? 'Saving...' : 'Save & Connect'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD WEBHOOK ==================== */}
      {showWebhookModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={addWebhook}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#16191D]">Add Webhook Endpoint</h3>
              <button
                type="button"
                onClick={() => setShowWebhookModal(false)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Label</label>
                <input
                  value={whLabel}
                  onChange={(e) => setWhLabel(e.target.value)}
                  placeholder="e.g. Zapier Sales Sync"
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Endpoint URL (HTTPS)
                </label>
                <input
                  type="url"
                  value={whUrl}
                  onChange={(e) => setWhUrl(e.target.value)}
                  placeholder="https://hooks.zapier.com/hooks/catch/..."
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowWebhookModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={whSaving}
                className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {whSaving ? 'Adding...' : 'Add webhook'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: ADD / EDIT DOMAIN ==================== */}
      {showDomainModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={saveCustomDomain}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#16191D]">Connect Custom Domain</h3>
              <button
                type="button"
                onClick={() => setShowDomainModal(false)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Domain name
              </label>
              <input
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="e.g. store.yourbrand.com"
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
              />
              <p className="text-[11px] text-[#64686F] mt-1.5">
                Leave empty and save to disconnect your custom domain.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDomainModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingDomain}
                className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingDomain ? 'Saving...' : 'Save domain'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
