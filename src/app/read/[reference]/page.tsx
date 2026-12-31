'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Lock, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ReadOnlyBookData {
  reference: string;
  title: string;
  format: string;
  creatorName: string;
  studioName: string;
  storeHandle: string;
  customerName: string;
  customerEmail: string;
  readOnly: boolean;
  fileName: string;
  streamUrl: string;
}

export default function ProtectedEbookReaderPage() {
  const params = useParams<{ reference: string }>();
  const reference = params?.reference || '';
  const [book, setBook] = useState<ReadOnlyBookData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!reference) return;
    setLoading(true);
    apiFetch<ReadOnlyBookData>(`/storefront/read/${encodeURIComponent(reference)}`)
      .then((res) => setBook(res))
      .catch((err: any) => setError(err?.message || 'Could not load this protected e-book.'))
      .finally(() => setLoading(false));
  }, [reference]);

  // Block Ctrl/Cmd+S and Ctrl/Cmd+P while reading
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1628] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <BookOpen className="h-8 w-8 text-[#5EEAD4] mx-auto animate-pulse" />
          <p className="text-sm font-semibold">Unlocking your protected e-book...</p>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full zivana-card p-8 text-center space-y-4">
          <span className="h-12 w-12 rounded-2xl bg-[#FCEBEC] text-[#C23B4B] inline-flex items-center justify-center mx-auto">
            <Lock className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-bold text-[#16191D]">Protected Reader Unavailable</h1>
          <p className="text-xs text-[#64686F]">{error || 'Verified order not found.'}</p>
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Go to My Purchases
          </Link>
        </div>
      </div>
    );
  }

  const watermarkLabel = `${book.customerEmail} · ${book.reference}`;

  return (
    <div
      className="min-h-screen bg-[#0B1628] text-white flex flex-col select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Protected Reader Header */}
      <header className="h-15 px-4 sm:px-6 border-b border-white/10 bg-[#07101E] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/library"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Library
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white truncate">{book.title}</h1>
            <p className="text-[11px] text-white/60 truncate">
              by {book.studioName} · Licensed to {book.customerEmail}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#147A52]/20 border border-[#5EEAD4]/30 text-[11px] font-semibold text-[#5EEAD4]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Read-Only Protected
          </span>
          <Link
            href={`/${book.storeHandle}`}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white/85 transition"
          >
            Visit Store
          </Link>
        </div>
      </header>

      {/* PDF Reader Viewport with Dynamic Buyer Watermark */}
      <main className="relative flex-1 w-full overflow-hidden bg-[#111C30]">
        <iframe
          src={`${book.streamUrl}#toolbar=0&navpanes=0&scrollbar=1`}
          title={book.title}
          className="w-full h-[calc(100vh-3.75rem)] border-0 bg-white"
        />

        {/* Subtle Non-Blocking Dynamic Watermark Overlay */}
        <div className="pointer-events-none fixed inset-0 top-15 overflow-hidden z-20 flex flex-wrap items-center justify-around gap-20 opacity-[0.09] -rotate-24">
          {Array.from({ length: 12 }).map((_, idx) => (
            <span
              key={idx}
              className="font-mono text-xs sm:text-sm font-extrabold tracking-wider text-[#001F3F] whitespace-nowrap"
            >
              {watermarkLabel}
            </span>
          ))}
        </div>
      </main>
    </div>
  );
}
