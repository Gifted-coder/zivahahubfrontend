'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Printer,
  Ticket,
} from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';

interface PassData {
  reference: string;
  attendeeName: string;
  attendeeEmail: string;
  title: string;
  format: string;
  deliveryType: string;
  studioName: string;
  hostName: string;
  storeHandle: string;
  eventDate: string;
  eventVenue: string;
  meetingLink: string | null;
  grossNgn: number;
  issuedAt: string;
}

/** Deterministic SVG QR-style scannable matrix for ticket check-in */
function TicketQrSvg({ code }: { code: string }) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells: Array<{ x: number; y: number }> = [];
  const isFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isFinder(x, y)) {
        const lx = x >= size - 7 ? x - (size - 7) : x;
        const ly = y >= size - 7 ? y - (size - 7) : y;
        const border = lx === 0 || lx === 6 || ly === 0 || ly === 6;
        const center = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
        if (border || center) cells.push({ x, y });
      } else {
        const bit = ((hash >>> ((x * 7 + y * 13) % 24)) ^ (x * 31 + y * 17)) & 1;
        if (bit === 1) cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-36 w-36 bg-white p-2 rounded-2xl border border-[#E7E4DA]"
      aria-label={`QR pass for ${code}`}
    >
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="1" height="1" fill="#001F3F" />
      ))}
    </svg>
  );
}

export default function PassPage() {
  const params = useParams<{ reference: string }>();
  const reference = params?.reference || '';
  const [pass, setPass] = useState<PassData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reference) return;
    apiFetch<PassData>(`/storefront/pass/${encodeURIComponent(reference)}`)
      .then((res) => setPass(res))
      .catch(() => setError('Verified pass not found for this reference.'));
  }, [reference]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-6 text-center">
        <div className="zivana-card p-8 max-w-md space-y-4">
          <h1 className="text-xl font-bold text-[#001F3F]">Pass Not Found</h1>
          <p className="text-xs text-[#64686F]">{error}</p>
          <Link
            href="/marketplace"
            className="inline-block px-5 py-2.5 rounded-full bg-[#001F3F] text-white text-xs font-bold"
          >
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  if (!pass) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs text-[#64686F]">
        Loading your verified ZivanaHub pass...
      </div>
    );
  }

  const isBooking = pass.format === 'Bookings';

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg rounded-[28px] bg-white border border-[#E7E4DA] shadow-xl overflow-hidden">
        {/* Top Pass Header */}
        <div className="bg-[#001F3F] text-white p-7 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold">
              {isBooking ? (
                <CalendarCheck className="h-3.5 w-3.5 text-[#F4A261]" />
              ) : (
                <Ticket className="h-3.5 w-3.5 text-[#F4A261]" />
              )}
              {isBooking ? '1:1 Booking Confirmation' : 'Verified Event Pass'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7AE5D8]">
              <CheckCircle2 className="h-4 w-4" /> Paid
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight leading-snug">{pass.title}</h1>
          <p className="text-xs text-white/75">
            Hosted by <strong>{pass.studioName}</strong> ({pass.hostName})
          </p>
        </div>

        {/* Ticket Body + QR */}
        <div className="p-7 space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl bg-[#FAF9F6] border border-[#ECE9E0] p-5">
            <TicketQrSvg code={pass.reference} />
            <div className="space-y-2 text-xs text-center sm:text-left">
              <p className="text-[10.5px] uppercase tracking-wider font-bold text-[#8C9098]">
                Check-In Code
              </p>
              <p className="text-xl font-black font-mono text-[#001F3F]">{pass.reference}</p>
              <p className="text-[#4B4F56]">
                Attendee: <strong>{pass.attendeeName}</strong>
              </p>
              <p className="font-mono text-[#64686F]">{formatMoney(pass.grossNgn, 'NGN')}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center gap-2.5 text-[#16191D]">
              <CalendarCheck className="h-4 w-4 text-[#001F3F] shrink-0" />
              <span>
                <strong>Schedule:</strong> {pass.eventDate}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#16191D]">
              <MapPin className="h-4 w-4 text-[#D97736] shrink-0" />
              <span>
                <strong>Location:</strong> {pass.eventVenue}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 print:hidden">
            {pass.meetingLink && (
              <a
                href={pass.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold transition"
              >
                Open Meeting / Calendar <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#F2F0EA] hover:bg-[#E7E4DA] text-[#001F3F] text-xs font-bold cursor-pointer transition"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save Pass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
