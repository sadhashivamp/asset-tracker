import { memo, useMemo } from "react";
import type { PricePoint } from "@/store/priceHistorySlice";

const WIDTH = 600;
const HEIGHT = 180;
const PADDING = 8;
const VISIBLE_POINTS = 40;

function toPolyline(history: PricePoint[]): string {
  const prices = history.slice(-VISIBLE_POINTS).map(({ price }) => price);
  const min = Math.min(...prices);
  const spread = Math.max(...prices) - min || 1;
  const step = (WIDTH - PADDING * 2) / Math.max(prices.length - 1, 1);

  return prices
    .map((price, index) => {
      const x = PADDING + index * step;
      const ratio = (price - min) / spread;
      const y = HEIGHT - PADDING - ratio * (HEIGHT - PADDING * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export const PriceChart = memo(function PriceChart({
  history,
}: {
  history: PricePoint[];
}) {
  const points = useMemo(() => toPolyline(history), [history]);

  if (history.length < 2) {
    return (
      <p className="grid h-44 place-items-center rounded-lg bg-slate-100 text-slate-600">
        The chart starts after two prices
      </p>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Line chart of recent prices"
      className="w-full rounded-lg bg-slate-100"
    >
      <polyline
        points={points}
        fill="none"
        stroke="#4338ca"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </svg>
  );
});
