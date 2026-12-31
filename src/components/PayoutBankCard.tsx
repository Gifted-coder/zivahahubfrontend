'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Landmark,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from './AppContext';

interface BankOption {
  name: string;
  code: string;
}

interface ResolvedAccount {
  resolved: boolean;
  mode: 'paystack_live' | 'test_preview';
  accountName: string;
  accountNumber: string;
  bankCode: string;
  note?: string;
}

export function PayoutBankCard({
  initialBank,
  initialMask,
  initialSubaccount,
  onSaved,
}: {
  initialBank?: string;
  initialMask?: string;
  initialSubaccount?: string;
  onSaved?: (bankName: string, mask: string, subaccountCode?: string) => void;
}) {
  const { notify } = useApp();
  const [banks, setBanks] = useState<BankOption[]>([]);
  const [bankCode, setBankCode] = useState('');
  const [bankOpen, setBankOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [accountNumber, setAccountNumber] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolved, setResolved] = useState<ResolvedAccount | null>(null);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [subaccountVerified, setSubaccountVerified] = useState<boolean | null>(null);

  useEffect(() => {
    if (!initialSubaccount) {
      setSubaccountVerified(null);
      return;
    }
    apiFetch<{ isVerified: boolean }>('/payments/subaccount/status')
      .then((res) => setSubaccountVerified(Boolean(res.isVerified)))
      .catch(() => {});
  }, [initialSubaccount]);

  useEffect(() => {
    apiFetch<{ banks: BankOption[] }>('/payments/banks')
      .then((res) => {
        if (res.banks?.length) {
          setBanks(res.banks);
          if (initialBank) {
            const matched = res.banks.find(
              (b) => b.name.toLowerCase() === initialBank.toLowerCase(),
            );
            if (matched) setBankCode(matched.code);
          }
        }
      })
      .catch(() => {});
  }, [initialBank]);

  // Close searchable dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBankOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Automatically resolve account name via Paystack as soon as 10 digits are entered
  useEffect(() => {
    const clean = accountNumber.replace(/\D/g, '');
    if (clean.length !== 10 || !bankCode) {
      setResolved(null);
      setResolveError(null);
      return;
    }

    let cancelled = false;
    setResolving(true);
    setResolveError(null);

    apiFetch<ResolvedAccount>(
      `/payments/banks/resolve?account_number=${encodeURIComponent(clean)}&bank_code=${encodeURIComponent(bankCode)}`,
    )
      .then((res) => {
        if (!cancelled) setResolved(res);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setResolved(null);
          setResolveError(err?.message || 'Could not verify this bank account');
        }
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, [accountNumber, bankCode]);

  const selectedBank = banks.find((b) => b.code === bankCode);
  const selectedBankName = selectedBank?.name || initialBank || 'Select your bank';

  const filteredBanks = banks.filter((b) => {
    if (!bankSearch.trim()) return true;
    const q = bankSearch.toLowerCase();
    return b.name.toLowerCase().includes(q) || b.code.includes(q);
  });

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolved) {
      notify('Enter a valid 10-digit account number to verify your account name first');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch<{
        payoutBank: string;
        payoutAccountMask: string;
        paystackSubaccountCode?: string;
      }>(
        '/payments/bank-account',
        {
          method: 'POST',
          body: JSON.stringify({
            bankName: selectedBankName,
            bankCode,
            accountNumber: resolved.accountNumber,
            accountName: resolved.accountName,
          }),
        },
      );
      notify(
        res.paystackSubaccountCode
          ? `Saved ${resolved.accountName} & created Paystack Subaccount (${res.paystackSubaccountCode})!`
          : `Saved payout account: ${resolved.accountName} (${res.payoutBank})`,
      );
      onSaved?.(res.payoutBank, res.payoutAccountMask, res.paystackSubaccountCode);
    } catch {
      notify('Could not save payout bank account');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveBank} className="zivana-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold text-[#16191D] flex items-center gap-2">
            <Landmark className="h-4 w-4 text-[#001F3F]" />
            Payout Bank Account (Paystack Auto-Verify)
          </h2>
          <p className="text-xs text-[#64686F] mt-0.5">
            Search from {banks.length || '300+'} Nigerian banks and enter your 10-digit NUBAN —
            Paystack verifies your account name automatically.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {initialBank ? (
            <span className="px-3 py-1 rounded-full bg-[#E8EEF5] text-[#001F3F] text-[11px] font-semibold">
              Active: {initialBank} ({initialMask || 'Verified'})
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#FDF1E8] text-[#D97736] text-[11px] font-semibold">
              No payout bank connected yet
            </span>
          )}
          {initialSubaccount && (
            <span className="px-3 py-1 rounded-full bg-[#E6F8F5] text-[#0F766E] text-[11px] font-mono font-bold">
              Subaccount: {initialSubaccount} · 95/5 Split
            </span>
          )}
          {initialSubaccount && subaccountVerified !== null && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                subaccountVerified
                  ? 'bg-[#E6F8F5] text-[#0F766E]'
                  : 'bg-[#FDF1E8] text-[#D97736]'
              }`}
            >
              {subaccountVerified ? '✓ Paystack Verified' : 'Paystack Unverified (KYC)'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Searchable Bank Dropdown */}
        <div ref={dropdownRef} className="relative">
          <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Bank Name</label>
          <button
            type="button"
            onClick={() => setBankOpen((o) => !o)}
            className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] hover:border-[#001F3F]/40 text-sm text-left flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="truncate text-[#16191D] font-medium">{selectedBankName}</span>
            <ChevronDown
              className={`h-4 w-4 text-[#64686F] shrink-0 transition-transform ${
                bankOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {bankOpen && (
            <div className="absolute left-0 right-0 top-[68px] z-40 rounded-2xl bg-white border border-[#E7E4DA] shadow-xl overflow-hidden">
              <div className="p-2.5 border-b border-[#F0EDE5] bg-[#FAF9F6]">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#8C9098] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoFocus
                    value={bankSearch}
                    onChange={(e) => setBankSearch(e.target.value)}
                    placeholder="Search Moniepoint, OPay, GTBank, Kuda..."
                    className="w-full h-8 pl-8 pr-3 rounded-lg bg-white border border-[#E7E4DA] text-xs focus:outline-none focus:border-[#001F3F]"
                  />
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto py-1">
                {filteredBanks.length === 0 ? (
                  <p className="px-3.5 py-4 text-xs text-center text-[#8C9098]">
                    No bank matched &ldquo;{bankSearch}&rdquo;
                  </p>
                ) : (
                  filteredBanks.map((b) => {
                    const active = b.code === bankCode;
                    return (
                      <button
                        key={`${b.code}-${b.name}`}
                        type="button"
                        onClick={() => {
                          setBankCode(b.code);
                          setBankOpen(false);
                          setBankSearch('');
                        }}
                        className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                          active
                            ? 'bg-[#E8EEF5] text-[#001F3F] font-bold'
                            : 'text-[#16191D] hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <span className="truncate">{b.name}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#001F3F] shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
            10-Digit Account Number (NUBAN)
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="e.g. 0123456789"
              className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm tracking-wider focus:outline-none focus:border-[#001F3F]"
            />
            {resolving && (
              <Loader2 className="h-4 w-4 text-[#001F3F] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>
        </div>
      </div>

      {/* Live Resolved Account Name Banner */}
      {resolved && (
        <div className="rounded-2xl bg-[#E8EEF5] border border-[#D4DFEC] px-4 py-3 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-[#001F3F] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4B4F56]">
              Verified Account Name (
              {resolved.mode === 'paystack_live' ? 'Paystack Live' : 'Test Mode'})
            </p>
            <p className="text-sm font-extrabold text-[#001F3F] tracking-wide mt-0.5">
              {resolved.accountName}
            </p>
            {resolved.note && <p className="text-[11px] text-[#64686F] mt-1">{resolved.note}</p>}
          </div>
        </div>
      )}

      {resolveError && (
        <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-xs font-medium text-[#B91C1C]">
          {resolveError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#64686F]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#2A9D8F]" />
          Transfers settle automatically via Paystack NUBAN
        </span>

        <button
          type="submit"
          disabled={!resolved || saving}
          className="px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] disabled:opacity-45 text-white text-xs font-bold shadow-sm transition cursor-pointer"
        >
          {saving ? 'Saving account...' : 'Save Verified Payout Account'}
        </button>
      </div>
    </form>
  );
}
