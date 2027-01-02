'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BarChart2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Gift,
  Globe,
  Hash,
  Hourglass,
  ListChecks,
  Lock,
  Mail,
  Phone,
  Plus,
  Trash2,
  Type,
  Upload,
  User,
  X,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

export interface FormFieldDef {
  id: string;
  type:
    | 'name'
    | 'email'
    | 'phone'
    | 'country'
    | 'short_text'
    | 'long_text'
    | 'number'
    | 'single_select'
    | 'multi_select'
    | 'dropdown'
    | 'scale';
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface LeadFormItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  purpose: string;
  fields: FormFieldDef[];
  buttonText: string;
  buttonColor: string;
  successTitle: string;
  successMessage: string;
  showTitle: boolean;
  closeAt?: string | null;
  maxResponses?: number | null;
  utmTag?: string | null;
  status: string;
  responsesCount: number;
  publicUrl: string;
  createdAt: string;
}

const PURPOSE_PRESETS: Array<{
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  buttonText: string;
  successTitle: string;
  successMessage: string;
  fields: FormFieldDef[];
}> = [
  {
    id: 'class',
    label: 'A free class or event',
    icon: Calendar,
    title: 'Register for my free class',
    description: 'Drop your details below to reserve your seat and get the joining link.',
    buttonText: 'Save my seat',
    successTitle: "You're in",
    successMessage: 'Your seat is saved. Check your inbox for your confirmation.',
    fields: [
      { id: 'f_name', type: 'name', label: 'Name', placeholder: 'Your full name', required: true },
      { id: 'f_email', type: 'email', label: 'Email', placeholder: 'you@example.com', required: true },
      { id: 'f_phone', type: 'phone', label: 'WhatsApp number', placeholder: '801 234 5678', required: false },
    ],
  },
  {
    id: 'newsletter',
    label: 'A newsletter',
    icon: Mail,
    title: 'Join my weekly newsletter',
    description: 'Actionable tips, behind-the-scenes lessons, and exclusive resources every week.',
    buttonText: 'Subscribe free',
    successTitle: 'Welcome aboard!',
    successMessage: 'You are subscribed. Watch your inbox for our next issue.',
    fields: [
      { id: 'f_name', type: 'name', label: 'First name', placeholder: 'Your name', required: true },
      { id: 'f_email', type: 'email', label: 'Email address', placeholder: 'you@example.com', required: true },
    ],
  },
  {
    id: 'download',
    label: 'A free download',
    icon: Gift,
    title: 'Get your free guide',
    description: 'Enter your email below and we will send your free resource straight to your inbox.',
    buttonText: 'Send me the download',
    successTitle: 'Check your inbox!',
    successMessage: 'Your free download has been unlocked.',
    fields: [
      { id: 'f_name', type: 'name', label: 'Name', placeholder: 'Your full name', required: true },
      { id: 'f_email', type: 'email', label: 'Email', placeholder: 'you@example.com', required: true },
    ],
  },
  {
    id: 'waitlist',
    label: 'A waitlist',
    icon: Hourglass,
    title: 'Join the early-access waitlist',
    description: 'Be the first to know when doors open — waitlist members get exclusive early pricing.',
    buttonText: 'Join waitlist',
    successTitle: "You're on the list!",
    successMessage: "We'll notify you as soon as spots open up.",
    fields: [
      { id: 'f_name', type: 'name', label: 'Name', placeholder: 'Your full name', required: true },
      { id: 'f_email', type: 'email', label: 'Email', placeholder: 'you@example.com', required: true },
      { id: 'f_phone', type: 'phone', label: 'WhatsApp number', placeholder: '801 234 5678', required: false },
    ],
  },
  {
    id: 'custom',
    label: 'Something else',
    icon: FileText,
    title: 'Form title',
    description: 'Add a short description so people know what this form is for.',
    buttonText: 'Submit',
    successTitle: 'Thank you!',
    successMessage: 'Your response has been recorded.',
    fields: [
      { id: 'f_name', type: 'name', label: 'Name', placeholder: 'Your full name', required: true },
      { id: 'f_email', type: 'email', label: 'Email', placeholder: 'you@example.com', required: true },
      { id: 'f_q1', type: 'long_text', label: 'How can I help you?', placeholder: 'Type your answer...', required: false },
    ],
  },
];

