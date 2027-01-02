'use client';

import {
  browserName,
  browserVersion,
  isDesktop,
  isMobile,
  isTablet,
  mobileModel,
  mobileVendor,
  osName,
  osVersion,
} from 'react-device-detect';

export interface WebDevicePayload {
  deviceId: string;
  deviceType: string;
  brand: string;
  model: string;
  osName: string;
  osVersion: string;
  clientName: string;
  clientVersion: string;
}

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'ssr-web';
  const key = 'zivana_device_id';
  try {
    let existing = window.localStorage.getItem(key);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(key, existing);
    }
    return existing;
  } catch {
    return `web_${Date.now().toString(36)}`;
  }
}

export function getWebDeviceInfo(): WebDevicePayload {
  const deviceType = isMobile
    ? 'mobile'
    : isTablet
      ? 'tablet'
      : isDesktop
        ? 'desktop'
        : 'web';

  return {
    deviceId: getOrCreateDeviceId(),
    deviceType,
    brand: mobileVendor && mobileVendor !== 'none' ? mobileVendor : 'Unknown',
    model: mobileModel && mobileModel !== 'none' ? mobileModel : 'Unknown',
    osName: osName || 'Unknown',
    osVersion: osVersion || 'Unknown',
    clientName: browserName || 'Unknown',
    clientVersion: browserVersion || 'Unknown',
  };
}
