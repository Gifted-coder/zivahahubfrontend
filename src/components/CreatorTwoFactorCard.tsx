'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, ShieldCheck, Smartphone } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useApp } from './AppContext';

export function CreatorTwoFactorCard() {
  const { notify } = useApp();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  // Setup state
  const [setupData, setSetupData] = useState<{ secret: string; otpAuthUri: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [busy, setBusy] = useState(false);

  // Disable state
  const [disableMode, setDisableMode] = useState(false);
  const [disableCode, setDisableCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');

  useEffect(() => {
    apiFetch<{ enabled: boolean }>('/auth/2fa/status')
      .then((res) => setEnabled(Boolean(res.enabled)))
      .catch(() => setEnabled(false))
      .finally(() => setLoading(false));
  }, []);

  const startSetup = async () => {
    setBusy(true);
    try {
      const res = await apiFetch<{ secret: string; otpAuthUri: string }>('/auth/2fa/setup', {
        method: 'POST',
      });
      setSetupData(res);
      setVerifyCode('');
    } catch (err: any) {
      notify(err?.message || 'Could not start 2FA setup');
    } finally {
      setBusy(false);
    }
  };

  const confirmEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch('/auth/2fa/enable', {
        method: 'POST',
        body: JSON.stringify({ code: verifyCode }),
      });
      setEnabled(true);
      setSetupData(null);
      setVerifyCode('');
      notify('Two-Factor Authentication enabled!');
    } catch (err: any) {
      notify(err?.message || 'Invalid 6-digit code');
    } finally {
      setBusy(false);
    }
  };

  const confirmDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch('/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({
          code: disableCode.trim() || undefined,
          password: disablePassword || undefined,
        }),
      });
      setEnabled(false);
      setDisableMode(false);
      setDisableCode('');
      setDisablePassword('');
      notify('Two-Factor Authentication turned off');
    } catch (err: any) {
      notify(err?.message || 'Could not disable 2FA');
    } finally {
      setBusy(false);
    }
  };

  const copySecret = () => {
    if (!setupData?.secret) return;
    navigator.clipboard?.writeText(setupData.secret);
    setCopiedSecret(true);
    notify('Setup key copied');
    setTimeout(() => setCopiedSecret(false), 1800);
  };

  const qrSrc = setupData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        setupData.otpAuthUri,
      )}`
    : '';

  return (
    <div className="pt-5 border-t border-[#F0EDE5] space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="h-9 w-9 rounded-lg bg-[#F5F3EE] border border-[#E7E4DA] text-[#0B1628] flex items-center justify-center shrink-0">
            <Smartphone className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-[#0B1628]">
                Two-Factor Authentication (Authenticator App)
              </h3>
              {!loading && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    enabled
                      ? 'bg-[#E6F8F5] text-[#0D9488]'
                      : 'bg-[#F2F0EA] text-[#64748B]'
                  }`}
                >
                  {enabled ? 'Enabled' : 'Off'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#475569] mt-0.5">
              Protect your creator payouts and storefront with Google Authenticator, Authy, or
              iPhone Passwords.
            </p>
          </div>
        </div>

        {!loading && !setupData && !disableMode && (
          <button
            type="button"
            onClick={() => (enabled ? setDisableMode(true) : startSetup())}
            disabled={busy}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50 ${
              enabled
                ? 'bg-white border border-[#D8D4C8] text-[#B91C1C] hover:border-[#DC2626]'
                : 'bg-[#0B1628] hover:bg-[#162642] text-white'
            }`}
          >
            {busy ? 'Loading...' : enabled ? 'Turn Off 2FA' : 'Turn On 2FA'}
          </button>
        )}
      </div>

      {/* Setup Flow: QR + Manual Secret + 6-digit Verify */}
      {setupData && (
        <form
          onSubmit={confirmEnable}
          className="rounded-2xl bg-[#FAF9F6] border border-[#E5E2D9] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-4 flex justify-center">
              <div className="p-2.5 rounded-xl bg-white border border-[#E5E2D9]">
                <img
                  src={qrSrc}
                  alt="Scan QR code in Authenticator App"
                  className="h-36 w-36 object-contain"
                />
              </div>
            </div>

            <div className="sm:col-span-8 space-y-3">
              <p className="text-xs font-bold text-[#0B1628]">
                1. Scan this QR code in Google Authenticator, Authy, or iPhone Passwords
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#DFDCD1] font-mono text-xs text-[#0B1628] truncate">
                  {setupData.secret}
                </code>
                <button
                  type="button"
                  onClick={copySecret}
                  className="h-9 px-3 rounded-lg bg-white border border-[#DFDCD1] hover:border-[#0B1628] text-xs font-semibold text-[#0B1628] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedSecret ? (
                    <Check className="h-3.5 w-3.5 text-[#0D9488]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedSecret ? 'Copied' : 'Copy key'}
                </button>
              </div>

              <div className="pt-1">
                <label className="block text-xs font-bold text-[#0B1628] mb-1.5">
                  2. Enter the 6-digit code from your app
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-36 h-10 px-3.5 rounded-lg bg-white border border-[#DFDCD1] font-mono text-base font-bold tracking-[0.25em] text-center text-[#0B1628] focus:outline-none focus:border-[#0B1628]"
                  />
                  <button
                    type="submit"
                    disabled={busy || verifyCode.length !== 6}
                    className="h-10 px-4 rounded-lg bg-[#0B1628] hover:bg-[#162642] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {busy ? 'Verifying...' : 'Verify & Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetupData(null)}
                    className="h-10 px-3 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#0B1628] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Disable Flow */}
      {disableMode && (
        <form
          onSubmit={confirmDisable}
          className="rounded-2xl bg-[#FAF9F6] border border-[#E5E2D9] p-5 space-y-3"
        >
          <p className="text-xs font-bold text-[#0B1628]">
            Confirm turning off 2FA by entering a 6-digit authenticator code (or your password)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={disableCode}
              onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit code"
              className="h-10 px-3.5 rounded-lg bg-white border border-[#DFDCD1] font-mono text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628]"
            />
            <input
              type="password"
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              placeholder="Or account password"
              className="h-10 px-3.5 rounded-lg bg-white border border-[#DFDCD1] text-sm text-[#0B1628] focus:outline-none focus:border-[#0B1628]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy || (disableCode.length !== 6 && !disablePassword)}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Turning off...' : 'Confirm Turn Off'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDisableMode(false);
                setDisableCode('');
                setDisablePassword('');
              }}
              className="h-9 px-3 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#0B1628] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
