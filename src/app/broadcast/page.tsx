'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bold,
  Check,
  Clock,
  Info,
  Italic,
  Link2,
  List,
  Mail,
  MessageSquare,
  Monitor,
  Plus,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface ContactListSummary {
  id: string;
  name: string;
  contactsCount: number;
}

interface BroadcastItem {
  id: string;
  channel: string;
  subject: string;
  previewText?: string | null;
  body: string;
  status: string;
  scheduledAt?: string | null;
  recipientsCount: number;
  sentCount: number;
  createdAt: string;
}

const TEMPLATES: Record<
  string,
  { label: string; description: string; subject: string; preview: string; body: string }
> = {
  none: {
    label: 'No template',
    description: 'Start from a blank message.',
    subject: '',
    preview: '',
    body: '',
  },
  launch: {
    label: 'Product Launch',
    description: 'Announce a new digital product, course, or service.',
    subject: 'It is finally live, {{first_name}}',
    preview: 'Early-bird access is open right now — grab yours before it closes.',
    body: 'Hi {{first_name}},\n\nI have been working on something special for months and today it is officially live.\n\nInside, you will get instant access to everything you need to level up faster.\n\nClick the button below to check it out today.\n\nWarmly,',
  },
  newsletter: {
    label: 'Weekly Newsletter',
    description: 'Share curated tips, stories, and resources with subscribers.',
    subject: '3 things I learned this week, {{first_name}}',
    preview: 'Quick notes, resources, and what I am building next.',
    body: 'Hey {{first_name}},\n\nHere are 3 quick insights I wanted to share with you this week:\n\n- Lesson 1:\n- Lesson 2:\n- Lesson 3:\n\nHit reply and let me know which one resonated most with you.',
  },
  flash_sale: {
    label: 'Flash Sale / Discount',
    description: 'Run a limited-time subscriber offer or coupon drop.',
    subject: '48-hour exclusive offer for you, {{first_name}}',
    preview: 'Use your subscriber discount before midnight tomorrow.',
    body: 'Hi {{first_name}},\n\nAs a thank you for being part of my community, I am unlocking a 48-hour flash discount on my store.\n\nDo not miss out — grab your copy before the timer runs out.',
  },
  event: {
    label: 'Live Event / Webinar Reminder',
    description: 'Remind attendees ahead of your class, workshop, or live call.',
    subject: 'We go live soon, {{first_name}}',
    preview: 'Save your seat and bring your questions.',
    body: 'Hi {{first_name}},\n\nJust a quick reminder that our live session is coming up soon.\n\nMake sure you have your notebook ready — I will be answering questions live at the end.',
  },
};

