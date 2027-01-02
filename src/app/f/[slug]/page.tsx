'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Check, Lock } from 'lucide-react';
import { API_BASE } from '@/lib/api';

interface PublicField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

interface PublicFormPayload {
  id: string;
  slug: string;
  title: string;
  description: string;
  fields: PublicField[];
  buttonText: string;
  buttonColor: string;
  successTitle: string;
  successMessage: string;
  showTitle: boolean;
  isClosed: boolean;
  studioName: string;
  storeSlug: string;
}

export default function PublicFormPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [form, setForm] = useState<PublicFormPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [values, setValues] = useState<Record<string, any>>({});
  const [dialCode, setDialCode] = useState('+234');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/forms/public/${encodeURIComponent(slug)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((data) => setForm(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSubmitting(true);
    setError('');

    let name = '';
    let email = '';
    let phone = '';
    const answers: Record<string, any> = {};

    for (const f of form.fields) {
      const val = values[f.id];
      if (f.type === 'name' && !name) name = String(val || '').trim();
      if (f.type === 'email' && !email) email = String(val || '').trim();
      if (f.type === 'phone' && !phone && val) {
        phone = `${dialCode}${String(val).trim().replace(/^0+/, '')}`;
      }
      answers[f.label] = f.type === 'phone' && val ? `${dialCode}${String(val).trim()}` : val ?? '';
    }

    try {
      const res = await fetch(`${API_BASE}/forms/public/${encodeURIComponent(form.slug)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, answers }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Submission failed');
      setSubmitted({
        title: json.successTitle || form.successTitle,
        message: json.successMessage || form.successMessage,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit form.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6 text-sm text-[#64686F]">
        Loading form...
      </div>
    );
  }

  if (notFound || !form) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#E7E4DA] p-8 text-center space-y-3">
          <h1 className="text-lg font-bold text-[#16191D]">Form not found</h1>
          <p className="text-xs text-[#64686F]">
            This form link may have been removed or changed by the creator.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded-xl bg-[#001F3F] text-white text-xs font-semibold"
          >
            Back to ZivanaHub
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] py-12 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E7E4DA] shadow-sm p-6 sm:p-8 space-y-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0D9488]">
          {form.studioName}
        </p>

        {form.isClosed ? (
          <div className="py-10 text-center space-y-2">
            <div className="mx-auto h-10 w-10 rounded-full bg-[#F2F0EA] text-[#64686F] flex items-center justify-center">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-bold text-[#16191D]">This form is closed</h1>
            <p className="text-xs text-[#64686F]">
              It is no longer accepting new responses.
            </p>
          </div>
        ) : submitted ? (
          <div className="py-10 text-center space-y-3">
            <div
              className="mx-auto h-12 w-12 rounded-full text-white flex items-center justify-center"
              style={{ backgroundColor: form.buttonColor || '#001F3F' }}
            >
              <Check className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-extrabold text-[#16191D]">{submitted.title}</h1>
            <p className="text-sm text-[#4B4F56] max-w-sm mx-auto">{submitted.message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {form.showTitle && (
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold text-[#16191D]">{form.title}</h1>
                {form.description && (
                  <p className="text-xs text-[#64686F] leading-relaxed">{form.description}</p>
                )}
              </div>
            )}

            <div className="space-y-4">
              {form.fields.map((field) => (
                <div key={field.id} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#16191D]">
                    {field.label}
                    {field.required && <span className="text-[#B91C1C] ml-0.5">*</span>}
                  </label>

                  {field.type === 'phone' ? (
                    <div className="flex items-center rounded-xl border border-[#E7E4DA] overflow-hidden focus-within:border-[#001F3F]">
                      <select
                        value={dialCode}
                        onChange={(e) => setDialCode(e.target.value)}
                        className="h-10 px-2.5 bg-[#FAF9F6] border-r border-[#E7E4DA] text-xs font-semibold"
                      >
                        <option value="+234">+234</option>
                        <option value="+233">+233</option>
                        <option value="+254">+254</option>
                        <option value="+27">+27</option>
                        <option value="+44">+44</option>
                        <option value="+1">+1</option>
                      </select>
                      <input
                        type="tel"
                        required={field.required}
                        value={values[field.id] || ''}
                        onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                        placeholder={field.placeholder || 'Enter number'}
                        className="flex-1 h-10 px-3 text-xs focus:outline-none"
                      />
                    </div>
                  ) : field.type === 'long_text' ? (
                    <textarea
                      rows={4}
                      required={field.required}
                      value={values[field.id] || ''}
                      onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                      placeholder={field.placeholder || 'Type your answer...'}
                      className="w-full p-3 rounded-xl border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                    />
                  ) : field.type === 'dropdown' ? (
                    <select
                      required={field.required}
                      value={values[field.id] || ''}
                      onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                      className="w-full h-10 px-3 rounded-xl border border-[#E7E4DA] text-xs bg-white focus:outline-none focus:border-[#001F3F]"
                    >
                      <option value="">Select an option...</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'single_select' ? (
                    <div className="space-y-2">
                      {(field.options || []).map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 rounded-xl border border-[#E7E4DA] px-3.5 py-2.5 text-xs cursor-pointer hover:bg-[#FAF9F6]"
                        >
                          <input
                            type="radio"
                            name={field.id}
                            required={field.required}
                            checked={values[field.id] === opt}
                            onChange={() => setValues((p) => ({ ...p, [field.id]: opt }))}
                            className="accent-[#001F3F]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'multi_select' ? (
                    <div className="space-y-2">
                      {(field.options || []).map((opt) => {
                        const arr: string[] = Array.isArray(values[field.id]) ? values[field.id] : [];
                        const checked = arr.includes(opt);
                        return (
                          <label
                            key={opt}
                            className="flex items-center gap-2.5 rounded-xl border border-[#E7E4DA] px-3.5 py-2.5 text-xs cursor-pointer hover:bg-[#FAF9F6]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setValues((p) => ({
                                  ...p,
                                  [field.id]: checked
                                    ? arr.filter((x) => x !== opt)
                                    : [...arr, opt],
                                }))
                              }
                              className="accent-[#001F3F]"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : field.type === 'scale' ? (
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setValues((p) => ({ ...p, [field.id]: n }))}
                          className={`h-10 w-10 rounded-xl border text-xs font-bold cursor-pointer transition ${
                            values[field.id] === n
                              ? 'bg-[#001F3F] text-white border-[#001F3F]'
                              : 'bg-white text-[#4B4F56] border-[#E7E4DA]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type={
                        field.type === 'email'
                          ? 'email'
                          : field.type === 'number'
                          ? 'number'
                          : 'text'
                      }
                      required={field.required}
                      value={values[field.id] || ''}
                      onChange={(e) => setValues((p) => ({ ...p, [field.id]: e.target.value }))}
                      placeholder={field.placeholder || ''}
                      className="w-full h-10 px-3.5 rounded-xl border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                    />
                  )}
                </div>
              ))}
            </div>

            {error && (
              <p className="text-xs font-semibold text-[#B91C1C] bg-[#FCE8E6] px-3 py-2 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition"
              style={{ backgroundColor: form.buttonColor || '#001F3F' }}
            >
              {submitting ? 'Submitting...' : form.buttonText || 'Submit'}
            </button>
          </form>
        )}
      </div>

      <p className="text-[11px] text-[#8C9098] mt-6">
        Powered by{' '}
        <Link href="/" className="font-semibold text-[#001F3F] hover:underline">
          ZivanaHub
        </Link>
      </p>
    </div>
  );
}
