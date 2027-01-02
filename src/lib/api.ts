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

export function estimateGatewayFee(
  baseAmount: number,
  currency: CurrencyCode = 'NGN',
  gateway: 'paystack' | 'bachs' = 'paystack',
): { gatewayFee: number; totalDue: number } {
  if (!Number.isFinite(baseAmount) || baseAmount <= 0) {
    return { gatewayFee: 0, totalDue: 0 };
  }
  const curr = String(currency || 'NGN').toUpperCase();
  let total = baseAmount;
  if (gateway === 'bachs' || curr !== 'NGN') {
    if (curr === 'NGN') {
      const uncapped = Math.ceil((baseAmount / (1 - 0.015)) * 100) / 100;
      total = uncapped - baseAmount > 2000 ? Number((baseAmount + 2000).toFixed(2)) : uncapped;
    } else if (curr === 'GHS' || curr === 'KES') {
      total = Math.ceil((baseAmount / (1 - 0.02)) * 100) / 100;
    } else {
      total = Math.ceil(((baseAmount + 0.4) / (1 - 0.05)) * 100) / 100;
    }
  } else {
    // Paystack NGN local pricing: 1.5% under ₦2,500; 1.5% + ₦100 from ₦2,500+ (cap ₦2,000)
    total = Math.ceil((baseAmount / (1 - 0.015)) * 100) / 100;
    if (total >= 2500) {
      const withFlat = Math.ceil(((baseAmount + 100) / (1 - 0.015)) * 100) / 100;
      total = withFlat - baseAmount > 2000 ? Number((baseAmount + 2000).toFixed(2)) : withFlat;
    }
  }
  const totalDue = Number(total.toFixed(2));
  const gatewayFee = Number((totalDue - baseAmount).toFixed(2));
  return { gatewayFee, totalDue };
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
