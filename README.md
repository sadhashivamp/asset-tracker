# Real-Time Asset Tracker

A Next.js widget that polls simulated asset prices, stores them in Redux Toolkit and alerts when a price reaches a threshold. All data comes from `src/data/assets.json`; there is no external API.

## Run locally

Needs Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000/market/BTC
npm test
npm run lint
npm run typecheck
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` when deploying, so canonical links and the sitemap use the real domain.

## Architecture

```mermaid
flowchart LR
  JSON[assets.json] --> API[priceService<br/>random delay and price]
  API --> Hook[useAssetTracker<br/>polling effect]
  Hook -->|priceReceived| Slice[(priceHistory slice)]
  Slice -->|memoized selectors| UI[LivePrice<br/>summary and chart]
  Slice -->|latest price| Alert[useAssetTracker<br/>alert effect]
  Alert -->|onAlertTriggered| List[AlertList]
```

The page shell (`app/market/[assetID]/page.tsx`) is a Server Component. Only `AssetTracker` runs as client code.

## How the "Timer Reset" issue is solved

With one effect depending on all seven options, every key typed in the threshold box would clear the interval and start it again, so the next price would keep being delayed.

`useAssetTracker` splits the work into two effects, each with a complete dependency array and no disabled lint rules:

| Effect | Depends on (hook options) | Job |
| --- | --- | --- |
| Polling | `assetID`, `currency`, `pollInterval`, `isAutoRefreshEnabled`, `userTier` | Owns the interval and the pending request |
| Alerts | `assetID`, `currency`, `alertThreshold`, `onAlertTriggered` | Compares each new price with the threshold |

Typing a threshold re-runs only the alert effect, so the timer is never touched. A ref remembers the last price checked, so typing cannot fire an alert by itself; the new threshold applies from the next price.

## Cleanup

`requestPrice` returns a cancel function. When the component unmounts or `assetID` changes, the polling effect clears the interval, cancels the pending `setTimeout` and logs `Cleaning up resource for: <assetID>`.

In development, React Strict Mode mounts components twice, so this message also appears once on first load.

## Performance

- `TrackerEngine` runs the hook and renders nothing, so a new price does not re-render the settings.
- `LivePrice` is the only visible component subscribed to prices. A test checks that the controls do not re-render when prices arrive.
- The session high and low come from a memoized selector.
