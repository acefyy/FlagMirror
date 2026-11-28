# ⚡ Flagsmith Warp

> **Interactive Split-Screen Mirror, Persona Simulator & Time-Travel Studio for Flagsmith**  
> Built for the **WeMakeDevs Flagsmith Hackathon (Track 03: Build on Open Source Flagsmith - PS5 + GTA 6 Prize)**.

[![Flagsmith Hackathon](https://img.shields.io/badge/WeMakeDevs-Flagsmith%20Hackathon-blue.svg)](https://www.wemakedevs.org/hackathons/flagsmith)
[![Track 03](https://img.shields.io/badge/Track-03%3A%20Build%20on%20Open%20Source%20Flagsmith-orange.svg)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🎯 The Problem

When running feature rollouts and multivariate experiments in Flagsmith, product managers, designers, developers, and QA engineers face a massive headache:

> *"How do I actually see and compare Variant A vs Variant B side-by-side on the live product?"*

Today, teams are forced to:
1. Open multiple incognito browser windows side-by-side.
2. Manually hack cookies, localStorage, or query strings.
3. Keep switching traits and refreshing the page 20 times.
4. Guess what users from different countries, tiers, or segments actually experience.
5. Struggle to capture reproducible state when reporting visual bugs in Jira.

---

## ⚡ The Solution: Flagsmith Warp

**Flagsmith Warp** is a first-of-its-kind in-app visual simulation studio and live split-screen comparison mirror for applications powered by Flagsmith.

With one embed, your web application gets:
1. 🪞 **Live Split-Screen Warp Mirror**: An interactive draggable split-screen divider directly over your **live running website**!
   * Left side renders **Variant A (Baseline)**.
   * Right side renders **Variant B (Experiment / Persona)**.
   * Drag the slider across the screen in real time to reveal UI deltas!
   * **Synchronized Scrolling**: Scroll on one side $\rightarrow$ both variants scroll in lockstep!
2. 🎭 **1-Click Persona Simulator**: Instantly switch between simulated user identities:
   * 🇺🇸 *US Enterprise Lead* (`tier: enterprise`, `country: US`, `beta_tester: true`)
   * 🇪🇺 *EU Free Tier User* (`tier: free`, `country: DE`, `beta_tester: false`)
   * 🚀 *Early Adopter VIP* (`tier: pro`, `country: UK`, `beta_tester: true`)
   * 👤 *Anonymous Guest* (organic visitor)
   * Watch the entire page re-evaluate dynamically with zero page refresh!
3. 🚩 **Live Override Matrix**: Toggle any flag or select multivariate variations (`pricing_display: annual vs monthly`) on the fly.
4. ⏱️ **Time-Travel Flight Recorder**: Tracks every flag evaluation event with millisecond timestamps and traits.
5. 📸 **1-Click QA Snapshot Export**: One click exports the complete flag state, active persona, traits, and evaluation history as a JSON bundle ready for Jira tickets or GitHub issues.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph SelfHostedFlagsmith ["Self-Hosted Flagsmith (Docker / Cloud)"]
        FS_API["Flagsmith API & Evaluation Engine"]
        FS_FLAGS["Feature Flags & Multivariate Experiments"]
        FS_FLAGS --> FS_API
    end

    subgraph FlagsmithWarpSDK ["@flagsmith/warp Studio"]
        HUD["Floating Studio HUD (Glassmorphism Drawer)"]
        MIRROR["Warp Mirror (Dual-Viewport Splitter)"]
        PERSONAS["Persona Engine (Dynamic Trait Injector)"]
        RECORDER["Flight Recorder (Evaluation History)"]
        SYNC["Sync Scroll & Interaction Bus"]

        HUD --> MIRROR
        HUD --> PERSONAS
        HUD --> RECORDER
        MIRROR --> SYNC
    end

    subgraph LiveApplication ["Target Application (DevFlow Platform)"]
        PANE_A["Left Viewport: Variant A (Free Tier / Monthly)"]
        PANE_B["Right Viewport: Variant B (Enterprise / Annual)"]
        DIVIDER["Draggable Center Splitter (◀ ▶)"]
    end

    FS_API <--> HUD
    MIRROR --> PANE_A
    MIRROR --> PANE_B
    SYNC <--> PANE_A
    SYNC <--> PANE_B
    DIVIDER <--> MIRROR
```

---

## 🚀 Quick Start (Zero Friction)

### 1. Install & Run Demo App
```bash
git clone https://github.com/flagsmith-hackathon/flagsmith-warp.git
cd flagsmith-warp
npm install
npm run build
npm start
```

Open your browser to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🕹️ Interactive Features to Try

### 1. 🪞 Try the Live Split-Screen Mirror:
1. In the bottom-right corner of the web app, click **`⚡ WARP STUDIO`**.
2. Click **`Launch Mirror ▶`**.
3. **Grab the glowing blue center divider (`◀▶`) and drag it left and right!**
   * Observe how the left side renders **Lukas Schmidt (Free Tier)** with Monthly Pricing and Legacy 4-Step Checkout.
   * Observe how the right side renders **Sarah Connor (Enterprise)** with 20% Annual Discount, Instant 1-Click Apple Pay Checkout, and Unlocked AI Copilot!
4. **Scroll the page**: Notice how both variants scroll in synchronized lockstep!
5. Hit `ESC` or click `Exit Mirror` to return.

### 2. 🎭 Try 1-Click Persona Switching:
1. Open the **`⚡ WARP STUDIO`** drawer.
2. Click on **Lukas Schmidt (Free Tier)**:
   * Header badge updates to `FREE`.
   * Pricing changes to `$49/mo`.
   * Checkout changes to 4-Step wizard.
   * AI Copilot locks.
3. Click on **Sarah Connor (Enterprise)**:
   * Header badge updates to `ENTERPRISE`.
   * Pricing updates to `$39/mo (Save 20%)`.
   * Checkout changes to 1-Click Instant Pay.
   * AI Copilot immediately unlocks!

### 3. 📸 1-Click QA Snapshot Export:
1. In the Warp drawer, scroll to **`QA Snapshot Export`**.
2. Click **`📸 Copy QA Snapshot (JSON)`**.
3. Paste into any text editor to see the reproducible bug report bundle containing the active persona, identity, traits, and flag evaluations.

---

## 🐳 Self-Hosted Flagsmith Integration

Flagsmith Warp is built to connect seamlessly with **Self-Hosted Flagsmith**:

```bash
# 1. Start self-hosted Flagsmith container
docker compose up -d

# 2. Point Warp to your self-hosted instance
FlagsmithWarp.init({
  apiUrl: "http://localhost:8000/api/v1",
  environmentKey: "<your-environment-key>"
});
```

---

## 🎥 Demo Video Guide (2-Minute Walkthrough)

See [DEMO_SCRIPT.md](file:///d:/Projects/flagsmith%20hackathon/DEMO_SCRIPT.md) for the complete scene-by-scene script.

* **0:00 - 0:25 (The Pain)**: Show the challenge of testing A/B variants and multivariate feature flags across multiple browser tabs and cookies.
* **0:25 - 0:50 (Pricing Cards & Flags)**:
  * Show Folio's Free and Premium pricing cards side by side.
  * Switch between **Version A** (6,99 euros/mo, Recommended badge) and **Version B** (8,99 euros/mo, Most popular badge, 14-day trial copy, highlighted card).
* **0:50 - 1:20 (The Wow Factor: Interactive Split Slider)**:
  * Click **Split slider** in the navbar to open the live split-screen comparison over the running app.
  * Drag the center divider left and right across the live pricing cards.
  * Show synchronized scrolling across both versions in lockstep.
* **1:20 - 1:45 (Live Flag Toggles & Interactive Checkout)**:
  * Toggle feature flags on the fly (price, badge, trial wording, highlight).
  * Click through plan selection to verify the interactive review and confirmation states.
* **1:45 - 2:00 (Wrap-Up)**:
  * Summarize how Flagsmith Warp makes open-source Flagsmith the most visually inspectable feature flag platform.

---

## 👥 Authors & Hackathon Submission

* **Event**: [Toggle Wars: The Flagsmith Experimentation Hackathon (WeMakeDevs)](https://www.wemakedevs.org/hackathons/flagsmith)
* **Track**: **Track 03: Build on Open Source Flagsmith**
* **Prize Target**: **PS5 + GTA 6 Bundle**
* **License**: MIT
