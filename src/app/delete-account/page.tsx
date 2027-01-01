'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, CheckCircle2, Trash2 } from 'lucide-react';
import { apiFetch, getAuthToken, setAuthToken } from '@/lib/api';

export default function DeleteAccountPage() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    apiFetch<{ email?: string }>('/auth/me')
      .then((res) => {
        if (res?.email) {
          setSignedIn(true);
          setEmail(res.email);
        }
      })
      .catch(() => setSignedIn(false));
  }, []);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== 'DELETE') return;
    setBusy(true);
    setError('');
    try {
      await apiFetch('/auth/account', { method: 'DELETE' });
      setAuthToken(null);
      setDeleted(true);
      setTimeout(() => router.push('/'), 2500);
    } catch (err: any) {
      setError(err?.message || 'Could not delete your account. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#141D38] px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#E6DEC8] shadow-xl p-7 sm:p-9 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#525D73] hover:text-[#141D38]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to ZivanaHub
        </Link>

        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-extrabold uppercase tracking-wider mb-3">
            <AlertTriangle className="h-3.5 w-3.5" /> Account Deletion
          </span>
          <h1 className="ed-serif text-2xl sm:text-3xl font-extrabold text-[#141D38]">
            Delete your ZivanaHub account
          </h1>
          <p className="text-sm text-[#525D73] mt-1.5 leading-relaxed">
            Permanently remove your ZivanaHub Creator Studio account, products, storefront profile,
            and stored personal data.
          </p>
        </div>

        {deleted ? (
          <div className="rounded-2xl bg-[#E6F8F5] border border-[#99F6E4] p-5 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#0D9488] mx-auto" />
            <p className="text-sm font-extrabold text-[#0F766E]">Account permanently deleted</p>
            <p className="text-xs text-[#475569]">
              Your ZivanaHub studio and personal data have been removed. Redirecting you home...
            </p>
          </div>
        ) : signedIn ? (
          <form onSubmit={handleDelete} className="space-y-4">
            <div className="rounded-xl bg-red-50/70 border border-red-200 p-4 text-xs text-red-900 space-y-1">
              <p className="font-bold">Signed in as {email}</p>
              <p>
                Deleting your account cannot be undone. Any active processing payouts must settle
                before deletion.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-[#141D38] mb-1.5">
                Type <span className="font-mono text-red-700">DELETE</span> to confirm
              </label>
              <input
                type="text"
                required
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] font-mono text-sm font-bold text-[#141D38] focus:outline-none focus:border-red-600"
              />
            </div>

            <button
              type="submit"
              disabled={busy || confirmText.trim().toUpperCase() !== 'DELETE'}
              className="w-full h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {busy ? 'Deleting account...' : 'Permanently Delete My Account'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#FAF8F3] border border-[#E2D9C6] p-4 text-xs text-[#475569] space-y-2">
              <p className="font-bold text-[#141D38]">How to delete your account:</p>
              <p>
                1. Sign in to your ZivanaHub account below and return to this page (or open{' '}
                <strong>Settings → Danger Zone</strong> in the web or Android app).
              </p>
              <p>
                2. Confirm by typing <code>DELETE</code> to permanently erase your account and
                associated data.
              </p>
            </div>

            <Link
              href="/login?next=/delete-account"
              className="w-full h-12 rounded-xl bg-[#001F3F] hover:bg-[#0B335C] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition"
            >
              Sign in to Delete Account
            </Link>

            <p className="text-[11.5px] text-center text-[#64748B]">
              Can&apos;t access your account? Email{' '}
              <a
                href="mailto:support@zivanahub.com?subject=Account%20Deletion%20Request"
                className="font-bold text-[#001F3F] underline"
              >
                support@zivanahub.com
              </a>{' '}
              and we will process your deletion within 48 hours.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
