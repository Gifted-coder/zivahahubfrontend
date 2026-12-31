import React from 'react';
import { Compass } from 'lucide-react';

const ITEMS = [
  {
    quarter: 'Q1 2027',
    title: 'ZivanaHub Affiliate Marketplace',
    status: 'In Progress',
    description:
      'Let verified affiliates promote your courses, templates, and e-books with automatic commission splits.',
  },
  {
    quarter: 'Q1 2027',
    title: 'Hosted Course Player & E-Certificates',
    status: 'Planned',
    description:
      'Anti-piracy HLS video streaming, student progress tracking, and branded completion certificates.',
  },
  {
    quarter: 'Q2 2027',
    title: 'Multi-Currency Checkout & Mobile Money',
    status: 'Planned',
    description:
      'Native NGN, GHS, KES, ZAR, USD, and GBP checkout with M-Pesa, MTN MoMo, and Apple Pay.',
  },
  {
    quarter: 'Q2 2027',
    title: 'Custom Storefront Domains & Bundles',
    status: 'Planned',
    description:
      'Map your own domain, offer upsell bumps at checkout, and run flash discount codes.',
  },
];

export default function RoadmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Product Roadmap</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Upcoming creator monetization tools shipping next on ZivanaHub
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ITEMS.map((item) => (
          <div key={item.title} className="zivana-card p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#001F3F]">
                <Compass className="h-4 w-4" />
                {item.quarter}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  item.status === 'In Progress'
                    ? 'bg-[#E8EEF5] text-[#001F3F]'
                    : 'bg-[#FDF1E8] text-[#D97736]'
                }`}
              >
                {item.status}
              </span>
            </div>
            <h2 className="text-[16px] font-semibold text-[#16191D]">{item.title}</h2>
            <p className="text-xs text-[#64686F] leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
