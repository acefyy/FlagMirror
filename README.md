# FlagMirror

Interactive split-screen comparison and live feature flag studio for applications powered by Flagsmith.

Built for the **WeMakeDevs x Flagsmith Hackathon** (Track 03: Build on Open Source Flagsmith).

---

## Overview

When teams test pricing updates, copy changes, or visual treatments behind feature flags, comparing what different users actually see is slow and error-prone. Engineers and product managers end up juggling multiple browser windows, clearing cookies, and manually toggling traits across refreshes.

**FlagMirror** solves this by placing a live, interactive split-screen comparison studio directly on top of the running web application. Users can switch between flag variants instantly, toggle individual Flagsmith flags in real time, and drag a split-screen slider across two synchronized live viewports to inspect every visual and functional difference side by side.

---

## Key Features

- **Interactive Split-Screen Slider**: Opens dual synchronized viewports over the live application, rendering Version A (baseline) on the left and Version B (feature-flagged) on the right with a draggable center divider and lockstep scrolling.
- **Live Feature Flag Controls**: A compact navbar dropdown (`Feature flags`) lets users toggle individual flags on the fly and immediately see the UI respond without reloading the page.
- **Instant Version Switching**: Switch cleanly between Version A and Version B directly from the navbar, with an optional **Highlight differences** mode to spot exact copy, pricing, badge, and styling changes.
- **Interactive Pricing Demo (Folio)**: Demonstrates a realistic Free plan and Premium plan side by side, complete with monthly/yearly billing calculation and an interactive plan selection and confirmation flow.
- **Self-Hosted & Cloud Flagsmith Support**: Connects to a live Flagsmith Environment API (`apiUrl` and `environmentKey`) or runs standalone with built-in local flag presets for zero-friction evaluation.

---

## How It Uses Flagsmith

FlagMirror evaluates four feature flags to control the pricing experience between **Version A** (all flags off) and **Version B** (flags enabled):

| Flag Name | Version A (Off) | Version B (On) |
|---|---|---|
| `higher_price_tier` | `€6,99 / month` | `€8,99 / month` |
| `popular_badge_style` | `Recommended` tag | `Most popular` accent badge and `Starter` tag |
| `trial_focused_copy` | Standard billing copy | 14-day free trial and benefit-focused copy |
| `accent_card_highlight` | Neutral card border | Highlighted accent border and primary CTA |

When `apiUrl` and `environmentKey` are supplied to `FlagMirror.init()`, the client fetches live flag states from the Flagsmith Environment API (`GET /api/v1/flags/` with `X-Environment-Key`). When running without a remote server, FlagMirror falls back seamlessly to local flag state so the demo works immediately out of the box.

---

## Project Structure

```text
flagmirror/
├── demo-app/
│   ├── public/
│   │   ├── index.html         # Folio interactive pricing demo
│   │   └── flagmirror.js      # FlagMirror client engine & split-screen overlay
│   ├── package.json
│   └── server.js              # Lightweight static HTTP server
├── packages/
│   └── warp/                  # TypeScript @flagmirror SDK package
│       ├── src/
│       │   ├── hud.ts         # Floating studio HUD & flag override drawer
│       │   ├── mirror.ts      # Dual-iframe split-screen mirror
│       │   ├── personas.ts    # Simulated user persona definitions
│       │   ├── types.ts       # Shared TypeScript interfaces
│       │   └── index.ts       # Public SDK entry point
│       ├── package.json
│       └── tsconfig.json
├── docker-compose.yml         # Optional self-hosted Flagsmith + Postgres stack
└── package.json               # Workspace root configuration
```

---

## Quick Start

### Prerequisites
- Node.js 18 or higher

### Run Locally

```bash
npm install
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional: Connect to Self-Hosted Flagsmith

Start a local Flagsmith instance using Docker:

```bash
docker compose up -d
```

Then pass your environment key when initializing FlagMirror:

```js
FlagMirror.init({
  apiUrl: 'http://localhost:8000/api/v1',
  environmentKey: '<your-environment-key>'
});
```

---

## License

MIT
