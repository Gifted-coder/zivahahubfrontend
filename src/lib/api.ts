export type CurrencyCode = 'NGN' | 'USD' | 'GBP' | 'GHS' | 'KES' | 'ZAR' | 'EUR';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; flag: string; label: string }> = {
  NGN: { symbol: '₦', flag: '🇳🇬', label: 'NGN' },
  USD: { symbol: '$', flag: '🇺🇸', label: 'USD' },
  GBP: { symbol: '£', flag: '🇬🇧', label: 'GBP' },
  GHS: { symbol: '₵', flag: '🇬🇭', label: 'GHS' },
  KES: { symbol: 'KSh ', flag: '🇰🇪', label: 'KES' },
  ZAR: { symbol: 'R', flag: '🇿🇦', label: 'ZAR' },
  EUR: { symbol: '€', flag: '🇪🇺', label: 'EUR' },
};

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || '/api';

export function resolveAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (API_BASE.startsWith('http')) {
    return `${API_BASE.replace(/\/api$/, '')}${url}`;
  }
  return url;
}

export function formatMoney(amount: number, currency: CurrencyCode = 'NGN'): string {
  const { symbol } = CURRENCIES[currency] || CURRENCIES.NGN;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${symbol}${formatted}`;
}

export function formatCompactMoney(amount: number, currency: CurrencyCode = 'NGN'): string {
  const { symbol } = CURRENCIES[currency] || CURRENCIES.NGN;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
  return `${symbol}${formatted}`;
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('zivana_token');
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('zivana_token', token);
  else window.localStorage.removeItem('zivana_token');
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let message = `Request failed (${res.status})`;
    if (errText) {
      try {
        const parsed = JSON.parse(errText) as { message?: string | string[]; error?: string };
        if (Array.isArray(parsed.message)) {
          message = parsed.message.join(', ');
        } else if (typeof parsed.message === 'string' && parsed.message.trim()) {
          message = parsed.message;
        } else if (typeof parsed.error === 'string' && parsed.error.trim()) {
          message = parsed.error;
        }
      } catch {
        message = errText;
      }
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}
