'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Clock,
  Info,
  Italic,
  Link2,
  List,
  Mail,
  Megaphone,
  Monitor,
  Plus,
  Send,
  Smartphone,
  Smile,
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

const TEMPLATES: Record<string, { label: string; subject: string; preview: string; body: string }> = {
  none: { label: 'No template', subject: '', preview: '', body: '' },
  launch: {
    label: 'Product Launch',
    subject: '🚀 It’s finally live, {{first_name}}!',
    preview: 'Early-bird access is open right now — grab yours before it closes.',
    body: 'Hi {{first_name}},\n\nI’ve been working on something special for months and today it is officially live!\n\nInside, you’ll get instant access to everything you need to level up faster.\n\nClick the button below to check it out today.\n\nWarmly,',
  },
  newsletter: {
    label: 'Weekly Newsletter',
    subject: '3 things I learned this week, {{first_name}}',
    preview: 'Quick notes, resources, and what I’m building next.',
    body: 'Hey {{first_name}},\n\nHere are 3 quick insights I wanted to share with you this week:\n\n• Lesson 1:\n• Lesson 2:\n• Lesson 3:\n\nHit reply and let me know which one resonated most with you!',
  },
  flash_sale: {
    label: 'Flash Sale / Discount',
    subject: '48-hour exclusive offer for you, {{first_name}}',
    preview: 'Use your subscriber discount before midnight tomorrow.',
    body: 'Hi {{first_name}},\n\nAs a thank you for being part of my community, I’m unlocking a 48-hour flash discount on my store.\n\nDon’t miss out — grab your copy before the timer runs out!',
  },
  event: {
    label: 'Live Event / Webinar Reminder',
    subject: 'We go live soon, {{first_name}}!',
    preview: 'Save your seat and bring your questions.',
    body: 'Hi {{first_name}},\n\nJust a quick reminder that our live session is coming up soon!\n\nMake sure you have your notebook ready — I’ll be answering questions live at the end.',
  },
};

