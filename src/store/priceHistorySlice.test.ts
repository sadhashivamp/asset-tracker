import { priceReceived, selectSessionRange } from "./priceHistorySlice";
import { makeStore } from "./store";

const point = (assetID: string, price: number) =>
  priceReceived({ assetID, currency: "USD", price, timestamp: 0 });

describe("selectSessionRange", () => {
  it("returns null before the first price", () => {
    expect(selectSessionRange(makeStore().getState(), "BTC", "USD")).toBeNull();
  });

  it("returns the high and low, and recalculates only for its own market", () => {
    const store = makeStore();
    [10, 30, 20].forEach((price) => store.dispatch(point("BTC", price)));
    const first = selectSessionRange(store.getState(), "BTC", "USD");
    expect(first).toEqual({ high: 30, low: 10 });

    store.dispatch(point("ETH", 99));
    expect(selectSessionRange(store.getState(), "BTC", "USD")).toBe(first);
  });
});
