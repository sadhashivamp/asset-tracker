import { memo } from "react";
import type { PriceAlert } from "@/hooks/useAssetTracker";
import { formatPrice, formatTime } from "@/lib/format";

export const AlertList = memo(function AlertList({
  alerts,
}: {
  alerts: PriceAlert[];
}) {
  return (
    <section aria-labelledby="alerts-heading">
      <h2 id="alerts-heading" className="font-semibold">
        Alerts
      </h2>
      <ul aria-live="polite" className="mt-2 space-y-1 text-sm">
        {alerts.length === 0 && <li className="text-slate-600">None yet</li>}
        {alerts.map(({ timestamp, price, threshold, currency }) => (
          <li key={timestamp} className="tabular-nums">
            {formatTime(timestamp)}: {formatPrice(price, currency)} reached your{" "}
            {formatPrice(threshold, currency)} alert
          </li>
        ))}
      </ul>
    </section>
  );
});
