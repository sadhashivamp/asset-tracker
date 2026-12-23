import { MAX_LATENCY_MS } from "@/services/priceService";
import type { UserTier } from "@/types/market";

const TIER_MULTIPLIER: Record<UserTier, number> = { free: 2, pro: 1 };

// Longer than the slowest response, so two requests never overlap.
const MIN_DELAY_MS = MAX_LATENCY_MS + 500;

export function getPollDelay(pollInterval: number, userTier: UserTier): number {
  return Math.max(pollInterval * TIER_MULTIPLIER[userTier], MIN_DELAY_MS);
}
