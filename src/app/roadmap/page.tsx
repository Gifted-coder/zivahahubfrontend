import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock } from 'lucide-react';

const AVAILABLE_NOW = [
  'Branded storefront with vanity URLs (zivanahub.com/you & you.zivanahub.com)',
  'Ebooks, PDFs, UI kits, templates, audio packs & protected Bunny CDN downloads',
  'Hosted video courses with drip schedules & student learning portal',
  '1:1 paid bookings, calendar slots & QR event check-in passes',
  'Automated Telegram & WhatsApp paid communities with expiry enforcement',
  'Bundles, 1-click checkout order bumps, discount codes & affiliate commissions',
  'Fan Support pages, Creator Milestones & Plaques, and Refer & Earn',
  'Paystack, Flutterwave & Stripe multi-currency checkout + automatic bank payouts',
];

const COMING_NEXT = [
  'Creator team seats & granular collaborator permissions (Admin, Support, Viewer)',
  'Native mobile apps for iOS & Android with instant sale push notifications',
  'Physical product fulfillment with Waybill & logistics partner tracking',
  'Interactive course quizzes, assignments & automated PDF completion certificates',
  'Zapier & Make webhook automation templates for 5,000+ apps',
];

const FUTURE_RELEASES = [
  'Built-in email broadcast studio & visual drip newsletter builder',
  'Multi-currency creator wallets with instant FX conversion & USD payouts',
  'AI storefront copywriter & conversion-rate A/B testing for sales pages',
  'White-label mobile learning app for top-tier academies & cohorts',
];

export default function RoadmapPage() {
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Product <span className="ed-dash-accent">Roadmap.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            What is live today on ZivanaHub and what we are building next for African &amp; global creators.
          </p>
        </div>

        <Link
          href="/products/new"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition self-start sm:self-auto"
        >
          Add Digital Product
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Column 1: Available Now */}
        <div className="zivana-card p-6 space-y-5">
          <div className="space-y-2 pb-4 border-b border-[#F0EDE5]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#16191D]">Available Now</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7F5EE] border border-[#CBEAD9] text-[11px] font-semibold text-[#147A52]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#147A52]" />
                Live
              </span>
            </div>
            <p className="text-xs text-[#64686F] leading-relaxed">
              Everything live today on ZivanaHub to sell, deliver, and collect payouts automatically.
            </p>
          </div>

          <ul className="space-y-3">
            {AVAILABLE_NOW.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-[#4B4F56] leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-[#147A52] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Coming Next */}
        <div className="zivana-card p-6 space-y-5">
          <div className="space-y-2 pb-4 border-b border-[#F0EDE5]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#16191D]">Coming Next</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#4B4F56]">
                In Progress
              </span>
            </div>
            <p className="text-xs text-[#64686F] leading-relaxed">
              Tools currently in active development to help you scale your team and student experience.
            </p>
          </div>

          <ul className="space-y-3">
            {COMING_NEXT.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-[#4B4F56] leading-relaxed">
                <Clock className="h-4 w-4 text-[#8C9098] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Future Releases */}
        <div className="zivana-card p-6 space-y-5">
          <div className="space-y-2 pb-4 border-b border-[#F0EDE5]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#16191D]">Future Releases</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F2F0EA] border border-[#E5E2D9] text-[11px] font-semibold text-[#64686F]">
                Planned
              </span>
            </div>
            <p className="text-xs text-[#64686F] leading-relaxed">
              Next-generation commerce and creator growth tools on our longer-term horizon.
            </p>
          </div>

          <ul className="space-y-3">
            {FUTURE_RELEASES.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-[#4B4F56] leading-relaxed">
                <Clock className="h-4 w-4 text-[#8C9098] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
