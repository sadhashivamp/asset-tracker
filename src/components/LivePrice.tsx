import { memo } from "react";
import { useAppSelector } from "@/store/hooks";
import {
  selectHistory,
  selectLatestPoint,
  selectSessionRange,
} from "@/store/priceHistorySlice";
import type { Currency } from "@/types/market";
import { PriceChart } from "./PriceChart";
import { PriceSummary } from "./PriceSummary";

interface LivePriceProps {
  assetID: string;
  currency: Currency;
}

/** Container: the only visible part that subscribes to the price history. */
export const LivePrice = memo(function LivePrice({
  assetID,
  currency,
}: LivePriceProps) {
  const history = useAppSelector((s) => selectHistory(s, assetID, currency));
  const latest = useAppSelector((s) => selectLatestPoint(s, assetID, currency));
  const range = useAppSelector((s) => selectSessionRange(s, assetID, currency));

  return (
    <section aria-label="Live price" className="space-y-4">
      <PriceSummary currency={currency} latest={latest} range={range} />
      <PriceChart history={history} />
    </section>
  );
});
