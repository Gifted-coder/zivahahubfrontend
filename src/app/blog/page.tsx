'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { CREATOR_GUIDES } from '@/data/guides';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function CreatorGuidesHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', ...Array.from(new Set(CREATOR_GUIDES.map((g) => g.category)))];

  const visible =
    selectedCategory === 'All'
      ? CREATOR_GUIDES
      : CREATOR_GUIDES.filter((g) => g.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-14 space-y-12">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold">
            <BookOpen className="h-3.5 w-3.5 text-[#D97736]" /> ZivanaHub Creator Guides
          </span>
          <h1 className="ed-serif text-4xl sm:text-5xl font-extrabold tracking-tight text-[#001F3F]">
            Practical playbooks for digital creators
          </h1>
          <p className="text-sm sm:text-base text-[#525D73] leading-relaxed">
            Step-by-step guides on packaging digital products, pricing for profit, automating
            Telegram communities, and getting paid globally from Africa.
          </p>

          <div className="pt-3 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#001F3F] text-white'
                    : 'bg-white border border-[#E5E2D9] text-[#4B4F56] hover:text-[#001F3F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((guide) => (
            <Link
              key={guide.slug}
              href={`/blog/${guide.slug}`}
              className="group rounded-3xl bg-white border border-[#E5E2D9] p-7 flex flex-col justify-between gap-6 shadow-xs hover:shadow-lg hover:border-[#001F3F]/30 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[#D97736] tracking-wider">{guide.category}</span>
                  <span className="text-[#8C9098] inline-flex items-center gap-1 font-medium">
                    <Clock className="h-3 w-3" /> {guide.readTime}
                  </span>
                </div>
                <h2 className="ed-serif text-xl font-extrabold text-[#001F3F] leading-snug group-hover:text-[#0F766E] transition">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#525D73] leading-relaxed">{guide.summary}</p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#001F3F]">
                Read guide <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <section className="rounded-3xl bg-[#001F3F] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F4A261]">
              <Sparkles className="h-3.5 w-3.5" /> Ready to launch?
            </span>
            <h2 className="ed-serif text-2xl sm:text-3xl font-extrabold">
              Turn your knowledge into global income today
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Open your free ZivanaHub storefront, upload your first file, and share one link.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/signup"
              className="px-6 py-3 rounded-full bg-[#D97736] hover:bg-[#B85F24] text-white text-xs font-extrabold inline-flex items-center gap-2 transition"
            >
              Start Selling Free <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/pricing"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold transition"
            >
              See Pricing
            </Link>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
