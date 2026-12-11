const CURSOR_PROFILES = {
  phone: { height: 17, agents: 8 },
  tablet: { height: 21, agents: 9 },
  mac: { height: 19, agents: 10 },
  desktop: { height: 24, agents: 11 },
} as const;

type CursorDevice = keyof typeof CURSOR_PROFILES;

interface BrowserSignals {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: { platform?: string; mobile?: boolean };
}

export function isHardwareConstrained(
  browser: { deviceMemory?: number; hardwareConcurrency?: number },
  coarsePointer: boolean,
): boolean {
  const { deviceMemory, hardwareConcurrency } = browser;
  return (deviceMemory !== undefined && deviceMemory <= 2)
    || (hardwareConcurrency !== undefined && hardwareConcurrency > 0 && hardwareConcurrency <= 4)
    || (deviceMemory === undefined && coarsePointer);
}

export function classifyCursorDevice(
  browser: BrowserSignals | undefined,
  shortestSide: number,
  coarsePointer: boolean,
): CursorDevice {
  const agent = browser?.userAgent ?? '';
  const hints = browser?.userAgentData;
  const platform = hints?.platform || browser?.platform || '';
  const mac = /^mac/i.test(platform) || /\bMacintosh\b/i.test(agent);
  const mobile = hints?.mobile ?? /\bMobile\b/i.test(agent);
  const hasScreen = Number.isFinite(shortestSide) && shortestSide > 0;
  const smallScreen = hasScreen && shortestSide < 600;

  if (/\b(?:iPad|Tablet|PlayBook)\b/i.test(agent)) return 'tablet';
  if (/\b(?:iPhone|iPod|Windows Phone)\b/i.test(agent)) return 'phone';
  if (/^android$/i.test(platform) || /\bAndroid\b/i.test(agent)) {
    return smallScreen || (!hasScreen && mobile) ? 'phone' : 'tablet';
  }
  if (mac) {
    // iPadOS can identify as a Mac when requesting desktop sites.
    if ((browser?.maxTouchPoints ?? 0) > 1) return smallScreen ? 'phone' : 'tablet';
    return 'mac';
  }
  if (/^(?:Win|Chrome OS)/i.test(platform) || /\b(?:Windows NT|CrOS)\b/i.test(agent)) return 'desktop';
  if (mobile || coarsePointer) return hasScreen && !smallScreen ? 'tablet' : 'phone';
  return 'desktop';
}

export function getCursorProfile() {
  const { screen, innerWidth, innerHeight, navigator } = window;
  const shortestSide = screen?.width && screen.height
    ? Math.min(screen.width, screen.height)
    : Math.min(innerWidth, innerHeight);
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  return CURSOR_PROFILES[classifyCursorDevice(navigator, shortestSide, coarsePointer)];
}
