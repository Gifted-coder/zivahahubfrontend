import React from 'react';
import Link from 'next/link';
import { ArrowRight, Globe2, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-16 space-y-16">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5 text-[#D97736]" /> About ZivanaHub
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#001F3F]">
            Built for African &amp; global creators to sell without friction
          </h1>
          <p className="text-sm sm:text-base text-[#525D73] leading-relaxed">
            ZivanaHub gives designers, educators, coaches, writers, and community builders one
            clean studio to sell digital products, host courses, run paid Telegram groups, issue QR
            event passes, accept Fan Support, and get paid automatically into their local bank.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Zap,
              title: 'Instant Fulfilment',
              desc: 'Encrypted downloads, course access, QR tickets, and single-use Telegram invites fire seconds after checkout.',
            },
            {
              icon: Globe2,
              title: 'Borderless Payments',
              desc: 'Accept NGN, USD, GBP, GHS, and KES via Paystack, Stripe, and Flutterwave with automatic bank splits.',
            },
            {
              icon: ShieldCheck,
              title: 'Creator-First Trust',
              desc: 'Transparent pricing, verified payouts, buyer library access, and built-in dispute protection.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl bg-white border border-[#E5E2D9] p-7 space-y-3 shadow-xs"
              >
                <span className="h-11 w-11 rounded-xl bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="text-base font-extrabold text-[#001F3F]">{item.title}</h2>
                <p className="text-xs sm:text-sm text-[#525D73] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        <section className="rounded-3xl bg-[#001F3F] text-white p-8 sm:p-12 text-center space-y-5 shadow-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to launch your studio?</h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Claim your custom link (`yourname.zivanahub.com`) and start selling in less than 5
            minutes.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/signup"
              className="px-7 py-3 rounded-full bg-[#D97736] hover:bg-[#B85F24] text-white text-xs font-extrabold inline-flex items-center gap-2 transition"
            >
              Start Selling Free <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/pricing"
              className="px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold transition"
            >
              View Pricing
            </Link>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
