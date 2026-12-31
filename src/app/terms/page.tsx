import React from 'react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-8 py-14 space-y-8">
        <div className="space-y-2 border-b border-[#E5E2D9] pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97736]">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#001F3F]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-[#64686F]">Last updated: December 31, 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4B4F56] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">1. Creator Accounts &amp; KYC</h2>
            <p>
              Creators are responsible for accurate account details, bank settlement information,
              and identity verification (KYC) required by payment partners before live bank payouts
              are released.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">2. Fees, Payouts &amp; Fan Support</h2>
            <p>
              ZivanaHub charges a transparent per-sale transaction fee according to your active
              plan (Starter, Pro, or Turbo), visible on our Pricing page. Creators may optionally
              pass transaction fees to buyers at checkout. Payouts settle automatically on T+1 or
              per country schedule.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">3. Prohibited Content</h2>
            <p>
              You may not sell pirated materials, malware, illegal goods, fraudulent financial
              schemes, or content that infringes third-party copyrights. ZivanaHub reserves the
              right to suspend violating storefronts and hold disputed funds during chargeback
              investigations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">4. Digital Delivery &amp; Disputes</h2>
            <p>
              Because digital products, courses, and passes are delivered immediately upon verified
              payment, refunds are handled according to each creator&apos;s stated policy unless a
              product is undelivered or materially misrepresented. Contact{' '}
              <a href="mailto:support@zivanahub.com" className="font-bold text-[#001F3F] underline">
                support@zivanahub.com
              </a>{' '}
              for assistance.
            </p>
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
