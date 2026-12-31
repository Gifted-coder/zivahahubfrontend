'use client';

import React, { useState } from 'react';
import { CheckCircle2, Clock, FileCheck2, ShieldCheck, UploadCloud } from 'lucide-react';
import { API_BASE, apiFetch, getAuthToken } from '@/lib/api';
import { useApp } from './AppContext';

export function KycVerificationCard({
  initialStatus,
  initialIdType,
  initialIdNumber,
  initialPhone,
  initialDocUrl,
  onSubmitted,
}: {
  initialStatus?: string;
  initialIdType?: string;
  initialIdNumber?: string;
  initialPhone?: string;
  initialDocUrl?: string;
  onSubmitted?: (status: string) => void;
}) {
  const { notify } = useApp();
  const [status, setStatus] = useState(initialStatus || 'unsubmitted');
  const [idType, setIdType] = useState(initialIdType || 'NIN');
  const [idNumber, setIdNumber] = useState(initialIdNumber || '');
  const [phone, setPhone] = useState(initialPhone || '');
  const [docUrl, setDocUrl] = useState(initialDocUrl || '');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const effectiveStatus = status !== 'unsubmitted' ? status : initialStatus || 'unsubmitted';

  const handleUploadDoc = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const token = getAuthToken();
      const res = await fetch(`${API_BASE}/products/upload?kind=cover`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      });
      if (!res.ok) throw new Error('Upload failed');
      const data = (await res.json()) as { coverUrl?: string };
      if (data.coverUrl) {
        setDocUrl(data.coverUrl);
        notify('ID document uploaded securely');
      }
    } catch {
      notify('Could not upload ID document');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idNumber.trim() || !phone.trim()) {
      notify('Please enter your ID number and phone number');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/workspace/kyc', {
        method: 'POST',
        body: JSON.stringify({
          kycIdType: idType,
          kycIdNumber: idNumber,
          kycPhone: phone,
          kycDocumentUrl: docUrl || undefined,
        }),
      });
      setStatus('pending');
      onSubmitted?.('pending');
      notify('KYC verification submitted — ready for Paystack subaccount approval!');
    } catch {
      notify('Could not submit KYC verification');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="zivana-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold text-[#16191D] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#001F3F]" />
            Creator Identity Verification (KYC)
          </h2>
          <p className="text-xs text-[#64686F] mt-0.5">
            Required in Live Mode so Paystack approves your subaccount for automatic T+1 bank
            settlements.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
            effectiveStatus === 'verified'
              ? 'bg-[#E6F8F5] text-[#0F766E]'
              : effectiveStatus === 'pending'
              ? 'bg-[#FDF1E8] text-[#D97736]'
              : 'bg-[#F2F0EA] text-[#64686F]'
          }`}
        >
          {effectiveStatus === 'verified' ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> KYC Verified
            </>
          ) : effectiveStatus === 'pending' ? (
            <>
              <Clock className="h-3.5 w-3.5" /> Pending Review
            </>
          ) : (
            'Not Submitted'
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#16191D] mb-1.5">ID Type</label>
          <select
            value={idType}
            onChange={(e) => setIdType(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
          >
            <option value="NIN">National ID (NIN)</option>
            <option value="Passport">International Passport</option>
            <option value="Drivers License">Driver&apos;s License</option>
            <option value="Voters Card">Voter&apos;s Card</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#16191D] mb-1.5">ID Number</label>
          <input
            type="text"
            required
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            placeholder="Enter ID number"
            className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Phone Number</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 801 234 5678"
            className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] hover:border-[#001F3F]/40 text-xs font-semibold text-[#16191D] cursor-pointer">
          {docUrl ? (
            <>
              <FileCheck2 className="h-4 w-4 text-[#0F766E]" /> ID Document Attached (Change)
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4 text-[#001F3F]" />
              {uploading ? 'Uploading ID...' : 'Upload Government ID (PNG / JPG / PDF)'}
            </>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUploadDoc(f);
            }}
          />
        </label>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] disabled:opacity-50 text-white text-xs font-bold shadow-sm transition cursor-pointer"
        >
          {submitting
            ? 'Submitting...'
            : effectiveStatus === 'pending'
            ? 'Update KYC Submission'
            : 'Submit for Verification'}
        </button>
      </div>
    </form>
  );
}
