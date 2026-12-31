import React from 'react';
import Link from 'next/link';
import { Mail, ShieldCheck } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '@/components/MarketingChrome';

const SECTIONS = [
  {
    id: 'accounts',
    num: '01',
    title: 'Creator Accounts & KYC',
    body: 'Creators are responsible for maintaining accurate account details, bank settlement information, and identity verification (KYC) required by our payment partners before live bank payouts are released. You must be at least 18 years old or have legal guardian consent to operate a storefront.',
  },
  {
    id: 'fees',
    num: '02',
    title: 'Fees, Payouts & Fan Support',
    body: 'ZivanaHub charges a transparent per-sale transaction fee according to your active plan (Starter, Pro Studio, or Turbo), always visible on our Pricing page. Creators may optionally pass transaction fees to buyers at checkout. Verified sales and Show Love tips settle automatically on T+1 or per country schedule.',
  },
  {
    id: 'prohibited',
    num: '03',
    title: 'Prohibited Content',
    body: 'You may not sell pirated materials, malware, illegal goods, fraudulent financial schemes, hate speech, or content that infringes third-party copyrights or trademarks. ZivanaHub reserves the right to suspend violating storefronts and hold disputed funds during chargeback or compliance investigations.',
  },
  {
    id: 'delivery',
    num: '04',
    title: 'Digital Delivery & Disputes',
    body: 'Because digital products, video courses, QR event passes, and community invites are delivered immediately upon verified payment, refunds are handled according to each creator’s stated policy unless a product is undelivered or materially misrepresented. ZivanaHub logs encrypted delivery proof to resolve disputes fairly.',
  },
  {
    id: 'ip',
    num: '05',
    title: 'Intellectual Property',
    body: 'Creators retain 100% ownership of the digital products, courses, trademarks, and customer lists they bring to ZivanaHub. By uploading content, you grant ZivanaHub a limited license solely to host, display, and deliver those products to your paying customers.',
  },
  {
    id: 'support',
    num: '06',
    title: 'Contact & Governing Law',
    body: 'These Terms are governed by the laws of the Federal Republic of Nigeria and operated by Kingmind Technologies Ltd. For billing, dispute assistance, or compliance inquiries, email support@zivanahub.com.',
  },
];

export default function TermsPage() {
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
              Terms &amp; <span className="ed-hero-accent">Conditions.</span>
            </h1>
            <p className="mt-3 text-[15px] text-[#525D73] leading-relaxed">
              Clear rules governing creator storefronts, automated payouts, prohibited content, and
              digital delivery on ZivanaHub.
            </p>
          </div>

          <div className="inline-flex rounded-full bg-white p-1 border border-[#E2D9C6] self-start md:self-auto">
            <Link
              href="/privacy"
              className="px-4 py-1.5 rounded-full text-[#525D73] hover:text-[#141D38] text-xs font-bold"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="px-4 py-1.5 rounded-full bg-[#001F3F] text-white text-xs font-extrabold"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2-Column Editorial Legal Content ────────────────────────────── */}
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
                <ShieldCheck className="h-4 w-4" /> Need Assistance?
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Questions about payouts, disputes, or storefront policies? We reply within 1
                business day.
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