export default function BroadcastPage() {
  const { notify } = useApp();
  const [mode, setMode] = useState<'overview' | 'create'>('overview');
  const [activeTab, setActiveTab] = useState<'broadcasts' | 'templates' | 'channels'>('broadcasts');
  const [loading, setLoading] = useState(true);
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [lists, setLists] = useState<ContactListSummary[]>([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const [senderName, setSenderName] = useState('Your Studio');
  const [senderEmail, setSenderEmail] = useState('studio@mail.zivanahub.com');
  const [creatorFirstName, setCreatorFirstName] = useState('Friend');

  // Composer state
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('email');
  const [selectedAudience, setSelectedAudience] = useState<string[]>(['all_contacts']);
  const [showExclude, setShowExclude] = useState(false);
  const [excludedLists, setExcludedLists] = useState<string[]>([]);
  const [subject, setSubject] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [template, setTemplate] = useState('none');
  const [body, setBody] = useState('');
  const [scheduleMode, setScheduleMode] = useState<'now' | 'schedule'>('now');
  const [scheduledAt, setScheduledAt] = useState('');
  const [sending, setSending] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  // Preview state
  const [previewTab, setPreviewTab] = useState<'email' | 'lockscreen'>('email');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const load = useCallback(async () => {
    try {
      const [bcRes, contactsRes] = await Promise.all([
        apiFetch<{
          senderName: string;
          senderEmail: string;
          creatorName: string;
          items: BroadcastItem[];
        }>('/broadcasts'),
        apiFetch<{ contacts: Array<{ id: string }>; lists: ContactListSummary[] }>('/contacts'),
      ]);
      setBroadcasts(bcRes.items || []);
      setSenderName(bcRes.senderName || 'Your Studio');
      setSenderEmail(bcRes.senderEmail || 'studio@mail.zivanahub.com');
      setCreatorFirstName((bcRes.creatorName || 'Friend').split(' ')[0] || 'Friend');
      setLists(contactsRes.lists || []);
      setTotalContacts((contactsRes.contacts || []).length);
    } catch {
      setBroadcasts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const audienceLabelMap = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    map.set('all_contacts', { label: 'All contacts', count: totalContacts });
    map.set('all_customers', { label: 'All customers', count: totalContacts });
    for (const l of lists) {
      map.set(l.id, { label: l.name, count: l.contactsCount });
    }
    return map;
  }, [lists, totalContacts]);

  const insertAtCursor = (token: string) => {
    const el = bodyRef.current;
    if (!el) {
      setBody((prev) => `${prev}${token}`);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = body.slice(0, start) + token + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const applyTemplate = (key: string) => {
    setTemplate(key);
    const t = TEMPLATES[key];
    if (t && key !== 'none') {
      setSubject(t.subject);
      setPreviewText(t.preview);
      setBody(t.body);
    }
  };

  const openWithTemplate = (key: string) => {
    applyTemplate(key);
    setMode('create');
  };

  const handleSendTest = async () => {
    if (!body.trim()) {
      notify('Write a message first before sending a test.');
      return;
    }
    setSendingTest(true);
    try {
      const res = await apiFetch<{ message: string }>('/broadcasts/test', {
        method: 'POST',
        body: JSON.stringify({ subject, previewText, body }),
      });
      notify(res.message || 'Test email sent!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send test email.');
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) {
      notify('Subject and message are required.');
      return;
    }
    if (scheduleMode === 'schedule' && !scheduledAt) {
      notify('Please pick a date and time to schedule.');
      return;
    }
    setSending(true);
    try {
      const res = await apiFetch<{ message: string }>('/broadcasts', {
        method: 'POST',
        body: JSON.stringify({
          channel,
          subject,
          previewText,
          template,
          body,
          audienceListIds: selectedAudience,
          excludeListIds: showExclude ? excludedLists : [],
          scheduleMode,
          scheduledAt: scheduleMode === 'schedule' ? new Date(scheduledAt).toISOString() : undefined,
        }),
      });
      notify(res.message || 'Broadcast sent!');
      setSubject('');
      setPreviewText('');
      setBody('');
      setTemplate('none');
      await load();
      setActiveTab('broadcasts');
      setMode('overview');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send broadcast.');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    await apiFetch(`/broadcasts/${id}`, { method: 'DELETE' });
    notify('Broadcast deleted');
    load();
  };

  const liveSubject = (subject || 'Subject')
    .replace(/\{\{\s*first_name\s*\}\}/gi, creatorFirstName)
    .replace(/\{\{\s*last_name\s*\}\}/gi, '');

  const hasBody = body.trim().length > 0;
  const liveBody = (hasBody ? body : 'Your message')
    .replace(/\{\{\s*first_name\s*\}\}/gi, creatorFirstName)
    .replace(/\{\{\s*last_name\s*\}\}/gi, '');

  const studioInitial = (senderName || 'Z').trim().charAt(0).toUpperCase();

  return (
    <div className="space-y-6 w-full max-w-6xl">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Audience <span className="ed-dash-accent">Broadcast.</span>
        </h1>

        {mode === 'overview' && broadcasts.length > 0 && (
          <button
            type="button"
            onClick={() => setMode('create')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            Create broadcast
          </button>
        )}
      </div>

      {/* ==================== OVERVIEW / FIRST PAGE ==================== */}
      {mode === 'overview' ? (
        <div className="space-y-8">
          {/* Underlined Tab Navigation */}
          <div className="flex items-center gap-7 border-b border-[#E5E7EB] overflow-x-auto">
            {[
              { id: 'broadcasts' as const, label: 'Broadcasts' },
              { id: 'templates' as const, label: 'Templates' },
              { id: 'channels' as const, label: 'WhatsApp & SMS' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-[14px] whitespace-nowrap border-b-2 transition cursor-pointer -mb-px ${
                    active
                      ? 'border-[#111827] text-[#111827] font-semibold'
                      : 'border-transparent text-[#4B5563] hover:text-[#111827] font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'broadcasts' && (
            <>
              {loading ? (
                <div className="py-16 text-center text-[14px] text-[#4B5563]">
                  Loading broadcasts...
                </div>
              ) : broadcasts.length === 0 ? (
                /* Hero First Page matching Broadcast Reference */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 pb-8">
                  <div className="lg:col-span-5 space-y-6">
                    <div className="space-y-3">
                      <h2 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#111827] leading-[1.18]">
                        Message everyone at once
                      </h2>
                      <p className="text-[15px] text-[#374151] leading-relaxed">
                        Send an email, SMS or WhatsApp message to all your contacts, or only some
                        of them. First, add the people you want to reach.
                      </p>
                    </div>

                    <ul className="space-y-3 text-[14px] font-medium text-[#1F2937]">
                      {[
                        'Email, SMS and WhatsApp campaigns',
                        'Contact lists and tags',
                        'Scheduled sending',
                        'Open and click tracking',
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-3">
                          <Check className="h-4 w-4 text-[#0F766E] shrink-0" strokeWidth={2.5} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="space-y-4 pt-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          href="/contacts"
                          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[14px] font-semibold transition"
                        >
                          Add contacts
                        </Link>
                        <Link
                          href="/forms"
                          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] border border-[#D1D5DB] text-[#111827] text-[14px] font-semibold transition"
                        >
                          Create a form
                        </Link>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => setMode('create')}
                          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline cursor-pointer"
                        >
                          <span>Create an email broadcast now</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Visual Showcase Card */}
                  <div className="lg:col-span-7">
                    <div className="rounded-[28px] bg-[#EFECE6] p-6 sm:p-10 min-h-[400px] sm:min-h-[440px] flex flex-col justify-between relative overflow-hidden">
                      {/* Email Preview Card */}
                      <div className="w-full max-w-[300px] rounded-2xl bg-white shadow-[0_14px_34px_rgba(17,24,39,0.10)] border border-black/5 overflow-hidden relative z-10">
                        <img
                          src="/images/broadcast-workshop-preview.webp"
                          alt="Hands sewing patterned Ankara fabric for a Saturday workshop"
                          className="w-full h-[145px] object-cover"
                        />
                        <div className="p-4 sm:p-5 space-y-2">
                          <p className="text-[14px] font-bold text-[#111827] leading-snug">
                            Two places left for Saturday
                          </p>
                          <p className="text-[12.5px] text-[#374151] leading-relaxed">
                            Hi Ada, bring your fabric and I&apos;ll save you a chair by the window.
                          </p>
                          <div className="pt-1.5">
                            <span className="inline-block px-3.5 py-2 rounded-lg bg-[#5B1D2C] text-white text-[12px] font-semibold">
                              Book my place
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* WhatsApp-style Bubble */}
                      <div className="self-end mt-4 sm:-mt-20 max-w-[265px] rounded-2xl rounded-tr-sm bg-[#D8F3B5] border border-[#BCE28E] px-4 py-3 shadow-[0_10px_26px_rgba(17,24,39,0.08)] relative z-20">
                        <p className="text-[12.5px] font-medium text-[#132210] leading-snug">
                          Hi Tobi, two places left for Saturday. Shall I keep one for you?
                        </p>
                        <p className="text-[10.5px] font-medium text-[#355A2B] text-right mt-1.5">
                          9:02 am
                        </p>
                      </div>

                      {/* SMS Bubble */}
                      <div className="mt-4 sm:mt-6 max-w-[270px] rounded-2xl rounded-bl-sm bg-white border border-black/5 px-4 py-3 shadow-[0_10px_26px_rgba(17,24,39,0.08)] relative z-10">
                        <p className="text-[12.5px] font-medium text-[#111827] leading-snug">
                          Hi Grace, 2 places left for Saturday&apos;s skirt workshop.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Broadcast History Table */
                <div className="rounded-2xl bg-white border border-[#D1D5DB] overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[12px] text-[#374151] uppercase tracking-wider">
                        <th className="px-5 py-3.5 font-semibold">Subject</th>
                        <th className="px-5 py-3.5 font-semibold">Status</th>
                        <th className="px-5 py-3.5 font-semibold">Recipients</th>
                        <th className="px-5 py-3.5 font-semibold">Date</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E7EB]">
                      {broadcasts.map((bc) => (
                        <tr key={bc.id} className="hover:bg-[#F9FAFB] transition">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#111827]">{bc.subject}</p>
                            {bc.previewText && (
                              <p className="text-[12px] text-[#4B5563] truncate max-w-md mt-0.5">
                                {bc.previewText}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-semibold capitalize border ${
                                bc.status === 'sent'
                                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                  : 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                              }`}
                            >
                              {bc.status === 'scheduled' && <Clock className="h-3 w-3" />}
                              {bc.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 font-mono font-medium text-[#111827]">
                            {bc.sentCount} / {bc.recipientsCount}
                          </td>
                          <td className="px-5 py-4 text-[#374151]">
                            {bc.status === 'scheduled' && bc.scheduledAt
                              ? new Date(bc.scheduledAt).toLocaleString()
                              : new Date(bc.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteBroadcast(bc.id)}
                              className="p-2 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer transition"
                              title="Delete broadcast"
                              aria-label="Delete broadcast"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {activeTab === 'templates' && (
            <div className="space-y-5">
              <p className="text-[14px] text-[#374151]">
                Pick a ready-made campaign structure and customize it for your audience.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(TEMPLATES)
                  .filter(([key]) => key !== 'none')
                  .map(([key, tpl]) => (
                    <div
                      key={key}
                      className="rounded-2xl bg-white border border-[#D1D5DB] p-5 flex flex-col justify-between gap-4 hover:border-[#0B1628] transition"
                    >
                      <div className="space-y-1.5">
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F4F8] text-[#0B1628] mb-1">
                          <Mail className="h-4.5 w-4.5" />
                        </div>
                        <h3 className="text-[16px] font-bold text-[#111827]">{tpl.label}</h3>
                        <p className="text-[13.5px] text-[#374151] leading-relaxed">
                          {tpl.description}
                        </p>
                        <p className="text-[12.5px] font-medium text-[#4B5563] pt-1">
                          Subject: <span className="text-[#111827]">{tpl.subject}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openWithTemplate(key)}
                        className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
                      >
                        Use template
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'channels' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-white border border-[#D1D5DB] p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#065F46]">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="text-[16px] font-bold text-[#111827]">Email Broadcasts</h3>
                <p className="text-[13.5px] text-[#374151] leading-relaxed">
                  Active and ready to send via <span className="font-semibold text-[#111827]">{senderEmail}</span>. Supports personalization tags, scheduling, test emails, and audience exclusions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setChannel('email');
                    setMode('create');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Compose email
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-[#D1D5DB] p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F4F6] text-[#111827]">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="text-[16px] font-bold text-[#111827]">WhatsApp &amp; SMS</h3>
                <p className="text-[13.5px] text-[#374151] leading-relaxed">
                  Connect your WhatsApp Business API or manage contacts with phone numbers in your studio so your audience is ready when you send updates.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/connected-tools"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F3F4F6] text-[#111827] text-[13px] font-semibold"
                  >
                    Connected Tools
                  </Link>
                  <Link
                    href="/contacts"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#111827] text-[13px] font-semibold"
                  >
                    View Contacts ({totalContacts})
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== CREATE BROADCAST COMPOSER (HIGH CONTRAST) ==================== */
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => setMode('overview')}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#374151] hover:text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Broadcast
          </button>

          <h2 className="text-[22px] font-bold tracking-tight text-[#111827]">Create broadcast</h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* LEFT COLUMN: COMPOSER FORM */}
            <form onSubmit={handleSendBroadcast} className="lg:col-span-7 space-y-5">
              {/* Channel */}
              <div>
                <label
                  htmlFor="bc-channel"
                  className="block text-[13.5px] font-semibold text-[#111827] mb-1.5"
                >
                  Channel
                </label>
                <select
                  id="bc-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as 'email' | 'whatsapp')}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[14px] font-medium text-[#111827] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                >
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp (via Connected Cloud API)</option>
                </select>
              </div>

              {/* Send to */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="bc-audience"
                    className="text-[13.5px] font-semibold text-[#111827]"
                  >
                    Send to
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowExclude((v) => !v)}
                    className="text-[13px] font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline cursor-pointer"
                  >
                    {showExclude ? 'Hide exclusions' : "Don't send to some people"}
                  </button>
                </div>

                <select
                  id="bc-audience"
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !selectedAudience.includes(val)) {
                      setSelectedAudience((prev) => [...prev, val]);
                    }
                  }}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[14px] text-[#374151] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                >
                  <option value="">Add more people</option>
                  <option value="all_contacts">All contacts ({totalContacts})</option>
                  <option value="all_customers">All customers</option>
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.contactsCount})
                    </option>
                  ))}
                </select>

                {/* Audience Chips */}
                {selectedAudience.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedAudience.map((id) => {
                      const info = audienceLabelMap.get(id) || { label: id, count: 0 };
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F3F4F6] border border-[#D1D5DB] text-[13px] font-semibold text-[#111827]"
                        >
                          <span>{info.label}</span>
                          <span className="text-[#374151] font-mono text-[12px]">{info.count}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedAudience((prev) => prev.filter((item) => item !== id))
                            }
                            className="text-[#4B5563] hover:text-[#111827] cursor-pointer"
                            aria-label={`Remove ${info.label}`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowExclude((v) => !v)}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Add filter
                </button>

                {/* Optional Exclusions */}
                {showExclude && (
                  <div className="rounded-xl bg-[#F9FAFB] border border-[#D1D5DB] p-4 space-y-2.5">
                    <p className="text-[12.5px] font-semibold text-[#111827]">
                      Exclude contacts in these lists:
                    </p>
                    <select
                      value=""
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val && !excludedLists.includes(val)) {
                          setExcludedLists((prev) => [...prev, val]);
                        }
                      }}
                      className="w-full h-10 px-3 rounded-lg bg-white border border-[#CBD5E1] text-[13.5px] text-[#111827]"
                    >
                      <option value="">Select a list to exclude...</option>
                      {lists.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.contactsCount})
                        </option>
                      ))}
                    </select>
                    {excludedLists.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {excludedLists.map((id) => {
                          const info = audienceLabelMap.get(id) || { label: id, count: 0 };
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] text-[12px] font-semibold"
                            >
                              Exclude: {info.label}
                              <button
                                type="button"
                                onClick={() =>
                                  setExcludedLists((prev) => prev.filter((x) => x !== id))
                                }
                                className="cursor-pointer"
                                aria-label={`Remove exclusion ${info.label}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Send from */}
              <div>
                <p className="text-[13.5px] font-semibold text-[#111827]">Send from</p>
                <p className="text-[14px] text-[#1F2937] mt-1 flex items-center gap-1.5 flex-wrap">
                  <span className="font-medium">{senderName}</span>
                  <span className="text-[#374151]">&lt;{senderEmail}&gt;</span>
                  <span title="Sent via ZivanaHub verified email infrastructure">
                    <Info className="h-4 w-4 text-[#4B5563]" />
                  </span>
                </p>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="bc-subject"
                  className="block text-[13.5px] font-semibold text-[#111827] mb-1.5"
                >
                  Subject
                </label>
                <div className="relative">
                  <input
                    id="bc-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Write a compelling subject line..."
                    required
                    className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-white border border-[#CBD5E1] text-[14px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                  />
                  <button
                    type="button"
                    title="Insert {{first_name}} into subject"
                    aria-label="Insert first name tag into subject"
                    onClick={() => setSubject((s) => `${s}${s ? ' ' : ''}{{first_name}}`)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#374151] hover:text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                  >
                    <User className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Preview text */}
              <div>
                <label
                  htmlFor="bc-preview-text"
                  className="block text-[13.5px] font-semibold text-[#111827] mb-1.5"
                >
                  Preview text <span className="font-normal text-[#4B5563]">(optional)</span>
                </label>
                <input
                  id="bc-preview-text"
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  placeholder="Shows after the subject in the inbox"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[14px] text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                />
              </div>

              {/* Template */}
              <div>
                <label
                  htmlFor="bc-template"
                  className="block text-[13.5px] font-semibold text-[#111827] mb-1.5"
                >
                  Template
                </label>
                <select
                  id="bc-template"
                  value={template}
                  onChange={(e) => applyTemplate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[14px] font-medium text-[#111827] focus:outline-none focus:border-[#0B1628] focus:ring-2 focus:ring-[#0B1628]/10"
                >
                  {Object.entries(TEMPLATES).map(([key, t]) => (
                    <option key={key} value={key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message Composer Card */}
              <div>
                <label
                  htmlFor="bc-message"
                  className="block text-[13.5px] font-semibold text-[#111827] mb-1.5"
                >
                  Message
                </label>
                <div className="rounded-2xl bg-white border border-[#CBD5E1] overflow-hidden focus-within:border-[#0B1628] focus-within:ring-2 focus-within:ring-[#0B1628]/10">
                  {/* Formatting Toolbar */}
                  <div className="px-3 py-2.5 border-b border-[#E5E7EB] bg-[#F9FAFB] flex flex-wrap items-center gap-1.5 text-[#1F2937]">
                    <button
                      type="button"
                      onClick={() => insertAtCursor('**bold text**')}
                      className="p-1.5 rounded-lg hover:bg-[#E5E7EB] cursor-pointer"
                      title="Bold"
                      aria-label="Insert bold text"
                    >
                      <Bold className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('*italic text*')}
                      className="p-1.5 rounded-lg hover:bg-[#E5E7EB] cursor-pointer"
                      title="Italic"
                      aria-label="Insert italic text"
                    >
                      <Italic className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n- ')}
                      className="p-1.5 rounded-lg hover:bg-[#E5E7EB] cursor-pointer"
                      title="Bullet point"
                      aria-label="Insert bullet point"
                    >
                      <List className="h-4 w-4" />
                    </button>
                    <span className="h-4 w-px bg-[#D1D5DB] mx-1" />
                    <button
                      type="button"
                      onClick={() => insertAtCursor(' https://zivanahub.com ')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[#E5E7EB] text-[12.5px] font-semibold text-[#111827] cursor-pointer"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Link
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('{{first_name}}')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[#E5E7EB] text-[12.5px] font-semibold text-[#111827] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      First name
                    </button>
                  </div>

                  {/* Textarea */}
                  <textarea
                    id="bc-message"
                    ref={bodyRef}
                    rows={8}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your email broadcast here..."
                    required
                    className="w-full p-4 bg-white text-[14.5px] text-[#111827] placeholder:text-[#64748B] focus:outline-none resize-y leading-relaxed"
                  />

                  {/* Personalization Footer */}
                  <div className="px-3.5 py-2.5 border-t border-[#E5E7EB] bg-[#F9FAFB] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#374151]">
                        <User className="h-3.5 w-3.5" />
                        Personalize
                      </span>
                      <button
                        type="button"
                        onClick={() => insertAtCursor('{{first_name}}')}
                        className="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#6EE7B7] text-[12px] font-semibold text-[#065F46] hover:bg-[#D1FAE5] cursor-pointer"
                      >
                        + First name
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAtCursor('{{last_name}}')}
                        className="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#6EE7B7] text-[12px] font-semibold text-[#065F46] hover:bg-[#D1FAE5] cursor-pointer"
                      >
                        + Last name
                      </button>
                    </div>
                    <span className="text-[12px] text-[#4B5563]">Click to insert at cursor</span>
                  </div>
                </div>
              </div>

              {/* When (Send now / Schedule) */}
              <div className="space-y-2.5 pt-1">
                <p className="text-[13.5px] font-semibold text-[#111827]">When</p>
                <div className="flex items-center gap-6 text-[14px] font-medium text-[#111827]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={scheduleMode === 'now'}
                      onChange={() => setScheduleMode('now')}
                      className="accent-[#0B1628] h-4 w-4"
                    />
                    Send now
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={scheduleMode === 'schedule'}
                      onChange={() => setScheduleMode('schedule')}
                      className="accent-[#0B1628] h-4 w-4"
                    />
                    Schedule
                  </label>
                </div>

                {scheduleMode === 'schedule' && (
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    required
                    className="h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[13.5px] font-mono text-[#111827]"
                  />
                )}
              </div>

              {/* Submit + Test Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-50 transition"
                >
                  <Send className="h-4 w-4" />
                  {sending
                    ? scheduleMode === 'schedule'
                      ? 'Scheduling...'
                      : 'Sending...'
                    : scheduleMode === 'schedule'
                    ? 'Schedule'
                    : 'Send'}
                </button>
                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={handleSendTest}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F3F4F6] text-[14px] font-semibold text-[#111827] cursor-pointer disabled:opacity-50 transition"
                >
                  {sendingTest ? 'Sending test...' : 'Send me a test'}
                </button>
              </div>
            </form>

            {/* RIGHT COLUMN: LIVE DEVICE PREVIEW */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-bold text-[#111827]">Preview</span>
                <div className="inline-flex p-1 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] text-[13px]">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('email')}
                    className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                      previewTab === 'email'
                        ? 'bg-white text-[#111827] font-semibold shadow-xs'
                        : 'text-[#374151] hover:text-[#111827] font-medium'
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('lockscreen')}
                    className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                      previewTab === 'lockscreen'
                        ? 'bg-white text-[#111827] font-semibold shadow-xs'
                        : 'text-[#374151] hover:text-[#111827] font-medium'
                    }`}
                  >
                    Lock screen
                  </button>
                </div>
              </div>

              {previewDevice === 'mobile' ? (
                /* Phone Mockup Frame */
                <div className="mx-auto w-[306px] rounded-[44px] border-[8px] border-[#0B1628] bg-white shadow-[0_20px_50px_rgba(11,22,40,0.16)] overflow-hidden">
                  {/* Status Bar + Dynamic Island */}
                  <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-[#111827]">
                    <span>12:00</span>
                    <div className="h-5 w-20 rounded-full bg-[#0B1628]" />
                    <span className="text-[11px] font-bold">5G</span>
                  </div>

                  {previewTab === 'email' ? (
                    <div className="px-5 pt-2 pb-6 min-h-[430px] flex flex-col">
                      <div className="flex items-center justify-between text-[#1F2937] pb-3">
                        <ArrowLeft className="h-4.5 w-4.5" />
                        <Mail className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="text-[16px] font-bold text-[#111827] leading-snug break-words">
                        {liveSubject}
                      </h3>
                      <div className="flex items-center gap-2.5 mt-3 pb-3 border-b border-[#E5E7EB]">
                        <div className="h-9 w-9 rounded-full bg-[#0F766E] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                          {studioInitial}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#111827] truncate">
                            {senderName}
                          </p>
                          <p className="text-[11.5px] font-medium text-[#4B5563]">to me · now</p>
                        </div>
                      </div>
                      <div
                        className={`pt-4 text-[13.5px] whitespace-pre-wrap leading-relaxed break-words ${
                          hasBody ? 'text-[#1F2937]' : 'text-[#4B5563]'
                        }`}
                      >
                        {liveBody}
                      </div>
                    </div>
                  ) : (
                    <div className="px-4 pt-8 pb-6 min-h-[430px] bg-gradient-to-b from-[#0B1628] to-[#13294B] text-white flex flex-col items-center">
                      <p className="text-4xl font-bold tracking-tight mt-2">12:00</p>
                      <p className="text-[12px] text-white/85 mb-6">Friday, Today</p>
                      <div className="w-full rounded-2xl bg-white text-[#111827] p-4 shadow-md space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[#4B5563]">
                          <span className="font-bold text-[#0B1628]">{senderName}</span>
                          <span>now</span>
                        </div>
                        <p className="text-[13px] font-bold truncate">{liveSubject}</p>
                        <p className="text-[12px] text-[#374151] line-clamp-2">
                          {previewText || liveBody}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Desktop Email Preview */
                <div className="rounded-2xl bg-white border border-[#CBD5E1] shadow-sm overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                    <span className="ml-2 text-[12px] font-mono text-[#374151] truncate">
                      Inbox — {liveSubject}
                    </span>
                  </div>
                  <div className="p-5 space-y-3 min-h-[340px]">
                    <h3 className="text-[17px] font-bold text-[#111827]">{liveSubject}</h3>
                    <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5E7EB]">
                      <div className="h-9 w-9 rounded-full bg-[#0F766E] text-white text-[13px] font-bold flex items-center justify-center">
                        {studioInitial}
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#111827]">
                          {senderName}{' '}
                          <span className="font-normal text-[#374151]">&lt;{senderEmail}&gt;</span>
                        </p>
                        <p className="text-[12px] text-[#4B5563]">to me · now</p>
                      </div>
                    </div>
                    <div
                      className={`text-[14px] whitespace-pre-wrap leading-relaxed ${
                        hasBody ? 'text-[#1F2937]' : 'text-[#4B5563]'
                      }`}
                    >
                      {liveBody}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewDevice((d) => (d === 'mobile' ? 'desktop' : 'mobile'))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F3F4F6] text-[13px] font-semibold text-[#111827] cursor-pointer transition"
                >
                  {previewDevice === 'mobile' ? (
                    <>
                      <Monitor className="h-4 w-4 text-[#374151]" />
                      See it on a computer
                    </>
                  ) : (
                    <>
                      <Smartphone className="h-4 w-4 text-[#374151]" />
                      See it on a phone
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
