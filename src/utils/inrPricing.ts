const FX_CACHE_KEY = 'nutri_inr_fx_v1';
const FX_TTL_MS = 12 * 60 * 60 * 1000;
export const BASELINE_USD_TO_INR = 84.5;

export interface InrRateStatus {
  factor: number;
  rate: number;
  source: 'live' | 'cached' | 'baseline';
}

export async function getInrRateAdjustment(): Promise<InrRateStatus> {
  try {
    const cachedRaw = localStorage.getItem(FX_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      if (
        parsed &&
        typeof parsed.rate === 'number' &&
        typeof parsed.timestamp === 'number' &&
        Date.now() - parsed.timestamp < FX_TTL_MS
      ) {
        const factor = Math.max(0.88, Math.min(1.15, parsed.rate / BASELINE_USD_TO_INR));
        return { factor, rate: parsed.rate, source: 'cached' };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2200);
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const inr = data?.rates?.INR;
      if (typeof inr === 'number' && inr > 50 && inr < 150) {
        try {
          localStorage.setItem(
            FX_CACHE_KEY,
            JSON.stringify({ rate: inr, timestamp: Date.now() })
          );
        } catch {
          // Ignore storage write errors
        }
        const factor = Math.max(0.88, Math.min(1.15, inr / BASELINE_USD_TO_INR));
        return { factor, rate: inr, source: 'live' };
      }
    }
  } catch {
    // Offline or blocked — fall back cleanly to built-in INR baseline
  }

  return { factor: 1, rate: BASELINE_USD_TO_INR, source: 'baseline' };
}

export function formatInrPer100(
  baseInr: number,
  factor = 1,
  isLiquid = false
): string {
  const adjusted = Math.max(1, Math.round(baseInr * factor));
  return `₹${adjusted}/${isLiquid ? '100ml' : '100g'}`;
}
