'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Mail,
  MessageCircle,
  Search,
  Send,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/AppContext';

const FAQS: Array<{ category: string; q: string; a: string }> = [
  {
    category: 'Payouts & KYC',
    q: 'How long does it take for my sales to clear for payout?',
    a: 'All verified Paystack sales clear after 24 hours (T+1 business day settlement). Once cleared, you can request a withdrawal anytime from Payments & Payouts or turn on Automatic Withdrawals in Settings → Bank & Payouts.',
  },
  {
    category: 'Payouts & KYC',
    q: 'Why do I need KYC verification before withdrawing?',
    a: 'KYC protects your earnings and complies with Nigerian & international payment regulations. Submit your ID once in Settings → KYC Verification; once approved by Admin, payouts unlock permanently.',
  },
  {
    category: 'Products & Courses',
    q: 'How do buyers receive my digital product or course after paying?',
    a: 'Immediately after payment, buyers see their download/access link on screen, receive an automated receipt email, and can re-download anytime from zivanahub.com/library.',
  },
  {
    category: 'Products & Courses',
    q: 'Can buyers pay in instalments (Split Payments)?',
    a: 'Yes! Enable Split Payments (2–10 weekly or monthly instalments) when creating a paid product. ZivanaHub automatically sends instalment payment reminders and tracks each payment.',
  },
  {
    category: 'Community & Telegram',
    q: 'How does the Telegram Paid Community bot work?',
    a: 'Add @zivanahub_bot as an Admin in your private Telegram channel or group, paste the Chat ID into your Community product, and ZivanaHub will mint single-use invite links on payment and remove expired members automatically.',
  },
  {
    category: 'Storefront & Domains',
    q: 'How do I connect my custom domain (e.g. store.mybrand.com)?',
    a: 'Go to Connected Tools → Domains, enter your domain, and add a CNAME record pointing to cname.vercel-dns.com in your domain registrar.',
  },
];

export default function HelpCentrePage() {
  const { notify } = useApp();
  const [searchQ, setSearchQ] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Payouts & KYC');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.q.toLowerCase().includes(q) ||
        f.a.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q),
    );
  }, [searchQ]);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      const res = await apiFetch<{ ticket: { reference: string } }>('/workspace/support-tickets', {
        method: 'POST',
        body: JSON.stringify({
          subject: subject.trim() || `${category} Support Request`,
          category,
          message: message.trim(),
        }),
      });
      notify(`Support ticket ${res.ticket.reference} created! Admin will reply soon.`);
      setSubject('');
      setMessage('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not submit ticket.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8 w-full max-w-5xl">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
          Help <span className="ed-dash-accent">Centre.</span>
        </h1>
        <p className="text-[13.5px] text-[#475569]">
          Find quick answers or open a support ticket directly with the ZivanaHub admin team.
        </p>
        <div className="relative max-w-md pt-1">
          <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search payouts, courses, Telegram, domains..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: FAQ Accordions */}
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold text-[#16191D]">Frequently Asked Questions</h2>
          <div className="rounded-2xl bg-white border border-[#E7E4DA] divide-y divide-[#F0EDE5]">
            {filtered.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D9488]">
                        {item.category}
                      </span>
                      <p className="text-sm font-bold text-[#16191D] mt-0.5">{item.q}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[#64686F] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#64686F] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-xs text-[#475569] leading-relaxed mt-3 pt-3 border-t border-[#F0EDE5]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#FAF9F6] border border-[#E7E4DA] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-2 text-[#475569]">
              <HelpCircle className="h-4 w-4 text-[#001F3F]" />
              Looking for step-by-step creator playbooks?
            </span>
            <Link href="/learning" className="font-bold text-[#001F3F] hover:underline">
              Open Learn Hub →
            </Link>
          </div>
        </div>

        {/* Right: Open a Support Ticket Form */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E4DA] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#EDF2F8] text-[#001F3F] flex items-center justify-center shrink-0">
              <MessageCircle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#16191D]">Open a Support Ticket</h2>
              <p className="text-[11px] text-[#64686F]">
                Sent straight to ZivanaHub Admin Control Center
              </p>
            </div>
          </div>

          <form onSubmit={submitTicket} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
              >
                <option value="Payouts & KYC">Payouts &amp; KYC</option>
                <option value="Products & Courses">Products &amp; Courses</option>
                <option value="Storefront & Domain">Storefront &amp; Custom Domain</option>
                <option value="Billing & Plan">Billing &amp; Plan</option>
                <option value="Technical Issue">Technical Issue / Bug</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Question about my payout"
                required
                className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16191D] mb-1">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue..."
                required
                className="w-full p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-xs resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full h-10 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? 'Submitting...' : 'Send to Support'}
            </button>
          </form>

          <div className="pt-3 border-t border-[#F0EDE5] flex items-center justify-between text-xs text-[#64686F]">
            <span>Prefer email?</span>
            <a
              href="mailto:support@zivanahub.com"
              className="inline-flex items-center gap-1.5 font-semibold text-[#001F3F] hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              support@zivanahub.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
