import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Home, ShoppingBag } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function NotFoundPage() {
  return (
    <div className="ed min-h-screen flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 flex items-center py-16 sm:py-24 px-5 sm:px-8">
        <div className="max-w-3xl w-full mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E2D9] text-xs font-bold text-[#0B1628]">
            <span className="font-mono text-[#0D9488]">404</span>
            <span>Page or storefront not found</span>
          </div>

          <div className="space-y-3">
            <h1 className="ed-serif text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0B1628] leading-[1.1]">
              We couldn&apos;t find that <span className="ed-hero-accent">page.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
              The storefront handle, product link, or guide you opened may have moved or hasn&apos;t
              been published yet.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="ed-btn-ink lg">
              <Home className="h-4 w-4" /> Back to Home
            </Link>
            <Link href="/marketplace" className="ed-btn-paper">
              Explore Marketplace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <Link
              href="/library"
              className="rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-5 space-y-1.5 transition"
            >
              <ShoppingBag className="h-4 w-4 text-[#0D9488]" />
              <p className="text-sm font-bold text-[#0B1628]">Buyer Library</p>
              <p className="text-xs text-[#64748B]">Access your past digital purchases &amp; passes</p>
            </Link>
            <Link
              href="/blog"
              className="rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-5 space-y-1.5 transition"
            >
              <BookOpen className="h-4 w-4 text-[#0D9488]" />
              <p className="text-sm font-bold text-[#0B1628]">Creator Guides</p>
              <p className="text-xs text-[#64748B]">Playbooks for launching &amp; getting paid</p>
            </Link>
            <Link
              href="/contact"
              className="rounded-2xl bg-white border border-[#E7E4DA] hover:border-[#0B1628] p-5 space-y-1.5 transition"
            >
              <Compass className="h-4 w-4 text-[#0D9488]" />
              <p className="text-sm font-bold text-[#0B1628]">Contact Support</p>
              <p className="text-xs text-[#64748B]">Reach the ZivanaHub team directly</p>
            </Link>
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
