import React from 'react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16191D] flex flex-col">
      <MarketingNavbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-8 py-14 space-y-8">
        <div className="space-y-2 border-b border-[#E5E2D9] pb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97736]">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#001F3F]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#64686F]">Last updated: December 31, 2026</p>
        </div>

        <div className="space-y-6 text-sm text-[#4B4F56] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">1. Information We Collect</h2>
            <p>
              When you sign up as a creator or purchase a digital product on ZivanaHub, we collect
              information needed to deliver products and process payouts safely: your name, email
              address, storefront details, bank account verification data (NUBAN &amp; KYC documents
              for creators), and purchase references.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">2. Payment &amp; Infrastructure Partners</h2>
            <p>
              ZivanaHub does not store raw card numbers on our servers. All card, bank transfer,
              USSD, and mobile money payments are processed securely by PCI-DSS compliant partners
              including Paystack, Stripe, and Flutterwave. Uploaded product files are hosted via
              Bunny CDN, and transactional receipts are delivered via Resend.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">3. Cookies &amp; Analytics</h2>
            <p>
              We use essential cookies and local storage to keep you signed in, preserve your
              shopping cart, and remember your preferred display currency. Creators may optionally
              enable Meta Pixel or Google Analytics 4 on their storefronts. You can manage your
              cookie preferences at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-extrabold text-[#001F3F]">4. Your Rights (NDPR &amp; GDPR)</h2>
            <p>
              You have the right to access, correct, export, or request deletion of your personal
              data. To make a privacy request, email{' '}
              <a href="mailto:support@zivanahub.com" className="font-bold text-[#001F3F] underline">
                support@zivanahub.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
