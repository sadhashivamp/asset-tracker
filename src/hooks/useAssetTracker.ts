import { useEffect, useRef } from "react";
import { getPollDelay } from "@/lib/polling";
import { requestPrice } from "@/services/priceService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { priceReceived, selectLatestPoint } from "@/store/priceHistorySlice";
import type { Currency, UserTier } from "@/types/market";

export interface PriceAlert {
  assetID: string;
  currency: Currency;
  threshold: number;
  price: number;
  timestamp: number;
}

export interface AssetTrackerOptions {
  assetID: string;
  currency: Currency;
  pollInterval: number;
  alertThreshold: number;
  isAutoRefreshEnabled: boolean;
  userTier: UserTier;
  onAlertTriggered: (alert: PriceAlert) => void;
}

/**
 * Polls prices into Redux and reports when a price reaches the threshold.
 * Two effects share the seven options, so editing the alert settings
 * re-runs only the alert effect and never restarts the polling timer.
 */
export function useAssetTracker({
  assetID,
  currency,
  pollInterval,
  alertThreshold,
  isAutoRefreshEnabled,
  userTier,
  onAlertTriggered,
}: AssetTrackerOptions): void {
  const dispatch = useAppDispatch();
  const latestPoint = useAppSelector((state) =>
    selectLatestPoint(state, assetID, currency),
  );
  const checkedPointRef = useRef(latestPoint);
  const lastAlertKeyRef = useRef<string | null>(null);

  // Effect 1: polling.
  useEffect(() => {
    if (!isAutoRefreshEnabled) return;

    const startRequest = () =>
      requestPrice({
        assetID,
        currency,
        onSuccess: (price) =>
          dispatch(
            priceReceived({ assetID, currency, price, timestamp: Date.now() }),
          ),
      });

    let cancelRequest = startRequest();
    const intervalId = setInterval(() => {
      cancelRequest = startRequest();
    }, getPollDelay(pollInterval, userTier));

    return () => {
      clearInterval(intervalId);
      cancelRequest();
      console.log("Cleaning up resource for:", assetID);
    };
  }, [assetID, currency, pollInterval, isAutoRefreshEnabled, userTier, dispatch]);

  // Effect 2: alerts. Each price is checked once, so typing a new threshold
  // never fires an alert by itself; it applies from the next price.
  useEffect(() => {
    if (!latestPoint || latestPoint === checkedPointRef.current) return;
    checkedPointRef.current = latestPoint;

    if (!(latestPoint.price >= alertThreshold)) {
      lastAlertKeyRef.current = null;
      return;
    }

    // One alert per crossing, not one per price above the threshold.
    const alertKey = `${assetID}:${currency}:${alertThreshold}`;
    if (lastAlertKeyRef.current === alertKey) return;
    lastAlertKeyRef.current = alertKey;

    onAlertTriggered({
      assetID,
      currency,
      threshold: alertThreshold,
      ...latestPoint,
    });
  }, [assetID, currency, latestPoint, alertThreshold, onAlertTriggered]);
}
