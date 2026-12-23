import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { selectHistory } from "@/store/priceHistorySlice";
import { makeStore } from "@/store/store";
import { useAssetTracker, type AssetTrackerOptions } from "./useAssetTracker";

const defaults: AssetTrackerOptions = {
  assetID: "BTC",
  currency: "USD",
  pollInterval: 3000,
  alertThreshold: 1_000_000,
  isAutoRefreshEnabled: true,
  userTier: "pro",
  onAlertTriggered: () => {},
};

function setup(overrides: Partial<AssetTrackerOptions> = {}) {
  const store = makeStore();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const initialProps = { ...defaults, ...overrides };
  const view = renderHook((props) => useAssetTracker(props), {
    wrapper,
    initialProps,
  });
  return {
    ...view,
    update: (changes: Partial<AssetTrackerOptions>) =>
      view.rerender({ ...initialProps, ...changes }),
    history: (assetID = "BTC") =>
      selectHistory(store.getState(), assetID, "USD"),
  };
}

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

describe("useAssetTracker", () => {
  let log: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, "random").mockReturnValue(0.5); // 1000ms latency, base price
    log = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("fetches at once and then on every interval", () => {
    const { history } = setup();
    advance(1000);
    expect(history()).toHaveLength(1);
    advance(3000);
    expect(history()).toHaveLength(2);
  });

  it("does not reset the timer when the threshold changes", () => {
    const { history, update } = setup();
    advance(2900);
    update({ alertThreshold: 5 });
    update({ alertThreshold: 50 });
    expect(log).not.toHaveBeenCalled();
    advance(1100); // the poll due at 3000ms still answers at 4000ms
    expect(history()).toHaveLength(2);
  });

  it("does not reset the timer when the alert callback changes", () => {
    const { update } = setup();
    update({ onAlertTriggered: () => {} });
    expect(log).not.toHaveBeenCalled();
  });

  it("cancels a pending request on unmount", () => {
    const { history, unmount } = setup();
    advance(500);
    unmount();
    expect(log).toHaveBeenCalledWith("Cleaning up resource for:", "BTC");
    expect(jest.getTimerCount()).toBe(0);
    advance(10_000);
    expect(history()).toHaveLength(0);
  });

  it("drops the old asset's request when assetID changes", () => {
    const { history, update } = setup();
    advance(500);
    update({ assetID: "ETH" });
    advance(1000);
    expect(history("BTC")).toHaveLength(0);
    expect(history("ETH")).toHaveLength(1);
  });

  it("polls more slowly on the free tier", () => {
    const { history } = setup({ userTier: "free" });
    advance(6000);
    expect(history()).toHaveLength(1);
    advance(1000);
    expect(history()).toHaveLength(2);
  });

  it("does nothing while auto refresh is off", () => {
    const { history } = setup({ isAutoRefreshEnabled: false });
    advance(10_000);
    expect(history()).toHaveLength(0);
  });

  it("alerts once per crossing, using the latest threshold", () => {
    const onAlertTriggered = jest.fn();
    const { update } = setup({ onAlertTriggered });
    advance(1000);
    update({ onAlertTriggered, alertThreshold: 60_000 });
    expect(onAlertTriggered).not.toHaveBeenCalled();
    advance(3000);
    advance(3000);
    expect(onAlertTriggered).toHaveBeenCalledTimes(1);
    expect(onAlertTriggered).toHaveBeenCalledWith(
      expect.objectContaining({ price: 60_000, threshold: 60_000 }),
    );
  });
});
