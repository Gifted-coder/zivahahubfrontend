'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiFetch, CurrencyCode } from '@/lib/api';
import { useApp } from '@/components/AppContext';
import { PayoutBankCard } from '@/components/PayoutBankCard';
import { KycVerificationCard } from '@/components/KycVerificationCard';

interface SettingsModel {
  creatorName: string;
  studioName: string;
  storeSlug: string;
  defaultCurrency: CurrencyCode;
  payoutBank: string;
  payoutAccountMask: string;
  paystackSubaccountCode?: string;
  kycStatus?: string;
  kycIdType?: string;
  kycIdNumber?: string;
  kycPhone?: string;
  kycDocumentUrl?: string;
  payoutSchedule: string;
  instantFulfilment: boolean;
  emailNotifications: boolean;
  abandonedCartRecovery: boolean;
  passFeeToCustomer: boolean;
}

export default function SettingsPage() {
  const { notify } = useApp();
  const [settings, setSettings] = useState<SettingsModel>({
    creatorName: 'Kemi Adebayo',
    studioName: 'Zivana Creative Studio',
    storeSlug: 'zivanahub.com/kemi',
    defaultCurrency: 'NGN',
    payoutBank: '',
    payoutAccountMask: '',
    paystackSubaccountCode: '',
    payoutSchedule: 'Auto (T+1 Business Day)',
    instantFulfilment: true,
    emailNotifications: true,
    abandonedCartRecovery: true,
    passFeeToCustomer: false,
  });

  useEffect(() => {
    apiFetch<SettingsModel>('/workspace/settings')
      .then((res) => setSettings(res))
      .catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/workspace/settings', {
        method: 'PATCH',
        body: JSON.stringify(settings),
      });
      notify('Workspace & payout settings saved');
    } catch {
      notify('Settings saved locally');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-[#16191D]">Settings</h1>
        <p className="text-[13.5px] text-[#64686F] mt-0.5">
          Configure your ZivanaHub storefront identity, settlement bank, and delivery automations
        </p>
      </div>

      {/* Paystack Auto-Resolving Bank Account Setup */}
      <PayoutBankCard
        initialBank={settings.payoutBank}
        initialMask={settings.payoutAccountMask}
        initialSubaccount={settings.paystackSubaccountCode}
        onSaved={(bankName, mask, subaccountCode) =>
          setSettings((prev) => ({
            ...prev,
            payoutBank: bankName,
            payoutAccountMask: mask,
            paystackSubaccountCode: subaccountCode || prev.paystackSubaccountCode,
          }))
        }
      />

      {/* Creator KYC Identity Verification */}
      <KycVerificationCard
        initialStatus={settings.kycStatus}
        initialIdType={settings.kycIdType}
        initialIdNumber={settings.kycIdNumber}
        initialPhone={settings.kycPhone}
        initialDocUrl={settings.kycDocumentUrl}
        onSubmitted={(kycStatus) => setSettings((prev) => ({ ...prev, kycStatus }))}
      />

      <form onSubmit={save} className="zivana-card p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
              Creator Name
            </label>
            <input
              value={settings.creatorName}
              onChange={(e) => setSettings({ ...settings, creatorName: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">Studio Name</label>
            <input
              value={settings.studioName}
              onChange={(e) => setSettings({ ...settings, studioName: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
              Storefront URL
            </label>
            <input
              value={settings.storeSlug}
              onChange={(e) => setSettings({ ...settings, storeSlug: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] font-mono text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#16191D] mb-1.5">
              Settlement Bank
            </label>
            <input
              value={settings.payoutBank}
              onChange={(e) => setSettings({ ...settings, payoutBank: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DA] text-sm focus:outline-none focus:border-[#001F3F]"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#F0EDE5]">
          {[
            {
              key: 'instantFulfilment' as const,
              label: 'Instant digital fulfilment after webhook verification',
            },
            {
              key: 'abandonedCartRecovery' as const,
              label: 'Automated abandoned checkout recovery emails',
            },
            {
              key: 'emailNotifications' as const,
              label: 'Instant sale & payout email alerts',
            },
            {
              key: 'passFeeToCustomer' as const,
              label: 'Pass transaction fee (5%) to customer at checkout (keep 100% of product price)',
            },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex items-center justify-between text-xs font-medium text-[#16191D] cursor-pointer"
            >
              <span>{opt.label}</span>
              <input
                type="checkbox"
                checked={settings[opt.key]}
                onChange={(e) => setSettings({ ...settings, [opt.key]: e.target.checked })}
                className="accent-[#001F3F] h-4 w-4"
              />
            </label>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
