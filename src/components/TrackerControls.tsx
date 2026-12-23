import { memo } from "react";
import {
  CURRENCIES,
  USER_TIERS,
  type Currency,
  type UserTier,
} from "@/types/market";

export interface TrackerSettings {
  currency: Currency;
  userTier: UserTier;
  thresholdText: string;
  isAutoRefreshEnabled: boolean;
}

interface TrackerControlsProps {
  settings: TrackerSettings;
  onChange: (changes: Partial<TrackerSettings>) => void;
}

const fieldClass =
  "mt-1 block w-full rounded-md border border-slate-400 bg-white px-3 py-2";

export const TrackerControls = memo(function TrackerControls({
  settings,
  onChange,
}: TrackerControlsProps) {
  return (
    <section
      aria-label="Tracker settings"
      className="grid gap-4 text-sm font-medium sm:grid-cols-3"
    >
      <label>
        Alert when price reaches
        <input
          type="number"
          min="0"
          step="any"
          value={settings.thresholdText}
          onChange={(e) => onChange({ thresholdText: e.target.value })}
          className={fieldClass}
        />
      </label>
      <label>
        Currency
        <select
          value={settings.currency}
          onChange={(e) => {
            const currency = CURRENCIES.find((c) => c === e.target.value);
            // A threshold in the old currency would be meaningless.
            if (currency) onChange({ currency, thresholdText: "" });
          }}
          className={fieldClass}
        >
          {CURRENCIES.map((currency) => (
            <option key={currency}>{currency}</option>
          ))}
        </select>
      </label>
      <label>
        Plan
        <select
          value={settings.userTier}
          onChange={(e) => {
            const userTier = USER_TIERS.find((t) => t === e.target.value);
            if (userTier) onChange({ userTier });
          }}
          className={fieldClass}
        >
          {USER_TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {tier === "pro" ? "Pro (every 3s)" : "Free (every 6s)"}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 sm:col-span-3">
        <input
          type="checkbox"
          checked={settings.isAutoRefreshEnabled}
          onChange={(e) => onChange({ isAutoRefreshEnabled: e.target.checked })}
          className="size-4"
        />
        Auto refresh
      </label>
    </section>
  );
});
