'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Layers,
  Share2,
  Sparkles,
} from 'lucide-react';
import { CREATOR_GUIDES } from '@/data/guides';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function GuideDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const currentIndex = Math.max(
    0,
    CREATOR_GUIDES.findIndex((g) => g.slug === slug),
  );
  const guide = CREATOR_GUIDES[currentIndex] || CREATOR_GUIDES[0];
  const prevGuide = currentIndex > 0 ? CREATOR_GUIDES[currentIndex - 1] : null;
  const nextGuide =
    currentIndex < CREATOR_GUIDES.length - 1 ? CREATOR_GUIDES[currentIndex + 1] : null;
  const related = CREATOR_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Warm Sand Editorial Article Header ─────────────────────────── */}
      <section className="bg-[#F3EFE6] border-b border-[#E6DEC8] py-12 sm:py-16">
        <div className="ed-wrap space-y-6">
          {/* Breadcrumb + Back link */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#64748B] font-medium">
              <Link href="/" className="hover:text-[#0B1628] transition">
                Home
              </Link>
              <span>&rsaquo;</span>
              <Link href="/blog" className="hover:text-[#0B1628] transition">
                Creator Guides
              </Link>
              <span>&rsaquo;</span>
              <span className="text-[#0B1628] font-bold truncate max-w-[220px] sm:max-w-md">
                {guide.title}
              </span>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E6DEC8] text-xs font-bold text-[#0B1628] hover:border-[#0B1628]/40 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All guides
            </Link>
          </div>

          {/* Meta badges */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#525D73]">
            <span className="px-3 py-1 rounded-full bg-[#0B1628] text-white font-bold tracking-wider uppercase text-[11px]">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DEC8]">
              <Clock className="h-3.5 w-3.5 text-[#0D9488]" /> {guide.readTime}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DEC8]">
              <Layers className="h-3.5 w-3.5 text-[#0D9488]" /> {guide.sections.length} chapters
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DEC8]">
              <Calendar className="h-3.5 w-3.5 text-[#B45309]" /> Updated {guide.updatedAt}
            </span>
          </div>

          {/* Title & Summary */}
          <div className="max-w-4xl space-y-4">
            <h1 className="ed-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1628] leading-[1.1]">
              {guide.title}
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-3xl">
              {guide.summary}
            </p>
          </div>

          {/* Editorial Byline + Copy Link */}
          <div className="pt-4 border-t border-[#E6DEC8] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full overflow-hidden border border-[#E6DEC8] bg-white shrink-0">
                <img
                  src="/images/zivanahub-icon.png"
                  alt="ZivanaHub Editorial"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-[#0B1628]">ZivanaHub Editorial Team</p>
                <p className="text-[#64748B]">Creator Commerce Playbooks &middot; Port Harcourt</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E6DEC8] hover:border-[#0B1628]/40 text-xs font-bold text-[#0B1628] transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#0D9488]" /> Link copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#0D9488]" /> Share guide
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ── Main Content + Sticky Table of Contents ─────────────────────── */}
      <main className="flex-1 bg-[#FAF8F3] py-14 sm:py-16">
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Sticky Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="rounded-3xl bg-white border border-[#E6DEC8] p-6 space-y-4 shadow-[0_10px_28px_-20px_rgba(11,22,40,0.22)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0D9488]">
                  In This Guide
                </p>
                <BookOpen className="h-4 w-4 text-[#0D9488]" />
              </div>

              <nav className="space-y-1.5">
                {guide.sections.map((sec, idx) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F3EFE6] transition"
                  >
                    <span className="font-mono text-[11px] font-bold text-[#0D9488] bg-[#E6F8F5] px-2 py-0.5 rounded-md shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-semibold text-[#334155] group-hover:text-[#0B1628] leading-snug">
                      {sec.heading.replace(/^\d+\.\s*/, '')}
                    </span>
                  </a>
                ))}
              </nav>
            </div>

            {/* Companion Studio Launch Card */}
            <div className="rounded-3xl bg-[#0B1628] text-white p-6 space-y-4 shadow-[0_16px_38px_-18px_rgba(11,22,40,0.5)]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5EEAD4]">
                <Sparkles className="h-3.5 w-3.5" /> Apply this playbook
              </span>
              <h3 className="ed-serif text-xl font-extrabold leading-snug">
                Launch your digital storefront in minutes
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Upload ebooks, courses, or paid Telegram passes with automated delivery and T+1
                payouts.
              </p>
              <Link
                href="/signup"
                className="w-full justify-center inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#14B8A6] hover:bg-[#2DD4BF] text-[#051336] text-xs font-extrabold transition"
              >
                Start Selling Free <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>

          {/* Article Chapters as Tactile Craft Cards */}
          <article className="lg:col-span-8 space-y-6">
            {guide.sections.map((sec, idx) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 rounded-3xl bg-white border border-[#E6DEC8] p-7 sm:p-9 space-y-4 shadow-[0_8px_24px_-18px_rgba(11,22,40,0.18)]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[11px] font-extrabold tracking-widest uppercase text-[#0D9488] bg-[#E6F8F5] px-2.5 py-1 rounded-full">
                    Chapter {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h2 className="ed-serif text-2xl sm:text-[1.65rem] font-extrabold text-[#0B1628] leading-snug">
                  {sec.heading.replace(/^\d+\.\s*/, '')}
                </h2>

                <div className="space-y-4">
                  {sec.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15px] sm:text-[15.5px] text-[#334155] leading-[1.78]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#E6DEC8] p-5 sm:p-6 space-y-3 mt-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      Key Takeaways
                    </p>
                    <ul className="space-y-2.5">
                      {sec.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm text-[#1E293B] leading-relaxed"
                        >
                          <span className="h-5 w-5 rounded-full bg-[#E6F8F5] text-[#0D9488] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}

            {/* Previous / Next Guide Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {prevGuide ? (
                <Link
                  href={`/blog/${prevGuide.slug}`}
                  className="group rounded-2xl bg-white border border-[#E6DEC8] hover:border-[#0B1628]/40 p-5 flex flex-col justify-between gap-2 transition"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <ArrowLeft className="h-3 w-3" /> Previous guide
                  </span>
                  <p className="ed-serif text-base font-extrabold text-[#0B1628] group-hover:text-[#0D9488] transition">
                    {prevGuide.title}
                  </p>
                </Link>
              ) : (
                <div />
              )}

              {nextGuide && (
                <Link
                  href={`/blog/${nextGuide.slug}`}
                  className="group rounded-2xl bg-white border border-[#E6DEC8] hover:border-[#0B1628]/40 p-5 flex flex-col justify-between gap-2 text-left sm:text-right transition"
                >
                  <span className="inline-flex items-center sm:justify-end gap-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Next guide <ArrowRight className="h-3 w-3" />
                  </span>
                  <p className="ed-serif text-base font-extrabold text-[#0B1628] group-hover:text-[#0D9488] transition">
                    {nextGuide.title}
                  </p>
                </Link>
              )}
            </div>
          </article>
        </div>
      </main>

      {/* ── Warm Sand FAQ Section ───────────────────────────────────────── */}
      {guide.faqs.length > 0 && (
        <section className="ed-sec sand">
          <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-4 space-y-4">
              <span className="ed-kicker">02 &middot; COMMON QUESTIONS</span>
              <h2 className="ed-h2">
                Frequently asked <em>questions.</em>
              </h2>
              <p className="text-sm text-[#525D73] leading-relaxed">
                Quick answers about packaging, automated delivery, and getting paid on ZivanaHub.
              </p>
              <Link href="/signup" className="ed-btn-ink inline-flex mt-2">
                Create Free Studio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {guide.faqs.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl bg-white border transition overflow-hidden ${
                      isOpen ? 'border-[#0D9488] shadow-xs' : 'border-[#E6DEC8]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left text-sm sm:text-[15px] font-extrabold text-[#0B1628] cursor-pointer"
                    >
                      <span>{f.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#0D9488] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-[#475569] leading-relaxed border-t border-[#F3EFE6] pt-4">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Related Creator Guides + Dark Navy CTA ─────────────────────── */}
      <section className="ed-sec">
        <div className="ed-wrap space-y-12">
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="ed-kicker">03 &middot; KEEP READING</span>
                <h2 className="ed-h2">
                  Related creator <em>playbooks.</em>
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1628] hover:text-[#0D9488] transition"
              >
                View all guides <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/blog/${r.slug}`}
                  className="group p-6 rounded-3xl bg-white border border-[#E6DEC8] hover:border-[#0B1628]/35 hover:shadow-md flex items-start justify-between gap-4 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="text-[#0D9488] uppercase tracking-wider">{r.category}</span>
                      <span className="text-[#94A3B8]">&middot;</span>
                      <span className="text-[#64748B] font-medium">{r.readTime}</span>
                    </div>
                    <p className="ed-serif text-lg font-extrabold text-[#0B1628] group-hover:text-[#0D9488] leading-snug transition">
                      {r.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[#525D73] line-clamp-2 leading-relaxed">
                      {r.summary}
                    </p>
                  </div>
                  <span className="h-9 w-9 rounded-full bg-[#F3EFE6] group-hover:bg-[#0B1628] text-[#0B1628] group-hover:text-white flex items-center justify-center shrink-0 transition">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="ed-cta-box">
            <span className="ed-kicker text-[#5EEAD4]">ZIVANAHUB STUDIO</span>
            <h3 className="ed-serif text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
              Ready to sell your <em className="text-[#5EEAD4]">first product?</em>
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Launch your free storefront, upload your files, and start getting paid automatically
              across NGN, USD, GHS &amp; KES.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup" className="ed-btn-amber">
                Start selling free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/pricing" className="ed-btn-ghost-dark">
                See pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
