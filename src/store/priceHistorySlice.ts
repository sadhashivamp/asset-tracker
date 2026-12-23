import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Currency } from "@/types/market";

export interface PricePoint {
  price: number;
  timestamp: number;
}

interface MarketKey {
  assetID: string;
  currency: Currency;
}

type PriceHistoryState = Record<string, PricePoint[]>;

const initialState: PriceHistoryState = {};
const EMPTY_HISTORY: PricePoint[] = [];

const toKey = ({ assetID, currency }: MarketKey) => `${assetID}:${currency}`;

const priceHistorySlice = createSlice({
  name: "priceHistory",
  initialState,
  reducers: {
    priceReceived(state, action: PayloadAction<MarketKey & PricePoint>) {
      const { price, timestamp } = action.payload;
      const key = toKey(action.payload);
      state[key] ??= [];
      state[key].push({ price, timestamp });
    },
  },
  selectors: {
    selectHistory: (state, assetID: string, currency: Currency) =>
      state[toKey({ assetID, currency })] ?? EMPTY_HISTORY,
  },
});

export const { priceReceived } = priceHistorySlice.actions;
export const { selectHistory } = priceHistorySlice.selectors;
export const priceHistoryReducer = priceHistorySlice.reducer;

export const selectLatestPoint = createSelector([selectHistory], (history) =>
  history.at(-1),
);

/** Memoized: recalculated only when this market's history changes. */
export const selectSessionRange = createSelector([selectHistory], (history) => {
  if (history.length === 0) return null;
  return history.reduce(
    (range, { price }) => ({
      high: Math.max(range.high, price),
      low: Math.min(range.low, price),
    }),
    { high: -Infinity, low: Infinity },
  );
});
