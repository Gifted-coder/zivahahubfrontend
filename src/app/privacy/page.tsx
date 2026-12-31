import React from 'react';
import Link from 'next/link';
import { Mail, ShieldCheck } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

const SECTIONS = [
  {
    id: 'collection',
    num: '01',
    title: 'Information We Collect',
    body: 'When you sign up as a creator or purchase a digital product on ZivanaHub, we collect only the information needed to deliver products and process payouts safely: your name, email address, storefront details, bank account verification data (NUBAN and KYC documents for creators), and order references.',
  },
  {
    id: 'partners',
    num: '02',
    title: 'Payment & Infrastructure Partners',
    body: 'ZivanaHub does not store raw card numbers on our servers. All card, bank transfer, USSD, and mobile money payments are processed securely by PCI-DSS compliant partners including Paystack (and optional Stripe or Flutterwave routing). Uploaded product files are hosted via Bunny CDN, and transactional receipts are delivered via Resend.',
  },
  {
    id: 'cookies',
    num: '03',
    title: 'Cookies & Analytics',
    body: 'We use essential cookies and local storage to keep you signed in, preserve your shopping cart, and remember your preferred display currency. Creators may optionally enable Meta Pixel or Google Analytics 4 on their storefronts to measure campaign conversions. You can manage or clear cookies in your browser at any time.',
  },
  {
    id: 'security',
    num: '04',
    title: 'Data Security & Retention',
    body: 'Passwords are encrypted using industry-standard bcrypt hashing, all traffic is served over HTTPS/TLS, and digital downloads are delivered via time-limited encrypted links. We retain transaction records only as long as required for tax, anti-fraud, chargeback resolution, and Buyer Library access.',
  },
  {
    id: 'rights',
    num: '05',
    title: 'Your Rights (NDPR & GDPR)',
    body: 'Under the Nigeria Data Protection Act (NDPR) and GDPR, you have the right to access, correct, export, or request deletion of your personal data at any time. Verified deletion requests are processed promptly unless retention is legally required for financial compliance.',
  },
  {
    id: 'contact',
    num: '06',
    title: 'Privacy Contact',
    body: 'ZivanaHub is operated by Kingmind Technologies Ltd (Port Harcourt, Nigeria). For any privacy questions, data export requests, or account deletion inquiries, email support@zivanahub.com.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="ed flex flex-col">
      <MarketingNavbar />

      {/* ── Warm Sand Editorial Legal Header ────────────────────────────── */}
      <section className="ed-sec sand" style={{ paddingTop: 52, paddingBottom: 48 }}>
        <div className="ed-wrap flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="ed-badge-pill">
              <span className="ed-badge-tag">Legal &amp; Trust</span>
              <span>Last updated: December 31, 2026</span>
            </div>
            <h1
              className="ed-serif font-extrabold text-[#141D38] tracking-[-0.03em] leading-[1.06]"
              style={{ fontSize: 'clamp(34px, 4.4vw, 52px)' }}
            >
              Privacy <span className="ed-hero-accent">Policy.</span>
            </h1>
            <p className="mt-3 text-[15px] text-[#525D73] leading-relaxed">
              How ZivanaHub collects, protects, and uses creator and buyer information across our
              storefronts, payouts, and Buyer Library.
            </p>
          </div>

          <div className="inline-flex rounded-full bg-white p-1 border border-[#E2D9C6] self-start md:self-auto">
            <Link
              href="/privacy"
              className="px-4 py-1.5 rounded-full bg-[#001F3F] text-white text-xs font-extrabold"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="px-4 py-1.5 rounded-full text-[#525D73] hover:text-[#141D38] text-xs font-bold"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2-Column Editorial Policy Content ───────────────────────────── */}
      <main className="ed-sec flex-1">
        <div className="ed-wrap grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl bg-white border border-[#E6DEC8] p-5 shadow-2xs">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#6E768A] mb-3">
                Contents
              </p>
              <nav className="space-y-1.5">
                {SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#475569] hover:bg-[#FAF8F3] hover:text-[#0D9488] transition"
                  >
                    <span className="font-mono text-[10.5px] text-[#0D9488]">{s.num}</span>
                    <span>{s.title}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="rounded-2xl bg-[#001F3F] text-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#5EEAD4]">
                <ShieldCheck className="h-4 w-4" /> Data Request?
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Need a data export or account deletion? Reach our privacy team directly.
              </p>
              <a
                href="mailto:support@zivanahub.com"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F5B82E] text-[#141D38] text-xs font-extrabold"
              >
                <Mail className="h-3.5 w-3.5" /> support@zivanahub.com
              </a>
            </div>
          </aside>

          {/* Right Numbered Craft Cards */}
          <div className="lg:col-span-8 space-y-4">
            {SECTIONS.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="rounded-2xl bg-white border border-[#E6DEC8] p-6 sm:p-7 shadow-2xs scroll-mt-24"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="h-8 w-8 rounded-lg bg-[#E6F8F5] text-[#0F766E] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                    {s.num}
                  </span>
                  <h2 className="ed-serif text-xl font-extrabold text-[#141D38]">{s.title}</h2>
                </div>
                <p className="text-sm text-[#4B5568] leading-relaxed">{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