const FIELD_PALETTE: Array<{
  group: string;
  items: Array<{ type: FormFieldDef['type']; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    group: 'Contact',
    items: [
      { type: 'name', label: 'Name', icon: User },
      { type: 'email', label: 'Email', icon: Mail },
      { type: 'phone', label: 'Phone number', icon: Phone },
      { type: 'country', label: 'Country', icon: Globe },
    ],
  },
  {
    group: 'Text',
    items: [
      { type: 'short_text', label: 'Short answer', icon: Type },
      { type: 'long_text', label: 'Long answer', icon: AlignLeft },
      { type: 'number', label: 'Number', icon: Hash },
    ],
  },
  {
    group: 'Choices',
    items: [
      { type: 'single_select', label: 'Single select', icon: CheckCircle2 },
      { type: 'multi_select', label: 'Multichoice', icon: ListChecks },
      { type: 'dropdown', label: 'Dropdown', icon: ChevronDown },
      { type: 'scale', label: 'Scale (1-5)', icon: BarChart2 },
    ],
  },
];

const COLOR_SWATCHES = ['#001F3F', '#0D9488', '#1D4ED8', '#7C3AED', '#BE185D', '#C2410C'];

export default function FormsPage() {
  const { notify } = useApp();
  const [view, setView] = useState<'home' | 'purpose' | 'builder'>('home');
  const [forms, setForms] = useState<LeadFormItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Builder state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [purpose, setPurpose] = useState('class');
  const [title, setTitle] = useState('Register for my free class');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FormFieldDef[]>([]);
  const [buttonText, setButtonText] = useState('Save my seat');
  const [buttonColor, setButtonColor] = useState('#001F3F');
  const [successTitle, setSuccessTitle] = useState("You're in");
  const [successMessage, setSuccessMessage] = useState('Your seat is saved.');
  const [showTitle, setShowTitle] = useState(true);
  const [closeMode, setCloseMode] = useState<'never' | 'date' | 'limit'>('never');
  const [closeAt, setCloseAt] = useState('');
  const [maxResponses, setMaxResponses] = useState('');
  const [utmTag, setUtmTag] = useState('');
  const [publishing, setPublishing] = useState(false);

  // Responses modal
  const [responsesModal, setResponsesModal] = useState<{
    form: LeadFormItem;
    items: Array<{ id: string; name?: string; email?: string; phone?: string; answers: Record<string, any>; createdAt: string }>;
  } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: LeadFormItem[] }>('/forms');
      setForms(res.items || []);
    } catch {
      setForms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startFromPreset = (presetId: string) => {
    const p = PURPOSE_PRESETS.find((x) => x.id === presetId) || PURPOSE_PRESETS[0];
    setEditingId(null);
    setPurpose(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setFields(p.fields.map((f) => ({ ...f, id: `${f.id}_${Math.random().toString(36).slice(2, 6)}` })));
    setButtonText(p.buttonText);
    setButtonColor('#001F3F');
    setSuccessTitle(p.successTitle);
    setSuccessMessage(p.successMessage);
    setShowTitle(true);
    setCloseMode('never');
    setCloseAt('');
    setMaxResponses('');
    setUtmTag('');
    setView('builder');
  };

  const openEditorForForm = (form: LeadFormItem) => {
    setEditingId(form.id);
    setPurpose(form.purpose || 'custom');
    setTitle(form.title);
    setDescription(form.description || '');
    setFields(Array.isArray(form.fields) ? form.fields : []);
    setButtonText(form.buttonText || 'Submit');
    setButtonColor(form.buttonColor || '#001F3F');
    setSuccessTitle(form.successTitle || "You're in");
    setSuccessMessage(form.successMessage || 'Your response has been saved.');
    setShowTitle(form.showTitle !== false);
    if (form.closeAt) {
      setCloseMode('date');
      setCloseAt(new Date(form.closeAt).toISOString().slice(0, 16));
    } else if (form.maxResponses) {
      setCloseMode('limit');
      setMaxResponses(String(form.maxResponses));
    } else {
      setCloseMode('never');
      setCloseAt('');
      setMaxResponses('');
    }
    setUtmTag(form.utmTag || '');
    setView('builder');
  };

  const addField = (type: FormFieldDef['type'], label: string) => {
    const id = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const next: FormFieldDef = {
      id,
      type,
      label,
      placeholder: type === 'email' ? 'you@example.com' : type === 'phone' ? '801 234 5678' : 'Type your answer...',
      required: type === 'email' || type === 'name',
      ...(type === 'single_select' || type === 'multi_select' || type === 'dropdown'
        ? { options: ['Option 1', 'Option 2'] }
        : {}),
    };
    setFields((prev) => [...prev, next]);
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    setFields((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handlePublish = async () => {
    if (!title.trim()) {
      notify('Please give your form a title.');
      return;
    }
    setPublishing(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        purpose,
        fields,
        buttonText: buttonText.trim() || 'Submit',
        buttonColor,
        successTitle: successTitle.trim() || "You're in",
        successMessage: successMessage.trim() || 'Your response has been saved.',
        showTitle,
        closeAt: closeMode === 'date' && closeAt ? new Date(closeAt).toISOString() : null,
        maxResponses: closeMode === 'limit' && maxResponses ? Number(maxResponses) : null,
        utmTag: utmTag.trim() || null,
      };
      if (editingId) {
        await apiFetch(`/forms/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Form updated!');
      } else {
        await apiFetch('/forms', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('Form published! A linked Contact List was also created automatically.');
      }
      await load();
      setView('home');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not publish form.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteForm = async (id: string) => {
    await apiFetch(`/forms/${id}`, { method: 'DELETE' });
    notify('Form deleted');
    load();
  };

  const openResponses = async (form: LeadFormItem) => {
    try {
      const res = await apiFetch<{ items: any[] }>(`/forms/${form.id}/responses`);
      setResponsesModal({ form, items: res.items || [] });
    } catch {
      notify('Could not load responses');
    }
  };

  /* ==================== VIEW 2: PURPOSE PICKER ==================== */
  if (view === 'purpose') {
    return (
      <div className="max-w-lg mx-auto py-10 space-y-6">
        <button
          type="button"
          onClick={() => setView('home')}
          className="text-[13px] font-semibold text-[#374151] hover:text-[#111827] cursor-pointer"
        >
          ← Back to Forms
        </button>
        <h1 className="text-[26px] font-bold tracking-tight text-[#111827]">
          What&apos;s this form for?
        </h1>
        <div className="space-y-3">
          {PURPOSE_PRESETS.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => startFromPreset(p.id)}
                className="w-full rounded-2xl bg-white border border-[#D1D5DB] hover:border-[#0B1628] px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-9 w-9 rounded-xl bg-[#F3F4F6] text-[#111827] flex items-center justify-center shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="text-[14px] font-semibold text-[#111827]">{p.label}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-[#4B5563]" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ==================== VIEW 3: 3-COLUMN FORM BUILDER ==================== */
  if (view === 'builder') {
    return (
      <div className="space-y-4 w-full">
        {/* Top Builder Bar */}
        <div className="rounded-2xl bg-white border border-[#E7E4DA] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('home')}
              className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-[#16191D]">
              {editingId ? 'Edit form' : 'Create form'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublish}
              className="px-5 py-2 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {publishing ? 'Publishing...' : editingId ? 'Save changes' : 'Publish'}
            </button>
          </div>
        </div>

        {/* 3-Column Builder Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: FIELD PALETTE */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-5">
            {FIELD_PALETTE.map((group) => (
              <div key={group.group} className="space-y-1.5">
                <p className="text-[11px] font-bold text-[#8C9098] uppercase tracking-wider px-2">
                  {group.group}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => addField(item.type, item.label)}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium text-[#16191D] hover:bg-[#FAF9F6] cursor-pointer transition"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-[#64686F]" />
                          {item.label}
                        </span>
                        <Plus className="h-3.5 w-3.5 text-[#8C9098]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* CENTER: DOTTED CANVAS */}
          <div
            className="lg:col-span-6 rounded-2xl border border-[#E7E4DA] p-5 sm:p-8 space-y-5"
            style={{
              backgroundColor: '#F7F6F2',
              backgroundImage: 'radial-gradient(#D8D5CC 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            {/* Main Form Card */}
            <div className="rounded-2xl bg-white border border-[#E7E4DA] shadow-sm p-6 space-y-5">
              {showTitle && (
                <div className="space-y-1.5">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Form title"
                    className="w-full text-xl font-extrabold text-[#16191D] placeholder:text-[#9CA3AF] focus:outline-none"
                  />
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a description"
                    className="w-full text-xs text-[#64686F] placeholder:text-[#9CA3AF] focus:outline-none"
                  />
                </div>
              )}

              {/* Fields */}
              <div className="space-y-4">
                {fields.map((field, idx) => (
                  <div
                    key={field.id}
                    className="group rounded-xl border border-transparent hover:border-[#E7E4DA] hover:bg-[#FAF9F6]/60 p-2.5 -mx-2.5 transition space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        value={field.label}
                        onChange={(e) =>
                          setFields((prev) =>
                            prev.map((f) => (f.id === field.id ? { ...f, label: e.target.value } : f)),
                          )
                        }
                        className="text-xs font-semibold text-[#16191D] bg-transparent focus:outline-none flex-1"
                      />
                      <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100">
                        <label className="text-[10px] text-[#64686F] flex items-center gap-1 mr-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(field.required)}
                            onChange={(e) =>
                              setFields((prev) =>
                                prev.map((f) =>
                                  f.id === field.id ? { ...f, required: e.target.checked } : f,
                                ),
                              )
                            }
                            className="accent-[#001F3F]"
                          />
                          Req
                        </label>
                        <button
                          type="button"
                          onClick={() => moveField(idx, -1)}
                          className="p-1 rounded hover:bg-[#E7E4DA] cursor-pointer"
                        >
                          <ArrowUp className="h-3 w-3 text-[#64686F]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveField(idx, 1)}
                          className="p-1 rounded hover:bg-[#E7E4DA] cursor-pointer"
                        >
                          <ArrowDown className="h-3 w-3 text-[#64686F]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFields((prev) => prev.filter((f) => f.id !== field.id))}
                          className="p-1 rounded hover:bg-[#FCE8E6] text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {field.type === 'phone' ? (
                      <div className="h-10 rounded-xl border border-[#CBD5E1] bg-white px-3 flex items-center gap-2 text-xs text-[#4B5563]">
                        <span className="font-semibold text-[#111827]">NG +234</span>
                        <span className="h-4 w-px bg-[#D1D5DB]" />
                        <span>{field.placeholder || 'Phone number'}</span>
                      </div>
                    ) : field.type === 'long_text' ? (
                      <div className="h-16 rounded-xl border border-[#E7E4DA] bg-white px-3 py-2 text-xs text-[#9CA3AF]">
                        {field.placeholder || 'Long answer...'}
                      </div>
                    ) : field.type === 'single_select' ||
                      field.type === 'multi_select' ||
                      field.type === 'dropdown' ? (
                      <div className="space-y-1.5">
                        <input
                          value={(field.options || []).join(', ')}
                          onChange={(e) =>
                            setFields((prev) =>
                              prev.map((f) =>
                                f.id === field.id
                                  ? {
                                      ...f,
                                      options: e.target.value.split(',').map((s) => s.trim()),
                                    }
                                  : f,
                              ),
                            )
                          }
                          placeholder="Comma-separated options (e.g. Option 1, Option 2)"
                          className="w-full h-9 px-3 rounded-xl border border-[#E7E4DA] bg-white text-xs text-[#4B4F56]"
                        />
                      </div>
                    ) : field.type === 'scale' ? (
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className="h-8 w-8 rounded-lg border border-[#E7E4DA] bg-white text-xs font-bold text-[#64686F] flex items-center justify-center"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="h-10 rounded-xl border border-[#E7E4DA] bg-white px-3 flex items-center text-xs text-[#9CA3AF]">
                        {field.placeholder || field.label}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Submit Button Preview */}
              <div className="pt-1">
                <div
                  className="w-full h-11 rounded-xl text-white text-xs font-bold flex items-center justify-center"
                  style={{ backgroundColor: buttonColor }}
                >
                  {buttonText || 'Submit'}
                </div>
              </div>
            </div>

            {/* Success Confirmation Card Preview */}
            <div className="rounded-2xl bg-white border border-[#E7E4DA] p-6 text-center space-y-2">
              <div className="mx-auto h-9 w-9 rounded-full bg-[#111827] text-white flex items-center justify-center">
                <Check className="h-4.5 w-4.5" />
              </div>
              <input
                value={successTitle}
                onChange={(e) => setSuccessTitle(e.target.value)}
                className="w-full text-center text-sm font-bold text-[#16191D] focus:outline-none"
              />
              <input
                value={successMessage}
                onChange={(e) => setSuccessMessage(e.target.value)}
                className="w-full text-center text-xs text-[#64686F] focus:outline-none"
              />
            </div>

            {/* Only You See This Footer */}
            <div className="rounded-2xl bg-[#ECEAE2]/70 border border-[#E2DFD5] p-4 space-y-2 text-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#64686F]">
                <Lock className="h-3 w-3" />
                Only you see this
              </p>
              <div className="flex items-center justify-between">
                <span className="text-[#64686F]">Contact List</span>
                <span className="font-semibold text-[#16191D]">Auto-created ({title || 'Form'})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64686F]">Confirmation email</span>
                <span className="font-semibold text-[#147A52]">Automatic</span>
              </div>
            </div>
          </div>

          {/* RIGHT: FORM SETTINGS */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-[#E7E4DA] p-4 space-y-5">
            <h3 className="text-sm font-bold text-[#16191D]">Form</h3>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#16191D]">Show title and description</span>
              <input
                type="checkbox"
                checked={showTitle}
                onChange={(e) => setShowTitle(e.target.checked)}
                className="accent-[#001F3F] h-4 w-4 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                Button text
              </label>
              <input
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-2">
                Button colour
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setButtonColor(c)}
                    className={`h-7 w-7 rounded-full cursor-pointer flex items-center justify-center ${
                      buttonColor === c ? 'ring-2 ring-offset-2 ring-[#001F3F]' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  >
                    {buttonColor === c && <Check className="h-3.5 w-3.5 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#16191D]">Close this form</label>
              <select
                value={closeMode}
                onChange={(e) => setCloseMode(e.target.value as any)}
                className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
              >
                <option value="never">Never</option>
                <option value="date">On a set date &amp; time</option>
                <option value="limit">After a response limit</option>
              </select>
              {closeMode === 'date' && (
                <input
                  type="datetime-local"
                  value={closeAt}
                  onChange={(e) => setCloseAt(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-white border border-[#E7E4DA] text-xs font-mono"
                />
              )}
              {closeMode === 'limit' && (
                <input
                  type="number"
                  min={1}
                  value={maxResponses}
                  onChange={(e) => setMaxResponses(e.target.value)}
                  placeholder="Max responses (e.g. 50)"
                  className="w-full h-9 px-3 rounded-xl bg-white border border-[#E7E4DA] text-xs font-mono"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
                UTM campaign tag <span className="font-normal text-[#8C9098]">(optional)</span>
              </label>
              <input
                value={utmTag}
                onChange={(e) => setUtmTag(e.target.value)}
                placeholder="e.g. ig_bio_launch"
                className="w-full h-9 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== VIEW 1: FORMS HOME / EMPTY STATE ==================== */
  return (
    <div className="space-y-6 w-full max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Your <span className="ed-dash-accent">Forms.</span>
        </h1>
        {forms.length > 0 && (
          <button
            type="button"
            onClick={() => setView('purpose')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[13px] font-semibold cursor-pointer transition"
          >
            <Plus className="h-4 w-4" />
            Create form
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-[14px] text-[#4B5563]">Loading forms...</div>
      ) : forms.length === 0 ? (
        /* Hero Empty State matching Forms Reference */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 pb-8">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#111827] leading-[1.18]">
                Ask people anything
              </h2>
              <p className="text-[15px] text-[#374151] leading-relaxed">
                Use a form for sign-ups, applications or feedback. Everyone who fills it in is
                automatically added to your contacts.
              </p>
            </div>
            <ul className="space-y-3 text-[14px] font-medium text-[#1F2937]">
              {[
                'Supports conditional logic',
                'Closes automatically on a set date and time',
                'Response limits',
                'Automatic confirmation messages',
                'Embeds on your website, or shares by link and QR code',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="h-4 w-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setView('purpose')}
              className="px-5 py-2.5 rounded-xl bg-[#0B1628] hover:bg-[#001F3F] text-white text-[14px] font-semibold cursor-pointer transition"
            >
              Create form
            </button>
          </div>

          {/* Right Lifestyle Photo + Floating Conditional Form Preview */}
          <div className="lg:col-span-7">
            <div className="relative rounded-[28px] overflow-hidden shadow-[0_18px_46px_rgba(11,22,40,0.12)] aspect-[4/3] min-h-[380px] sm:min-h-[430px] w-full bg-[#EFECE6]">
              <img
                src="/images/forms-hero-preview.webp"
                alt="Smiling creator sitting on a studio mat"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              {/* Subtle left vignette so overlaid cards pop cleanly */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-transparent pointer-events-none" />

              {/* Curved Connector SVG from Question 1 to Follow-up Question 2 */}
              <svg
                className="hidden sm:block absolute left-0 top-0 w-full h-full pointer-events-none z-10"
                viewBox="0 0 600 450"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M 50 188 L 32 188 Q 22 188 22 198 L 22 308 Q 22 318 32 318 L 72 318"
                  fill="none"
                  stroke="#0B1628"
                  strokeWidth="1.75"
                  strokeOpacity="0.65"
                />
                <circle cx="72" cy="318" r="3" fill="#0F766E" />
              </svg>

              {/* Floating Card 1: Primary Question */}
              <div className="absolute top-[7%] left-[4%] sm:left-[6%] z-20 w-[72%] sm:w-[55%] max-w-[300px] rounded-2xl bg-white shadow-[0_16px_40px_rgba(11,22,40,0.18)] border border-black/5 p-4 sm:p-5 space-y-2.5">
                <div>
                  <p className="text-[16px] sm:text-[18px] font-bold text-[#111827] leading-snug">
                    Book a trial class
                  </p>
                  <p className="text-[12px] sm:text-[13px] font-medium text-[#374151] mt-1">
                    Have you done pilates before?
                  </p>
                </div>
                <div className="space-y-2 pt-0.5">
                  <div className="rounded-xl border border-[#D1D5DB] bg-white px-3 py-2.5 text-[12.5px] font-medium text-[#1F2937] flex items-center gap-2.5">
                    <span className="h-4 w-4 rounded-full border-[1.5px] border-[#9CA3AF] shrink-0" />
                    <span>Yes, for a while</span>
                  </div>
                  <div className="rounded-xl border-[1.5px] border-[#0F766E] bg-[#ECFDF5]/70 px-3 py-2.5 text-[12.5px] font-semibold text-[#111827] flex items-center gap-2.5">
                    <span className="h-4 w-4 rounded-full border-[5px] border-[#0F766E] bg-white shrink-0" />
                    <span>No, this is my first time</span>
                  </div>
                </div>
              </div>

              {/* Floating Card 2: Conditional Follow-up */}
              <div className="absolute bottom-[17%] left-[10%] sm:left-[12%] z-20 w-[72%] sm:w-[54%] max-w-[295px] rounded-2xl bg-white shadow-[0_16px_40px_rgba(11,22,40,0.18)] border border-black/5 p-4 space-y-2">
                <p className="text-[12.5px] font-semibold text-[#111827]">
                  Anything I should know first?
                </p>
                <div className="rounded-lg border-[1.5px] border-[#0F766E] bg-white px-3 py-2 text-[12.5px] font-medium text-[#111827] flex items-center">
                  <span>My left knee gets sore</span>
                  <span className="inline-block w-[1.5px] h-4 bg-[#111827] ml-0.5" />
                </div>
              </div>

              {/* Bottom Dark Pill */}
              <div className="absolute bottom-[5%] left-[4%] sm:left-[6%] z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#111827]/85 backdrop-blur-sm text-white text-[12px] font-semibold shadow-lg">
                <Clock className="h-3.5 w-3.5 text-white" />
                <span>Closes Fri, 8 Jan, 6:00 pm</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#D1D5DB] divide-y divide-[#E5E7EB]">
          {forms.map((f) => (
            <div
              key={f.id}
              className="p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F9FAFB] transition"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[15px] font-bold text-[#111827]">{f.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                    {f.responsesCount} response{f.responsesCount === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="text-[12.5px] font-mono text-[#374151] truncate">{f.publicUrl}</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => openResponses(f)}
                  className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#0B1628] text-xs font-semibold hover:bg-[#DBEAFE] cursor-pointer"
                >
                  Responses
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(f.publicUrl);
                    notify('Form link copied!');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `<iframe src="${f.publicUrl}" width="100%" height="620" style="border:0;border-radius:16px;"></iframe>`,
                    );
                    notify('Embed iframe code copied!');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Embed
                </button>
                <a
                  href={f.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-lg border border-[#CBD5E1] text-[#374151] hover:bg-[#F3F4F6]"
                  title="Open live form"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => openEditorForForm(f)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteForm(f.id)}
                  className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Responses Modal */}
      {responsesModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[82vh] flex flex-col rounded-2xl bg-white border border-[#E7E4DA] shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#F0EDE5] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#16191D]">{responsesModal.form.title}</h3>
                <p className="text-xs text-[#64686F]">
                  {responsesModal.items.length} submission(s) · synced to Contacts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResponsesModal(null)}
                className="p-1.5 rounded-lg text-[#64686F] hover:bg-[#F2F0EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              {responsesModal.items.length === 0 ? (
                <p className="text-xs text-[#64686F] text-center py-8">No responses yet.</p>
              ) : (
                responsesModal.items.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl bg-[#FAF9F6] border border-[#ECE9E0] p-4 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#16191D]">{r.name || 'Respondent'}</span>
                      <span className="text-[11px] text-[#8C9098]">
                        {new Date(r.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[#4B4F56]">
                      {r.email || '—'} {r.phone ? `· ${r.phone}` : ''}
                    </p>
                    {r.answers && Object.keys(r.answers).length > 0 && (
                      <div className="pt-2 border-t border-[#E7E4DA] space-y-1">
                        {Object.entries(r.answers).map(([k, v]) => (
                          <p key={k} className="text-[#374151]">
                            <span className="font-semibold">{k}:</span>{' '}
                            {Array.isArray(v) ? v.join(', ') : String(v)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