export default function BroadcastPage() {
  const { notify } = useApp();
  const [mode, setMode] = useState<'list' | 'create'>('create');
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
      if ((bcRes.items || []).length > 0) {
        setMode('list');
      }
    } catch {
      setBroadcasts([]);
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
      setMode('list');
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

  const liveBody = (body || 'Your message')
    .replace(/\{\{\s*first_name\s*\}\}/gi, creatorFirstName)
    .replace(/\{\{\s*last_name\s*\}\}/gi, '');

  const studioInitial = (senderName || 'Z').trim().charAt(0).toUpperCase();

  return (
    <div className="space-y-6 w-full max-w-6xl">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Broadcast
          </h1>
          <p className="text-[13.5px] text-[#475569] mt-1">
            Send personalized email campaigns and announcements to your contact lists.
          </p>
        </div>

        {mode === 'list' && (
          <button
            type="button"
            onClick={() => setMode('create')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create broadcast
          </button>
        )}
      </div>

      {/* ==================== HISTORY LIST VIEW ==================== */}
      {mode === 'list' ? (
        broadcasts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E7E4DA] py-16 px-6 text-center space-y-3">
            <div className="mx-auto h-11 w-11 rounded-2xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center">
              <Megaphone className="h-5 w-5" />
            </div>
            <h2 className="text-base font-bold text-[#16191D]">No broadcasts yet</h2>
            <p className="text-xs text-[#64686F] max-w-sm mx-auto">
              Announce a new product, share a newsletter, or run a flash sale for your audience.
            </p>
            <button
              type="button"
              onClick={() => setMode('create')}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer"
            >
              Create broadcast
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0EDE5] text-[11px] text-[#64686F] uppercase">
                  <th className="px-5 py-3 font-semibold">Subject</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Recipients</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5]">
                {broadcasts.map((bc) => (
                  <tr key={bc.id} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#16191D]">{bc.subject}</p>
                      {bc.previewText && (
                        <p className="text-[11px] text-[#64686F] truncate max-w-md">
                          {bc.previewText}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          bc.status === 'sent'
                            ? 'bg-[#E7F5EE] text-[#147A52]'
                            : 'bg-[#FEF4E6] text-[#B86A11]'
                        }`}
                      >
                        {bc.status === 'scheduled' && <Clock className="h-3 w-3" />}
                        {bc.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[#16191D]">
                      {bc.sentCount} / {bc.recipientsCount}
                    </td>
                    <td className="px-5 py-3.5 text-[#64686F]">
                      {bc.status === 'scheduled' && bc.scheduledAt
                        ? new Date(bc.scheduledAt).toLocaleString()
                        : new Date(bc.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteBroadcast(bc.id)}
                        className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FCE8E6] cursor-pointer"
                        title="Delete broadcast"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        /* ==================== CREATE BROADCAST COMPOSER ==================== */
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setMode('list')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64686F] hover:text-[#0B1628] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Broadcast
          </button>

          <h2 className="text-xl font-bold text-[#16191D]">Create broadcast</h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: COMPOSER FORM */}
            <form onSubmit={handleSendBroadcast} className="lg:col-span-7 space-y-5">
              {/* Channel */}
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as any)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs font-medium text-[#16191D] focus:outline-none focus:border-[#001F3F]"
                >
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp (via Connected Cloud API)</option>
                </select>
              </div>

              {/* Send to */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#16191D]">Send to</label>
                  <button
                    type="button"
                    onClick={() => setShowExclude((v) => !v)}
                    className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                  >
                    {showExclude ? 'Hide exclusions' : "Don't send to some people"}
                  </button>
                </div>

                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val && !selectedAudience.includes(val)) {
                      setSelectedAudience((prev) => [...prev, val]);
                    }
                  }}
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs text-[#64686F] focus:outline-none focus:border-[#001F3F]"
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
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {selectedAudience.map((id) => {
                      const info = audienceLabelMap.get(id) || { label: id, count: 0 };
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F2F0EA] border border-[#E5E2D9] text-xs font-semibold text-[#16191D]"
                        >
                          {info.label}
                          <span className="text-[#64686F] font-mono text-[11px]">{info.count}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedAudience((prev) => prev.filter((item) => item !== id))
                            }
                            className="text-[#64686F] hover:text-[#16191D] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Optional Exclusions */}
                {showExclude && (
                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] p-3 space-y-2">
                    <p className="text-[11px] font-semibold text-[#64686F]">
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
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#E7E4DA] text-xs"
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
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FCE8E6] text-[#B91C1C] text-[11px] font-semibold"
                            >
                              Exclude: {info.label}
                              <button
                                type="button"
                                onClick={() =>
                                  setExcludedLists((prev) => prev.filter((x) => x !== id))
                                }
                                className="cursor-pointer"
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
                <p className="text-xs font-semibold text-[#16191D]">Send from</p>
                <p className="text-xs text-[#4B4F56] mt-1 flex items-center gap-1.5">
                  <span>
                    {senderName} &lt;{senderEmail}&gt;
                  </span>
                  <span title="Sent via ZivanaHub verified email infrastructure">
                    <Info className="h-3.5 w-3.5 text-[#8C9098]" />
                  </span>
                </p>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Subject</label>
                <div className="relative">
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Write a compelling subject line..."
                    required
                    className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-white border border-[#E7E4DA] text-xs text-[#16191D] focus:outline-none focus:border-[#001F3F]"
                  />
                  <button
                    type="button"
                    title="Insert {{first_name}} into subject"
                    onClick={() => setSubject((s) => `${s}${s ? ' ' : ''}{{first_name}}`)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
                  >
                    <User className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Preview text */}
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                  Preview text <span className="font-normal text-[#8C9098]">(optional)</span>
                </label>
                <input
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  placeholder="Shows after the subject in the inbox"
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs text-[#16191D] focus:outline-none focus:border-[#001F3F]"
                />
              </div>

              {/* Template */}
              <div>
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Template</label>
                <select
                  value={template}
                  onChange={(e) => applyTemplate(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs font-medium text-[#16191D] focus:outline-none focus:border-[#001F3F]"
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
                <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Message</label>
                <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden focus-within:border-[#001F3F]">
                  {/* Formatting Toolbar */}
                  <div className="px-3 py-2 border-b border-[#F0EDE5] flex flex-wrap items-center gap-1.5 text-[#4B4F56]">
                    <button
                      type="button"
                      onClick={() => insertAtCursor('**bold text**')}
                      className="p-1.5 rounded-lg hover:bg-[#F2F0EA] cursor-pointer"
                      title="Bold"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('*italic text*')}
                      className="p-1.5 rounded-lg hover:bg-[#F2F0EA] cursor-pointer"
                      title="Italic"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n• ')}
                      className="p-1.5 rounded-lg hover:bg-[#F2F0EA] cursor-pointer"
                      title="Bullet point"
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                    <span className="h-4 w-px bg-[#E7E4DA] mx-1" />
                    <button
                      type="button"
                      onClick={() => insertAtCursor('🎉 ')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#F2F0EA] text-[11px] font-medium cursor-pointer"
                    >
                      <Smile className="h-3.5 w-3.5" />
                      Emoji
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor(' https://zivanahub.com ')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#F2F0EA] text-[11px] font-medium cursor-pointer"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Link
                    </button>
                  </div>

                  {/* Textarea */}
                  <textarea
                    ref={bodyRef}
                    rows={8}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your email broadcast here..."
                    required
                    className="w-full p-4 text-sm text-[#16191D] placeholder:text-[#9CA3AF] focus:outline-none resize-y leading-relaxed"
                  />

                  {/* Personalization Footer */}
                  <div className="px-3.5 py-2.5 border-t border-[#F0EDE5] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64686F]">
                        <User className="h-3.5 w-3.5" />
                        Personalize
                      </span>
                      <button
                        type="button"
                        onClick={() => insertAtCursor('{{first_name}}')}
                        className="px-2.5 py-1 rounded-full bg-[#E7F5EE] border border-[#CBEAD9] text-[11px] font-semibold text-[#147A52] hover:bg-[#D5EFE2] cursor-pointer"
                      >
                        + First name
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAtCursor('{{last_name}}')}
                        className="px-2.5 py-1 rounded-full bg-[#E7F5EE] border border-[#CBEAD9] text-[11px] font-semibold text-[#147A52] hover:bg-[#D5EFE2] cursor-pointer"
                      >
                        + Last name
                      </button>
                    </div>
                    <span className="text-[11px] text-[#8C9098]">Click to insert at your cursor</span>
                  </div>
                </div>
              </div>

              {/* When (Send now / Schedule) */}
              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold text-[#16191D]">When</p>
                <div className="flex items-center gap-5 text-xs font-medium text-[#16191D]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={scheduleMode === 'now'}
                      onChange={() => setScheduleMode('now')}
                      className="accent-[#001F3F]"
                    />
                    Send now
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scheduleMode"
                      checked={scheduleMode === 'schedule'}
                      onChange={() => setScheduleMode('schedule')}
                      className="accent-[#001F3F]"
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
                    className="h-10 px-3.5 rounded-xl bg-white border border-[#E7E4DA] text-xs font-mono text-[#16191D]"
                  />
                )}
              </div>

              {/* Submit + Test Buttons */}
              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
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
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer disabled:opacity-50"
                >
                  {sendingTest ? 'Sending test...' : 'Send me a test'}
                </button>
              </div>
            </form>

            {/* RIGHT COLUMN: LIVE DEVICE PREVIEW */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#16191D]">Preview</span>
                <div className="inline-flex p-1 rounded-xl bg-[#F2F0EA] text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('email')}
                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                      previewTab === 'email'
                        ? 'bg-white text-[#16191D] shadow-2xs'
                        : 'text-[#64686F]'
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('lockscreen')}
                    className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                      previewTab === 'lockscreen'
                        ? 'bg-white text-[#16191D] shadow-2xs'
                        : 'text-[#64686F]'
                    }`}
                  >
                    Lock screen
                  </button>
                </div>
              </div>

              {previewDevice === 'mobile' ? (
                /* iPhone Mockup Frame */
                <div className="mx-auto w-[300px] rounded-[42px] border-[8px] border-[#111827] bg-white shadow-xl overflow-hidden">
                  {/* Status Bar + Dynamic Island */}
                  <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-[#111827]">
                    <span>12:00</span>
                    <div className="h-5 w-20 rounded-full bg-[#111827]" />
                    <span className="text-[10px]">5G</span>
                  </div>

                  {previewTab === 'email' ? (
                    <div className="px-4 pt-2 pb-6 min-h-[430px] flex flex-col">
                      <div className="flex items-center justify-between text-[#4B4F56] pb-3">
                        <ArrowLeft className="h-4 w-4" />
                        <Mail className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-bold text-[#111827] leading-snug break-words">
                        {liveSubject}
                      </h3>
                      <div className="flex items-center gap-2.5 mt-3 pb-3 border-b border-[#F3F4F6]">
                        <div className="h-8 w-8 rounded-full bg-[#001F3F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {studioInitial}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#111827] truncate">{senderName}</p>
                          <p className="text-[10px] text-[#6B7280]">to me · now</p>
                        </div>
                      </div>
                      <div className="pt-3 text-xs text-[#374151] whitespace-pre-wrap leading-relaxed break-words">
                        {liveBody}
                      </div>
                    </div>
                  ) : (
                    <div className="px-4 pt-8 pb-6 min-h-[430px] bg-gradient-to-b from-[#001F3F] to-[#0B2A4A] text-white flex flex-col items-center">
                      <p className="text-3xl font-bold tracking-tight mt-2">12:00</p>
                      <p className="text-[11px] text-white/70 mb-6">Friday, Today</p>
                      <div className="w-full rounded-2xl bg-white/95 text-[#111827] p-3.5 shadow-md space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                          <span className="font-bold text-[#001F3F]">{senderName}</span>
                          <span>now</span>
                        </div>
                        <p className="text-xs font-bold truncate">{liveSubject}</p>
                        <p className="text-[11px] text-[#4B5563] line-clamp-2">
                          {previewText || liveBody}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Desktop Email Preview */
                <div className="rounded-2xl bg-white border border-[#E7E4DA] shadow-sm overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-[#E7E4DA] flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FCA5A5]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FCD34D]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#86EFAC]" />
                    <span className="ml-2 text-[11px] font-mono text-[#64686F] truncate">
                      Inbox — {liveSubject}
                    </span>
                  </div>
                  <div className="p-5 space-y-3 min-h-[340px]">
                    <h3 className="text-base font-bold text-[#111827]">{liveSubject}</h3>
                    <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EDE5]">
                      <div className="h-8 w-8 rounded-full bg-[#001F3F] text-white text-xs font-bold flex items-center justify-center">
                        {studioInitial}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#111827]">
                          {senderName}{' '}
                          <span className="font-normal text-[#64686F]">&lt;{senderEmail}&gt;</span>
                        </p>
                        <p className="text-[11px] text-[#64686F]">to me · now</p>
                      </div>
                    </div>
                    <div className="text-xs text-[#374151] whitespace-pre-wrap leading-relaxed">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E7E4DA] hover:bg-[#FAF9F6] text-xs font-semibold text-[#16191D] cursor-pointer"
                >
                  {previewDevice === 'mobile' ? (
                    <>
                      <Monitor className="h-3.5 w-3.5" />
                      See it on a computer
                    </>
                  ) : (
                    <>
                      <Smartphone className="h-3.5 w-3.5" />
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
