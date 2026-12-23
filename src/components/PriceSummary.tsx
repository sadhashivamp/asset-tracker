import { memo } from "react";
import { formatPrice, formatTime } from "@/lib/format";
import type { PricePoint } from "@/store/priceHistorySlice";
import type { Currency } from "@/types/market";

interface PriceSummaryProps {
  currency: Currency;
  latest: PricePoint | undefined;
  range: { high: number; low: number } | null;
}

export const PriceSummary = memo(function PriceSummary({
  currency,
  latest,
  range,
}: PriceSummaryProps) {
  if (!latest || !range) {
    return <p className="text-slate-600">Waiting for the first price…</p>;
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-4xl font-semibold tabular-nums">
          {formatPrice(latest.price, currency)}
        </p>
        <p className="text-sm text-slate-600">
          Updated at {formatTime(latest.timestamp)}
        </p>
      </div>
      <dl className="flex gap-6 tabular-nums">
        <div>
          <dt className="text-sm text-slate-600">Session high</dt>
          <dd className="font-medium">{formatPrice(range.high, currency)}</dd>
        </div>
        <div>
          <dt className="text-sm text-slate-600">Session low</dt>
          <dd className="font-medium">{formatPrice(range.low, currency)}</dd>
        </div>
      </dl>
    </div>
  );
});
