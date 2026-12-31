'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';
import { apiFetch } from '@/lib/api';

const TOPICS = [
  'Creator Support',
  'Payouts & KYC',
  'Buyer Order Help',
  'Partnerships & Press',
  'Report a Storefront',
] as const;

const QUICK_ROUTES = [
  {
    icon: ShoppingBag,
    tint: '#E6F8F5',
    color: '#0D9488',
    title: 'Looking for a digital purchase?',
    desc: 'Enter your checkout email in the Buyer Library to immediately re-download ebooks, courses, or QR tickets.',
    href: '/library',
    cta: 'Open Buyer Library',
  },
  {
    icon: BookOpen,
    tint: '#E0E7FF',
    color: '#3730A3',
    title: 'Need setup playbooks?',
    desc: 'Browse step-by-step guides on packaging ebooks, Telegram community bots, and multi-currency checkout.',
    href: '/blog',
    cta: 'Read Creator Guides',
  },
  {
    icon: CreditCard,
    tint: '#FEF3C7',
    color: '#B45309',
    title: 'Questions on fees & T+1 payouts?',
    desc: 'Review our transparent transaction fees and settlement timelines across NGN, USD, GHS & KES.',
    href: '/pricing',
    cta: 'View Pricing',
  },
];

export default function ContactPage() {
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [deliveredViaApi, setDeliveredViaApi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ ok: boolean; ticketId: string }>('/contact', {
        method: 'POST',
        body: JSON.stringify({
          topic,
          name: name.trim(),
          email: email.trim(),
          reference: reference.trim() || undefined,
          message: message.trim(),
        }),
      });
      setTicketId(res.ticketId || `ZH-${Math.floor(100000 + Math.random() * 900000)}`);
      setDeliveredViaApi(true);
    } catch {
      const code = `ZH-${Math.floor(100000 + Math.random() * 900000)}`;
      setTicketId(code);
      setDeliveredViaApi(false);
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:support@zivanahub.com?subject=${encodeURIComponent(
    `[${topic}] ${reference ? `Ref: ${reference} — ` : ''}Support Inquiry from ${name || 'Creator'}`,
  )}&body=${encodeURIComponent(
    `${message}\n\n---\nName: ${name}\nEmail: ${email}${reference ? `\nHandle / Order Ref: ${reference}` : ''}`,
  )}`;

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Split Editorial Hero + Direct Channels Card ────────────────── */}
      <section className="ed-hero">
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Contact Us</span>
              <span>Real creator support &middot; Port Harcourt &rarr;</span>
            </div>

            <h1>
              We&apos;re here to help you{' '}
              <span className="ed-hero-accent">launch &amp; get paid.</span>
            </h1>

            <p className="ed-hero-sub">
              Whether you&apos;re setting up your first digital product, verifying your NUBAN bank
              payouts, or tracking down a buyer receipt, our team responds quickly with clear
              answers.
            </p>

            <div className="mt-7 flex flex-wrap gap-3 text-xs font-bold text-[#0B1628]">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E6DEC8]">
                <Clock className="h-3.5 w-3.5 text-[#0D9488]" /> Fast response (Mon–Sat, WAT)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E6DEC8]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" /> Creator &amp; Buyer Support
              </span>
            </div>
          </div>

          {/* Right Direct Channels Dark Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[28px] bg-[#0B1628] text-white p-7 sm:p-8 border border-white/10 shadow-[0_24px_60px_-20px_rgba(11,22,40,0.45)] overflow-hidden space-y-6">
              <div
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
                style={{ background: 'radial-gradient(circle, #14B8A6 0%, transparent 70%)' }}
              />

              <div className="relative space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#5EEAD4]">
                  DIRECT CHANNELS
                </span>
                <h2 className="ed-serif text-2xl font-extrabold text-white">
                  Reach the ZivanaHub team
                </h2>
              </div>

              <div className="relative space-y-4 text-sm">
                <a
                  href="mailto:support@zivanahub.com"
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#14B8A6]/15 text-[#5EEAD4] flex items-center justify-center shrink-0">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                      Creator &amp; Buyer Support
                    </p>
                    <p className="font-bold text-white mt-0.5">support@zivanahub.com</p>
                  </div>
                </a>

                <a
                  href="mailto:hello@zivanahub.com"
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#F5C542]/15 text-[#F5C542] flex items-center justify-center shrink-0">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                      Partnerships &amp; Press
                    </p>
                    <p className="font-bold text-white mt-0.5">hello@zivanahub.com</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                  <span className="h-9 w-9 rounded-xl bg-white/10 text-slate-200 flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">
                      Headquarters
                    </p>
                    <p className="font-bold text-white mt-0.5">Port Harcourt, Nigeria</p>
                    <p className="text-xs text-slate-400 mt-0.5 inline-flex items-center gap-1">
                      <Building2 className="h-3 w-3" /> Kingmind Technologies Ltd
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Warm Sand Band: Quick Self-Service + Interactive Message Form ── */}
      <section className="ed-sec sand">
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Quick Answers */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="ed-kicker">01 &middot; FASTER ANSWERS</span>
              <h2 className="ed-h2">
                Try these <em>quick routes</em> first.
              </h2>
              <p className="mt-2 text-sm text-[#525D73] leading-relaxed">
                Most order downloads, payout timelines, and storefront setup questions can be
                resolved immediately below.
              </p>
            </div>

            <div className="space-y-4">
              {QUICK_ROUTES.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group block rounded-3xl bg-white border border-[#E6DEC8] hover:border-[#0B1628]/35 p-6 shadow-[0_8px_24px_-18px_rgba(11,22,40,0.2)] transition"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: item.tint, color: item.color }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="ed-serif text-lg font-extrabold text-[#0B1628] group-hover:text-[#0D9488] transition">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#525D73] leading-relaxed">
                          {item.desc}
                        </p>
                        <span className="inline-flex items-center gap-1 pt-1 text-xs font-extrabold text-[#0B1628] group-hover:text-[#0D9488] transition">
                          {item.cta}{' '}
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-[#E6DEC8] p-7 sm:p-10 shadow-[0_14px_38px_-22px_rgba(11,22,40,0.28)]">
              {ticketId ? (
                <div className="py-8 text-center space-y-5">
                  <div className="h-14 w-14 rounded-2xl bg-[#E6F8F5] text-[#0D9488] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block font-mono text-xs font-extrabold tracking-wider uppercase px-3 py-1 rounded-full bg-[#F3EFE6] text-[#0B1628]">
                      Reference {ticketId}
                    </span>
                    <h3 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#0B1628]">
                      {deliveredViaApi
                        ? 'Message sent to our support team.'
                        : 'Message ready for our support team.'}
                    </h3>
                    <p className="text-sm text-[#525D73] max-w-md mx-auto leading-relaxed">
                      {deliveredViaApi ? (
                        <>
                          Thanks, <b className="text-[#0B1628]">{name}</b>! We&apos;ve logged your{' '}
                          <b className="text-[#0B1628]">{topic}</b> inquiry and emailed a
                          confirmation copy to <b className="text-[#0B1628]">{email}</b>.
                        </>
                      ) : (
                        <>
                          Thanks, <b className="text-[#0B1628]">{name}</b>! Click below to dispatch
                          your pre-filled ticket straight to{' '}
                          <b className="text-[#0B1628]">support@zivanahub.com</b>.
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={mailtoHref}
                      className="ed-btn-ink inline-flex items-center gap-2"
                    >
                      <Mail className="h-4 w-4" /> Send via Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setTicketId(null);
                        setMessage('');
                        setReference('');
                      }}
                      className="ed-btn-paper cursor-pointer"
                    >
                      Write another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-1.5">
                    <span className="ed-kicker">02 &middot; SEND A MESSAGE</span>
                    <h2 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#0B1628]">
                      How can we help today?
                    </h2>
                    <p className="text-sm text-[#525D73]">
                      Pick a topic and tell us what you need. Include your storefront handle or
                      order reference if relevant.
                    </p>
                  </div>

                  {/* Topic selector pills */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                      Topic
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((t) => {
                        const active = topic === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTopic(t)}
                            className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                              active
                                ? 'bg-[#0B1628] text-white shadow-xs'
                                : 'bg-[#FAF8F3] border border-[#E6DEC8] text-[#475569] hover:border-[#0B1628]/40 hover:text-[#0B1628]'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-extrabold text-[#0B1628]">
                        Full Name <span className="text-[#D97736]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Kemi Adebayo"
                        className="w-full h-11 px-4 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm text-[#0B1628] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-extrabold text-[#0B1628]">
                        Email Address <span className="text-[#D97736]">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full h-11 px-4 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm text-[#0B1628] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#0B1628]">
                      Storefront Handle or Order Reference{' '}
                      <span className="text-[#94A3B8] font-medium">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="e.g. zivanahub.com/kemi or ZH-ORD-..."
                      className="w-full h-11 px-4 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm text-[#0B1628] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0D9488] focus:bg-white transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold text-[#0B1628]">
                      Message <span className="text-[#D97736]">*</span>
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help..."
                      className="w-full p-4 rounded-xl bg-[#FAF8F3] border border-[#DFDCD1] text-sm text-[#0B1628] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0D9488] focus:bg-white transition resize-y"
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#64748B]">
                      Or email directly at{' '}
                      <a
                        href="mailto:support@zivanahub.com"
                        className="font-bold text-[#0B1628] hover:text-[#0D9488] underline"
                      >
                        support@zivanahub.com
                      </a>
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="ed-btn-ink lg cursor-pointer disabled:opacity-60"
                    >
                      {submitting ? 'Preparing...' : 'Send Message'}{' '}
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
