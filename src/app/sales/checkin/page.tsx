'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, QrCode, Search, Ticket, UserCheck } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { useApp } from '@/components/AppContext';

interface PassItem {
  id: string;
  reference: string;
  attendeeName: string;
  attendeeEmail: string;
  productTitle: string;
  format: string;
  grossNgn: number;
  bookingSlot: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

export default function EventCheckInPage() {
  const { notify } = useApp();
  const [passes, setPasses] = useState<PassItem[]>([]);
  const [scanCode, setScanCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [lastResult, setLastResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const loadPasses = useCallback(async () => {
    try {
      const res = await apiFetch<{ items: PassItem[] }>('/sales/passes');
      setPasses(res.items || []);
    } catch {
      setPasses([]);
    }
  }, []);

  useEffect(() => {
    loadPasses();
  }, [loadPasses]);

  const handleCheckIn = async (reference: string) => {
    const clean = reference.trim().toUpperCase();
    if (!clean) return;
    setChecking(true);
    setLastResult(null);
    try {
      const res = await apiFetch<{
        ok: boolean;
        reference: string;
        attendeeName: string;
        productTitle: string;
      }>(`/sales/passes/${encodeURIComponent(clean)}/checkin`, {
        method: 'POST',
      });
      setLastResult({
        ok: true,
        message: `Checked in ${res.attendeeName} (${res.reference}) for "${res.productTitle}"`,
      });
      notify(`Checked in ${res.attendeeName}`);
      setScanCode('');
      loadPasses();
    } catch (err: any) {
      setLastResult({
        ok: false,
        message: err?.message || `Could not check in ${clean}`,
      });
    } finally {
      setChecking(false);
    }
  };

  const checkedCount = passes.filter((p) => p.checkedIn).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
            Event &amp; Booking <span className="ed-dash-accent">Check-In.</span>
          </h1>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">
            Verify QR ticket passes and 1:1 coaching bookings at the door or before your call
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-[#E8EEF5] text-[#001F3F] text-xs font-bold">
            {checkedCount} / {passes.length} Checked In
          </span>
        </div>
      </div>

      {/* Scanner / Reference Entry Card */}
      <div className="zivana-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <QrCode className="h-4 w-4 text-[#001F3F]" />
          <h2 className="text-[15px] font-semibold text-[#16191D]">
            Scan or Enter Pass Reference
          </h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCheckIn(scanCode);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#8C9098] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={scanCode}
              onChange={(e) => setScanCode(e.target.value.toUpperCase())}
              placeholder="Paste QR code value or reference e.g. ZVH-90482"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F7F6F2] border border-[#E5E2D9] font-mono text-sm uppercase focus:outline-none focus:border-[#001F3F]"
            />
          </div>
          <button
            type="submit"
            disabled={checking || !scanCode.trim()}
            className="h-11 px-6 rounded-xl bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" />
            {checking ? 'Verifying...' : 'Verify & Check In'}
          </button>
        </form>

        {lastResult && (
          <div
            className={`mt-4 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              lastResult.ok
                ? 'bg-[#E6F8F5] text-[#0F766E] border border-[#B5E8DF]'
                : 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {lastResult.message}
          </div>
        )}
      </div>

      {/* Attendee / Booking Roster */}
      <div className="zivana-card p-6 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[15px] font-semibold text-[#16191D]">
            Active Passes &amp; Booked Sessions
          </h2>
          <span className="text-xs text-[#64686F]">{passes.length} total</span>
        </div>

        {passes.length === 0 ? (
          <div className="text-center py-12">
            <Ticket className="h-8 w-8 text-[#94A3B8] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#16191D]">No event tickets or bookings yet</p>
            <p className="text-xs text-[#64686F] mt-1">
              Create an Event Ticket or 1:1 Booking product to start issuing QR passes.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECE9E0] text-[#8C9098] uppercase tracking-wider text-[10.5px]">
                <th className="pb-3 font-semibold">Reference</th>
                <th className="pb-3 font-semibold">Attendee</th>
                <th className="pb-3 font-semibold">Event / Session</th>
                <th className="pb-3 font-semibold">Slot / Date</th>
                <th className="pb-3 font-semibold">Paid</th>
                <th className="pb-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFE8]">
              {passes.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3.5 font-mono font-bold text-[#001F3F]">{p.reference}</td>
                  <td className="py-3.5">
                    <p className="font-semibold text-[#16191D]">{p.attendeeName}</p>
                    <p className="text-[11px] text-[#8C9098]">{p.attendeeEmail}</p>
                  </td>
                  <td className="py-3.5">
                    <p className="font-medium text-[#16191D]">{p.productTitle}</p>
                    <span className="text-[10.5px] text-[#64686F]">{p.format}</span>
                  </td>
                  <td className="py-3.5 text-[#4B4F56]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#8C9098]" />
                      {p.bookingSlot}
                    </span>
                  </td>
                  <td className="py-3.5 font-mono font-semibold text-[#16191D]">
                    {formatMoney(p.grossNgn, 'NGN')}
                  </td>
                  <td className="py-3.5 text-right">
                    {p.checkedIn ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[11px] font-bold">
                        <CheckCircle2 className="h-3 w-3" /> Checked In
                      </span>
                    ) : (
                      <button
                        onClick={() => handleCheckIn(p.reference)}
                        disabled={checking}
                        className="px-3 py-1.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Check In
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
