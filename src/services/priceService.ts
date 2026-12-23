import { findAsset, getBasePrice } from "@/lib/assets";
import type { Currency } from "@/types/market";

const MIN_LATENCY_MS = 500;
export const MAX_LATENCY_MS = 1500;
const MAX_PRICE_SWING = 0.02;

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

export interface PriceRequest {
  assetID: string;
  currency: Currency;
  onSuccess: (price: number) => void;
}

/**
 * Simulated API call. Returns a cancel function: once it has been called,
 * onSuccess can never run, so nothing updates after an unmount.
 */
export function requestPrice({ assetID, currency, onSuccess }: PriceRequest) {
  const latency = randomBetween(MIN_LATENCY_MS, MAX_LATENCY_MS);

  const timeoutId = setTimeout(() => {
    const asset = findAsset(assetID);
    if (!asset) return;
    const swing = randomBetween(-MAX_PRICE_SWING, MAX_PRICE_SWING);
    onSuccess(getBasePrice(asset, currency) * (1 + swing));
  }, latency);

  return () => clearTimeout(timeoutId);
}
