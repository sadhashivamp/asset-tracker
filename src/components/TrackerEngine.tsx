import {
  useAssetTracker,
  type AssetTrackerOptions,
} from "@/hooks/useAssetTracker";

/**
 * Runs the hook and draws nothing. The hook reads the latest price, so it
 * lives here to keep each new price from re-rendering the controls.
 */
export function TrackerEngine(options: AssetTrackerOptions) {
  useAssetTracker(options);
  return null;
}
