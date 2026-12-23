"use client";

import { useCallback, useState } from "react";
import type { PriceAlert } from "@/hooks/useAssetTracker";
import { AlertList } from "./AlertList";
import { LivePrice } from "./LivePrice";
import { TrackerControls, type TrackerSettings } from "./TrackerControls";
import { TrackerEngine } from "./TrackerEngine";

const POLL_INTERVAL_MS = 3000;
const VISIBLE_ALERTS = 5;

const initialSettings: TrackerSettings = {
  currency: "USD",
  userTier: "pro",
  thresholdText: "",
  isAutoRefreshEnabled: true,
};

/** Container: owns the settings and alerts, but never reads prices. */
export function AssetTracker({ assetID }: { assetID: string }) {
  const [settings, setSettings] = useState(initialSettings);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);

  const handleChange = useCallback(
    (changes: Partial<TrackerSettings>) =>
      setSettings((current) => ({ ...current, ...changes })),
    [],
  );

  const handleAlert = useCallback(
    (alert: PriceAlert) =>
      setAlerts((current) => [alert, ...current].slice(0, VISIBLE_ALERTS)),
    [],
  );

  // An empty box means "no alert": no price can reach Infinity.
  const alertThreshold =
    settings.thresholdText === "" ? Infinity : Number(settings.thresholdText);

  return (
    <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <TrackerEngine
        assetID={assetID}
        currency={settings.currency}
        pollInterval={POLL_INTERVAL_MS}
        alertThreshold={alertThreshold}
        isAutoRefreshEnabled={settings.isAutoRefreshEnabled}
        userTier={settings.userTier}
        onAlertTriggered={handleAlert}
      />
      <LivePrice assetID={assetID} currency={settings.currency} />
      <TrackerControls settings={settings} onChange={handleChange} />
      <AlertList alerts={alerts} />
    </div>
  );
}
