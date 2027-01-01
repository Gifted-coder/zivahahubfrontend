'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const saved = window.localStorage.getItem('zivana_cookie_consent');
      if (!saved) {
        timer = setTimeout(() => setVisible(true), 1200);
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!visible) return null;

  const saveConsent = (allowAnalytics: boolean) => {
    try {
      window.localStorage.setItem(
        'zivana_cookie_consent',
        JSON.stringify({ essential: true, analytics: allowAnalytics, savedAt: Date.now() }),
      );
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 rounded-2xl bg-white border border-[#E5E2D9] shadow-2xl p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-[#E8EEF5] text-[#001F3F] flex items-center justify-center">
            <Cookie className="h-4 w-4 text-[#D97736]" />
          </span>
          <p className="text-xs font-extrabold text-[#001F3F]">We use cookies</p>
        </div>
        <button
          type="button"
          onClick={() => saveConsent(false)}
          aria-label="Dismiss cookies"
          className="h-8 w-8 -mr-1.5 -mt-1.5 rounded-lg flex items-center justify-center text-[#525D73] hover:text-[#001F3F] hover:bg-[#F7F6F2] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="text-[11.5px] text-[#525D73] leading-relaxed">
        We use cookies to keep your session secure, save your cart, and improve your experience on
        ZivanaHub.{' '}
        <Link href="/privacy" className="font-bold text-[#001F3F] underline">
          Learn more
        </Link>
      </p>

      {showPrefs && (
        <div className="rounded-xl bg-[#F7F6F2] border border-[#E5E2D9] p-3 space-y-2 text-[11.5px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#001F3F]">Essential cookies</span>
            <span className="text-[10px] font-bold text-[#0F766E]">Always on</span>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-[#4B4F56]">Analytics &amp; storefront pixels</span>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="accent-[#001F3F] h-3.5 w-3.5"
            />
          </label>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        {showPrefs ? (
          <button
            type="button"
            onClick={() => saveConsent(analytics)}
            className="flex-1 h-9 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer"
          >
            Save Preferences
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setShowPrefs(true)}
              className="flex-1 h-9 rounded-full border border-[#DFDCD1] bg-[#F7F6F2] hover:bg-[#EAE7DE] text-[#001F3F] text-xs font-bold cursor-pointer"
            >
              Preferences
            </button>
            <button
              type="button"
              onClick={() => saveConsent(true)}
              className="flex-1 h-9 rounded-full bg-[#001F3F] hover:bg-[#00152B] text-white text-xs font-bold cursor-pointer"
            >
              Accept All
            </button>
          </>
        )}
      </div>
    </div>
  );
}
