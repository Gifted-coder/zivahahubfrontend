'use client';

import React, { useEffect, useState } from 'react';
import { Copy, CreditCard, Download, FileText, Mail, PackageCheck, Receipt, Search, Truck, X } from 'lucide-react';
import { apiFetch, formatMoney } from '@/lib/api';
import { downloadCsv } from '@/lib/csv';
import { useApp } from '@/components/AppContext';

interface SaleItem {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  format: string;
  grossNgn: number;
  feeNgn: number;
  netNgn: number;
  status: string;
  paymentMethod: string;
  fulfillmentStatus?: string | null;
  courierName?: string | null;
  trackingNumber?: string | null;
  shippingAddress?: string | null;
  createdAt: string;
}

export function SalesLedgerView({
  title,
  subtitle,
  variant = 'sales',
}: {
  title: string;
  subtitle: string;
  variant?: 'sales' | 'orders';
}) {
  const { notify } = useApp();
  const [items, setItems] = useState<SaleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'clearing' | 'refunded'>('all');
  const [query, setQuery] = useState('');
  const [trackingOrder, setTrackingOrder] = useState<SaleItem | null>(null);
  const [fulfillmentStatus, setFulfillmentStatus] = useState<'pending' | 'packed' | 'shipped' | 'delivered'>('shipped');
  const [courierName, setCourierName] = useState('GIG Logistics');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [savingTracking, setSavingTracking] = useState(false);
  const [installmentPlans, setInstallmentPlans] = useState<
    Array<{
      id: string;
      productTitle: string;
      customerName: string;
      customerEmail: string;
      totalInstallments: number;
      paidInstallments: number;
      amountPerInstallmentNgn: number;
      status: string;
      payUrl: string;
    }>
  >([]);
  const [remindingPlanId, setRemindingPlanId] = useState<string | null>(null);

  const openTrackingModal = (order: SaleItem) => {
    setTrackingOrder(order);
    setFulfillmentStatus(
      (['pending', 'packed', 'shipped', 'delivered'].includes(order.fulfillmentStatus || '')
        ? order.fulfillmentStatus
        : 'shipped') as 'pending' | 'packed' | 'shipped' | 'delivered',
    );
    setCourierName(order.courierName || 'GIG Logistics');
    setTrackingNumber(order.trackingNumber || '');
    setShippingAddress(order.shippingAddress || '');
  };

  const saveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingOrder) return;
    setSavingTracking(true);
    try {
      const res = await apiFetch<{
        fulfillmentStatus: string;
        courierName: string | null;
        trackingNumber: string | null;
        shippingAddress: string | null;
      }>(`/sales/${trackingOrder.id}/fulfillment`, {
        method: 'PATCH',
        body: JSON.stringify({
          fulfillmentStatus,
          courierName,
          trackingNumber,
          shippingAddress,
        }),
      });
      setItems((prev) =>
        prev.map((item) =>
          item.id === trackingOrder.id
            ? {
                ...item,
                fulfillmentStatus: res.fulfillmentStatus,
                courierName: res.courierName,
                trackingNumber: res.trackingNumber,
                shippingAddress: res.shippingAddress,
              }
            : item,
        ),
      );
      setTrackingOrder(null);
      notify(`Order updated to ${res.fulfillmentStatus} & buyer notified!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update fulfillment.');
    } finally {
      setSavingTracking(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: SaleItem[] }>('/sales')
      .then((res) => {
        const all = res.items || [];
        if (variant === 'orders') {
          // Fan Support tips belong on the dedicated Fan Support page & All Sales ledger, not Product Orders
          setItems(
            all.filter(
              (s) =>
                !s.reference?.toUpperCase().startsWith('TIP-') &&
                s.format?.toLowerCase() !== 'fan support' &&
                s.productTitle?.toLowerCase() !== 'fan support',
            ),
          );
        } else {
          setItems(all);
        }
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
    if (variant === 'orders') {
      apiFetch<{ items?: typeof installmentPlans }>('/workspace/installments')
        .then((res) => setInstallmentPlans(res.items || []))
        .catch(() => setInstallmentPlans([]));
    }
  }, [variant]);

  const sendInstallmentReminder = async (planId: string) => {
    setRemindingPlanId(planId);
    try {
      const res = await apiFetch<{ message?: string }>(`/workspace/installments/${planId}/remind`, {
        method: 'POST',
      });
      notify(res.message || 'Payment link reminder emailed to buyer!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send reminder email.');
    } finally {
      setRemindingPlanId(null);
    }
  };

  const visible = items.filter((s) => {
    const matchesStatus = statusFilter === 'all' ? true : s.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.reference.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.customerEmail.toLowerCase().includes(q) ||
      s.productTitle.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const paidCount = items.filter((s) => s.status === 'paid').length;
  const pendingCount = items.filter((s) => s.status === 'clearing' || s.status === 'pending').length;
  const refundedCount = items.filter((s) => s.status === 'refunded').length;

  const handleExportCsv = () => {
    if (visible.length === 0) {
      notify('No records to export');
      return;
    }
    downloadCsv(
      variant === 'orders' ? 'zivanahub-orders.csv' : 'zivanahub-sales.csv',
      ['Reference', 'Buyer Name', 'Buyer Email', 'Product', 'Channel', 'Gross (NGN)', 'Fee (NGN)', 'Net (NGN)', 'Status', 'Date'],
      visible.map((s) => [
        s.reference,
        s.customerName,
        s.customerEmail,
        s.productTitle,
        s.paymentMethod,
        s.grossNgn,
        s.feeNgn,
        s.netNgn,
        s.status,
        s.createdAt,
      ]),
    );
    notify(`Exported ${visible.length} record(s) to CSV`);
  };

  const handlePrintStatement = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="ed-serif text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#0B1628] leading-[1.12]">
              {title.includes(' ') ? (
                <>
                  {title.split(' ').slice(0, -1).join(' ')}{' '}
                  <span className="ed-dash-accent">{title.split(' ').slice(-1)[0]}.</span>
                </>
              ) : (
                <span className="ed-dash-accent">{title}.</span>
              )}
            </h1>
            <span className="text-lg font-semibold text-[#8C9098] font-mono">{items.length}</span>
          </div>
          <p className="text-[13.5px] text-[#64686F] mt-0.5">{subtitle}</p>
        </div>

        <div className="inline-flex rounded-full bg-[#F2F0EA] p-1 border border-[#E7E4DA] self-start">
          {(['all', 'paid', 'clearing'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#001F3F] text-white'
                  : 'text-[#64686F] hover:text-[#16191D]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Orders 4-Card KPI Summary Strip */}
      {variant === 'orders' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'All Orders', value: items.length, filter: 'all' as const },
            { label: 'Pending Payment', value: pendingCount, filter: 'clearing' as const },
            { label: 'Paid & Fulfilled', value: paidCount, filter: 'paid' as const },
            { label: 'Refunded', value: refundedCount, filter: 'refunded' as const },
          ].map((card) => {
            const active = statusFilter === card.filter;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => setStatusFilter(card.filter)}
                className={`zivana-card p-4 text-left transition cursor-pointer border-b-2 ${
                  active ? 'border-b-[#001F3F]' : 'border-b-transparent hover:border-b-[#D5D2C8]'
                }`}
              >
                <p className="text-xs font-medium text-[#64686F]">{card.label}</p>
                <p className="text-2xl font-extrabold font-mono text-[#16191D] mt-1.5">
                  {card.value}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Split Payment / Instalment Plans (Orders view) */}
      {variant === 'orders' && installmentPlans.length > 0 && (
        <div className="rounded-2xl bg-white border border-[#E7E4DA] p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#0D9488]" />
              <h2 className="text-sm font-extrabold text-[#0B1628]">
                Active Split Payment Plans ({installmentPlans.length})
              </h2>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Copy a buyer&apos;s link for WhatsApp or email them a reminder in 1 click
            </span>
          </div>
          <div className="space-y-2.5">
            {installmentPlans.map((plan) => {
              const done =
                plan.status === 'completed' || plan.paidInstallments >= plan.totalInstallments;
              return (
                <div
                  key={plan.id}
                  className="rounded-xl border border-[#ECE9E0] bg-[#FAF9F6] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-extrabold text-[#0B1628]">{plan.productTitle}</p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          done ? 'bg-[#E6F8F5] text-[#0F766E]' : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {plan.paidInstallments}/{plan.totalInstallments} Paid
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      {plan.customerName} ({plan.customerEmail}) ·{' '}
                      <span className="font-mono font-bold text-[#0B1628]">
                        {formatMoney(plan.amountPerInstallmentNgn, 'NGN')}/instalment
                      </span>
                    </p>
                  </div>
                  {!done && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(plan.payUrl);
                          notify('Buyer instalment link copied — ready to paste on WhatsApp!');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2D9C6] hover:border-[#001F3F] text-[11px] font-semibold text-[#0B1628] cursor-pointer"
                      >
                        <Copy className="h-3 w-3" /> Copy Pay Link
                      </button>
                      <button
                        type="button"
                        disabled={remindingPlanId === plan.id}
                        onClick={() => sendInstallmentReminder(plan.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#001F3F] hover:bg-[#0B335C] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Mail className="h-3 w-3" />
                        {remindingPlanId === plan.id ? 'Sending...' : 'Email Reminder'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Export Toolbar + High-Contrast Table */}
      <div className="rounded-2xl bg-white border border-[#E7E4DA] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                variant === 'orders'
                  ? 'Search by reference, customer, email, or product...'
                  : 'Search by product, customer, or reference...'
              }
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#FAF9F6] border border-[#DFDCD1] text-[13px] text-[#0B1628] placeholder:text-[#64748B] focus:outline-none focus:border-[#0B1628] focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            {variant === 'sales' && (
              <button
                type="button"
                onClick={handlePrintStatement}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#D8D4C8] hover:bg-[#FAF9F6] text-[#0B1628] text-xs font-semibold transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" />
                Sales Statement
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#475569]">Loading records...</div>
        ) : visible.length === 0 ? (
          <div className="p-6">
            <div className="rounded-xl border border-dashed border-[#DFDCD2] bg-[#FAF9F6] py-12 px-6 text-center space-y-2.5">
              <span className="h-11 w-11 rounded-xl bg-[#F2F0EA] text-[#0B1628] inline-flex items-center justify-center mx-auto">
                <Receipt className="h-5 w-5" />
              </span>
              <p className="text-sm font-bold text-[#0B1628]">
                {variant === 'orders' ? 'No orders match these filters' : 'No sales match these filters'}
              </p>
              <p className="text-xs text-[#475569] max-w-sm mx-auto">
                {items.length === 0
                  ? 'Share your storefront checkout link to start receiving verified sales and instant receipts.'
                  : 'Try clearing your search filter or switching the status tab above.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#ECE9E0] bg-[#FAF9F6] text-[#475569] uppercase tracking-wider text-[11px] font-bold">
                  <th className="py-3.5 pl-6 pr-3">Reference</th>
                  <th className="py-3.5 px-3">Buyer</th>
                  <th className="py-3.5 px-3">Product</th>
                  <th className="py-3.5 px-3">Channel</th>
                  <th className="py-3.5 px-3">Gross</th>
                  <th className="py-3.5 px-3">Net Proceeds</th>
                  <th className="py-3.5 px-3">Status</th>
                  {variant === 'orders' && <th className="py-3.5 px-3">Fulfillment / Waybill</th>}
                  <th className="py-3.5 pl-3 pr-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE5]">
                {visible.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAF9F6] transition">
                    <td className="py-4 pl-6 pr-3 font-mono text-[13px] font-bold text-[#0B1628] whitespace-nowrap">
                      {s.reference}
                    </td>
                    <td className="py-4 px-3">
                      <p className="text-[13.5px] font-bold text-[#0B1628] leading-snug">
                        {s.customerName}
                      </p>
                      <p className="text-xs text-[#475569] mt-0.5">{s.customerEmail}</p>
                    </td>
                    <td className="py-4 px-3 text-[13px] font-medium text-[#1E293B]">
                      {s.productTitle}
                    </td>
                    <td className="py-4 px-3 text-[13px] font-medium text-[#334155] whitespace-nowrap">
                      {s.paymentMethod}
                    </td>
                    <td className="py-4 px-3 font-mono text-[13px] font-medium text-[#334155] whitespace-nowrap">
                      {formatMoney(s.grossNgn, 'NGN')}
                    </td>
                    <td className="py-4 px-3 font-mono text-[13.5px] font-bold text-[#0B1628] whitespace-nowrap">
                      {formatMoney(s.netNgn, 'NGN')}
                    </td>
                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                          s.status === 'paid'
                            ? 'bg-[#E6F8F5] text-[#0D9488]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            s.status === 'paid' ? 'bg-[#0D9488]' : 'bg-[#D97706]'
                          }`}
                        />
                        {s.status}
                      </span>
                    </td>
                    {variant === 'orders' && (
                      <td className="py-4 px-3">
                        <button
                          type="button"
                          onClick={() => openTrackingModal(s)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#E2D9C6] hover:border-[#001F3F] text-xs font-semibold text-[#0B1628] cursor-pointer"
                        >
                          {s.trackingNumber ? (
                            <>
                              <Truck className="h-3.5 w-3.5 text-[#0D9488]" />
                              <span className="font-mono">{s.trackingNumber}</span>
                            </>
                          ) : s.format?.toLowerCase().includes('physical') ? (
                            <>
                              <PackageCheck className="h-3.5 w-3.5 text-[#64748B]" />
                              <span className="capitalize">
                                {s.fulfillmentStatus && s.fulfillmentStatus !== 'delivered'
                                  ? s.fulfillmentStatus
                                  : 'Add Waybill'}
                              </span>
                            </>
                          ) : (
                            <>
                              <PackageCheck className="h-3.5 w-3.5 text-[#0D9488]" />
                              <span>Instant Digital</span>
                            </>
                          )}
                        </button>
                      </td>
                    )}
                    <td className="py-4 pl-3 pr-6 text-right font-mono text-[12.5px] font-medium text-[#334155] whitespace-nowrap">
                      {s.createdAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Waybill & Physical Fulfillment Modal */}
      {trackingOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E7E4DA] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1628]">
                  Fulfillment &amp; Waybill Tracking
                </h2>
                <p className="text-xs text-[#64748B]">
                  {trackingOrder.reference} · {trackingOrder.customerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingOrder(null)}
                className="h-8 w-8 rounded-full bg-[#FAF9F6] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveFulfillment} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Fulfillment Status
                </label>
                <select
                  value={fulfillmentStatus}
                  onChange={(e) =>
                    setFulfillmentStatus(
                      e.target.value as 'pending' | 'packed' | 'shipped' | 'delivered',
                    )
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-bold text-[#0B1628]"
                >
                  <option value="pending">Pending</option>
                  <option value="packed">Packed</option>
                  <option value="shipped">Shipped (Emails Buyer)</option>
                  <option value="delivered">Delivered (Emails Buyer)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Logistics Partner / Courier
                </label>
                <select
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-bold text-[#0B1628]"
                >
                  <option value="GIG Logistics">GIG Logistics</option>
                  <option value="DHL Express">DHL Express</option>
                  <option value="FedEx / Red Star">FedEx / Red Star</option>
                  <option value="Sendbox">Sendbox</option>
                  <option value="KWIK / Local Dispatch">KWIK / Local Dispatch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Waybill / Tracking Number
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. GIG-2027-884910"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs font-mono text-[#0B1628]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#475569] mb-1">
                  Delivery Address (Optional)
                </label>
                <textarea
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Recipient street address & city"
                  className="w-full p-3 rounded-xl bg-[#FAF9F6] border border-[#E2D9C6] text-xs text-[#0B1628]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTrackingOrder(null)}
                  className="px-4 py-2 rounded-full border border-[#E2D9C6] text-xs font-semibold text-[#475569] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTracking}
                  className="px-5 py-2 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {savingTracking ? 'Saving...' : 'Save & Notify Buyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
