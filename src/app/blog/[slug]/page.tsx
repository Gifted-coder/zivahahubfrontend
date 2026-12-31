'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Clock,
  Sparkles,
} from 'lucide-react';
import { CREATOR_GUIDES } from '@/data/guides';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function GuideDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const guide = CREATOR_GUIDES.find((g) => g.slug === slug) || CREATOR_GUIDES[0];
  const related = CREATOR_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 4);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col">
      <MarketingNavbar />

      {/* Editorial Hero */}
      <section className="bg-[#FAF8F3] border-b border-[#E7E4DA] py-12 sm:py-16 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center gap-2 text-xs text-[#64686F] font-medium">
            <Link href="/" className="hover:text-[#001F3F]">
              Home
            </Link>
            <span>&rsaquo;</span>
            <Link href="/blog" className="hover:text-[#001F3F]">
              Creator Guides
            </Link>
            <span>&rsaquo;</span>
            <span className="text-[#001F3F] font-semibold truncate">{guide.title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#64686F]">
            <span className="px-2.5 py-0.5 rounded-full bg-[#E8EEF5] text-[#001F3F] font-bold">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {guide.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Updated {guide.updatedAt}
            </span>
          </div>

          <h1 className="ed-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-[#001F3F] max-w-3xl leading-[1.12]">
            {guide.title}
          </h1>
          <p className="text-sm sm:text-base text-[#525D73] max-w-2xl leading-relaxed">
            {guide.summary}
          </p>

          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#001F3F] hover:underline pt-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All creator guides
          </Link>
        </div>
      </section>

      {/* Main Content + Sticky Table of Contents */}
      <main className="flex-1 bg-white py-14 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky TOC */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-[#F7F6F2] border border-[#E5E2D9] p-5 space-y-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64686F]">
                In This Guide
              </p>
              <nav className="space-y-2 text-xs">
                {guide.sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block text-[#4B4F56] hover:text-[#001F3F] font-medium leading-snug transition"
                  >
                    {sec.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Article Body */}
          <article className="lg:col-span-8 space-y-10">
            {guide.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="space-y-4 scroll-mt-24">
                <h2 className="ed-serif text-2xl font-extrabold text-[#001F3F]">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-[15px] text-[#4B4F56] leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <div className="rounded-2xl bg-[#FAF8F3] border border-[#E7E4DA] p-5 space-y-2">
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#16191D]">
                      {sec.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>

      {/* Guide FAQ Section */}
      {guide.faqs.length > 0 && (
        <section className="bg-[#F7F6F2] border-t border-[#E7E4DA] py-16 px-5 sm:px-8">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <h2 className="ed-serif text-3xl font-extrabold text-[#001F3F]">
                Frequently asked questions
              </h2>
              <p className="text-xs text-[#525D73]">
                Quick answers about selling, delivery, and getting paid on ZivanaHub.
              </p>
              <Link
                href="/signup"
                className="inline-block px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
              >
                Create Free Studio
              </Link>
            </div>
            <div className="lg:col-span-8 space-y-3">
              {guide.faqs.map((f, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-white border border-[#E5E2D9] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-bold text-[#001F3F] cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#525D73] leading-relaxed">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Reading */}
      <section className="bg-white border-t border-[#E7E4DA] py-14 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <h2 className="ed-serif text-2xl font-extrabold text-[#001F3F]">Related creator guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/blog/${r.slug}`}
                className="p-5 rounded-2xl bg-[#FAF8F3] border border-[#E7E4DA] hover:border-[#001F3F]/30 flex items-start justify-between gap-3 transition"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#001F3F]">{r.title}</p>
                  <p className="text-xs text-[#64686F] mt-1 line-clamp-2">{r.summary}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#001F3F] shrink-0 mt-0.5" />
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-3xl bg-[#001F3F] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F4A261]">
                <Sparkles className="h-3.5 w-3.5" /> ZivanaHub Studio
              </span>
              <h3 className="ed-serif text-2xl font-extrabold">Ready to sell your first product?</h3>
              <p className="text-xs text-slate-300">
                Launch your free storefront, upload your files, and start getting paid automatically.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/signup"
                className="px-6 py-3 rounded-full bg-[#D97736] hover:bg-[#B85F24] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                Start selling free <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/pricing"
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold"
              >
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
