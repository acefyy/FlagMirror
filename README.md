# 🚩 FlagGuard

> **Automated Feature Flag Technical Debt Janitor & AST Refactoring Engine for Flagsmith**  
> Built for the **WeMakeDevs Flagsmith Hackathon (Track 03: Build on Open Source Flagsmith)**.

[![Flagsmith Hackathon](https://img.shields.io/badge/WeMakeDevs-Flagsmith%20Hackathon-blue.svg)](https://www.wemakedevs.org/hackathons/flagsmith)
[![Track 03](https://img.shields.io/badge/Track-03%3A%20Build%20on%20Open%20Source%20Flagsmith-orange.svg)](#)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🎯 The Problem

Feature flags are essential for modern continuous delivery and experimentation. However, **feature flag debt is a universal engineering nightmare**:

1. **Stale Shipped Flags**: A feature is 100% rolled out for months, but the code is still littered with obsolete `if (flagsmith.hasFeature(...))` checks and dead fallback branches.
2. **Killed / Abandoned Flags**: An experiment failed or was aborted (0% disabled), but nobody removed the dead feature code, bloating the bundle size.
3. **Ghost Flags**: Flags deleted or renamed in the Flagsmith dashboard that developers forgot to clean up from code, causing silent and unpredictable fallbacks.
4. **Zombie Flags**: Flags lingering in Flagsmith that no longer exist in any repository, cluttering dashboards and confusing teams.
5. **Manual Cleanup is Painful**: Manually searching, removing conditionals, deleting dead imports, and testing often leads to syntax errors and regressions.

---

## ⚡ The Solution: FlagGuard

**FlagGuard** connects directly to your **Self-Hosted Flagsmith** instance (or Flagsmith Cloud) and performs automated code hygiene using real Abstract Syntax Tree (AST) static analysis.

- 🔍 **Codebase Scanner**: Locates every Flagsmith flag call (`hasFeature`, `getFeatureValue`, `useFlag`, JSX conditionals, ternaries).
- 🧠 **Flagsmith Debt Analyzer**: Cross-references flags with Flagsmith API states, timestamps, rollout percentages, and experimentation metrics.
- 🛠️ **Automated AST Refactorer**: Automatically unwraps permanent branches, purges dead code blocks, and cleans up unused imports with zero human error.
- 🛡️ **Experiment Safety Guard**: Refuses to prune active A/B experiments (protecting ongoing tests).
- 🤖 **Automated PR Bot**: Creates a git branch, commits the refactored code, and generates a formatted Pull Request template.
- 🚨 **CI/CD Quality Gate**: `flagguard audit` command to fail pull requests that introduce ghost flags or exceed debt thresholds.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph SelfHostedFlagsmith ["Self-Hosted Flagsmith (Docker / Cloud)"]
        FS_API["Flagsmith API (/api/v1/flags/)"]
        FS_DB[("PostgreSQL\nFeature States & Timestamps")]
        FS_DB --> FS_API
    end

    subgraph FlagGuardEngine ["FlagGuard Core Engine"]
        F_CLIENT["Flagsmith Client\n(Live API / Offline Mock)"]
        AST_SCAN["AST Scanner (ts-morph)\nDetects calls, if-statements, ternaries"]
        ANALYZER["Debt Analyzer\nCategorizes Shipped, Killed, Ghost, Zombie"]
        REFACTOR["AST Refactoring Engine\nUnwraps branches & cleans unused imports"]
        GIT_PR["Git & PR Service\nBranch creation, commits, PR template"]
    end

    subgraph TargetCodebase ["Target Application Codebase"]
        CODE_FILES["Source Files (*.tsx, *.ts, *.jsx, *.js)"]
        GIT_REPO["Git Repository"]
    end

    FS_API <--> F_CLIENT
    CODE_FILES --> AST_SCAN
    AST_SCAN --> ANALYZER
    F_CLIENT --> ANALYZER
    ANALYZER -->|Audit / Status Table| CLI_OUTPUT["CLI Terminal Report / CI Exit Code"]
    ANALYZER -->|Safe Refactor Plan| REFACTOR
    REFACTOR -->|AST Rewrite & Import Cleanup| CODE_FILES
    REFACTOR --> GIT_PR
    GIT_PR --> GIT_REPO
```

---

## 🏷️ Flag Debt Classification

FlagGuard analyzes your Flagsmith environment and categorizes flags into 5 clear states:

| Category | Flagsmith Status | Code Occurrence | Action Taken by FlagGuard |
| :--- | :--- | :--- | :--- |
| 🚀 **SHIPPED** | 100% Enabled (stale) | Referenced in code | **Unwraps permanent branch**, removes conditional, and deletes dead fallback code + imports. |
| 💀 **KILLED** | 0% Disabled (stale) | Referenced in code | **Purges dead feature branch**, removes dead code block, and deletes unused imports. |
| 👻 **GHOST** | Deleted / Missing in API | Referenced in code | **Alerts developer**: flag no longer exists in Flagsmith; silent fallback danger. |
| 🧟 **ZOMBIE** | Configured in Flagsmith | 0 references in code | **Alerts team**: flag is unused dashboard clutter ready for deletion in Flagsmith. |
| 🟢 **EXPERIMENT** | Active A/B Split (e.g. 50/50) | In code | **Preserves code**: blocks pruning until the experiment concludes. |

---

## 🚀 Quick Start (Zero Friction)

### 1. Clone & Install
```bash
git clone https://github.com/flagsmith-hackathon/flagguard.git
cd flagguard
npm install
```

### 2. Scan Codebase for Feature Flag Debt
```bash
# Scans demo application against Flagsmith state
npm run scan
```

Output:
```text
  ███████╗██╗      █████╗  ██████╗  ██████╗ ██╗   ██╗ █████╗ ██████╗ ██████╗ 
  ██╔════╝██║     ██╔══██╗██╔════╝ ██╔════╝ ██║   ██║██╔══██╗██╔══██╗██╔══██╗
  █████╗  ██║     ███████║██║  ███╗██║  ███╗██║   ██║███████║██████╔╝██║  ██║
  ██╔══╝  ██║     ██╔══██║██║   ██║██║   ██║██║   ██║██╔══██║██╔══██╗██║  ██║
  ██║     ███████╗██║  ██║╚██████╔╝╚██████╔╝╚██████╔╝██║  ██║██║  ██║██████╔╝
  ╚═╝     ╚══════╝╚═╝  ╚═╝ ╚═════╝  ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝ 
  
  🚩 Flagsmith Feature Flag Debt & AST Refactoring Engine

🔍 Scanning directory: demo-app/src
⚙ Stale threshold: 30 days

┌───────────────────────────┬─────────────────┬────────────┬──────────┬─────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Flag Name                 │ Flagsmith State │ References │ Age      │ Category        │ Action / Recommendation                                                │
├───────────────────────────┼─────────────────┼────────────┼──────────┼─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ v2_analytics_chart        │ A/B Test (50%)  │ 2 call(s)  │ 2d ago   │  🟢 EXPERIMENT  │ 🟢 Active Experiment (50% rollout). Preserved; test in progress.       │
├───────────────────────────┼─────────────────┼────────────┼──────────┼─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ holiday_flash_sale        │ 0% Disabled     │ 1 call(s)  │ 62d ago  │  💀 KILLED      │ 💀 Killed/Abandoned (62d unchanged). Safe to purge dead code branch.   │
├───────────────────────────┼─────────────────┼────────────┼──────────┼─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ new_checkout_flow         │ 100% Enabled    │ 1 call(s)  │ 48d ago  │  🚀 SHIPPED     │ 🚀 100% Shipped (48d unchanged). Safe to unwrap permanent branch.      │
├───────────────────────────┼─────────────────┼────────────┼──────────┼─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ legacy_user_badge         │ Missing (N/A)   │ 1 call(s)  │ <1d      │  👻 GHOST       │ 👻 Ghost Flag: Referenced in code, but missing from Flagsmith API.     │
├───────────────────────────┼─────────────────┼────────────┼──────────┼─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ abandoned_experiment_2024 │ 0% Disabled     │ 0 files    │ 140d ago │  🧟 ZOMBIE      │ 🧟 Zombie Flag: Exists in Flagsmith, but no references found in code.  │
└───────────────────────────┴─────────────────┴────────────┴──────────┴─────────────────┴────────────────────────────────────────────────────────────────────────┘

📊 Codebase Flag Health Score: 30/100 (2 stale flag(s), 1 ghost flag(s), 2 zombie flag(s))
```

---

### 3. Prune a Stale Flag with Live AST Refactoring
```bash
# Preview AST unified diff (Dry-Run mode)
npx flagguard prune new_checkout_flow demo-app/src

# Apply refactoring and clean unused imports directly to disk
npx flagguard prune new_checkout_flow demo-app/src --write

# Apply refactoring AND automatically create a Git branch + commit + PR template!
npx flagguard prune new_checkout_flow demo-app/src --create-pr
```

Before (`demo-app/src/components/Checkout.tsx`):
```tsx
import React from 'react';
import flagsmith from 'flagsmith';
import { OldMultiStepCheckout } from './OldMultiStepCheckout';
import { StreamlinedOnePageCheckout } from './StreamlinedOnePageCheckout';

export const CheckoutSection: React.FC = () => {
  return (
    <section className="checkout-container">
      <h2>Complete Your Order</h2>
      {flagsmith.hasFeature('new_checkout_flow') ? (
        <StreamlinedOnePageCheckout />
      ) : (
        <OldMultiStepCheckout />
      )}
    </section>
  );
};
```

After AST Refactoring by FlagGuard:
```tsx
import React from 'react';
import { StreamlinedOnePageCheckout } from './StreamlinedOnePageCheckout';

export const CheckoutSection: React.FC = () => {
  return (
    <section className="checkout-container">
      <h2>Complete Your Order</h2>
      {<StreamlinedOnePageCheckout />}
    </section>
  );
};
```
> **Notice**: The conditional was unwrapped, the dead `OldMultiStepCheckout` branch was removed, and both `flagsmith` and `OldMultiStepCheckout` imports were automatically cleaned up!

---

### 4. Interactive Live Demo App
Run the bundled demo application with live interactive UI:
```bash
npm run demo
```
Open [http://localhost:3000](http://localhost:3000) to view the application components and live Flagsmith state dashboard.

---

## 🐳 Self-Hosted Flagsmith Integration

FlagGuard is designed to seamlessly work with **Self-Hosted Flagsmith**.

### 1-Command Self-Hosted Flagsmith Startup:
A production-ready Docker Compose configuration is included:
```bash
docker compose up -d
```
Flagsmith dashboard and API will be running at `http://localhost:8000`.

### Point FlagGuard to your Self-Hosted Instance:
Set environment variables or pass CLI flags:
```bash
export FLAGSMITH_API_URL="http://localhost:8000/api/v1"
export FLAGSMITH_ENVIRONMENT_KEY="<your-environment-key>"

npx flagguard scan demo-app/src
```

*(Note: If no live Flagsmith instance is detected, FlagGuard automatically runs in zero-dependency **Mock / Development Mode**, making it instant to test and judge on any machine!)*

---

## 🛡️ CI/CD Gate (GitHub Actions)

Add FlagGuard to your CI workflow to ensure no engineer merges stale or ghost flags:

```yaml
# .github/workflows/flagguard-audit.yml
name: Flagsmith Flag Hygiene Audit

on: [pull_request]

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - name: Run FlagGuard CI Audit
        run: npx flagguard audit src --stale-days 30
        env:
          FLAGSMITH_API_URL: ${{ secrets.FLAGSMITH_API_URL }}
          FLAGSMITH_ENVIRONMENT_KEY: ${{ secrets.FLAGSMITH_ENVIRONMENT_KEY }}
```

---

## 🎥 Demo Video Guide (2-Minute Walkthrough)

1. **The Hook (0:00 - 0:25)**:
   - Introduce the problem: "Feature flag technical debt is everywhere. Flags get shipped, but teams forget to delete old conditional code and fallback imports."
2. **Flagsmith State (0:25 - 0:50)**:
   - Show self-hosted Flagsmith running with `new_checkout_flow` at 100% and `holiday_flash_sale` disabled at 0%.
3. **Running FlagGuard Scan (0:50 - 1:15)**:
   - Run `npx flagguard scan demo-app/src`.
   - Point out the health score (30/100) and the 5 categories (Shipped, Killed, Ghost, Zombie, Experiment).
4. **The Magic AST Transformation (1:15 - 1:45)**:
   - Run `npx flagguard prune new_checkout_flow demo-app/src --create-pr`.
   - Show the unified diff: the `if` check dissolves, and unused imports vanish!
   - Show the git branch and formatted Pull Request template.
5. **Safety & CI Gate (1:45 - 2:00)**:
   - Show `prune v2_analytics_chart` being blocked because it's an active experiment.
   - Run `npx flagguard audit` in CI mode.

---

## 👥 Authors & Hackathon Submission

- **Event**: [Toggle Wars: The Flagsmith Experimentation Hackathon (WeMakeDevs)](https://www.wemakedevs.org/hackathons/flagsmith)
- **Track**: **Track 03: Build on Open Source Flagsmith**
- **Repository**: [https://github.com/flagsmith-hackathon/flagguard](https://github.com/flagsmith-hackathon/flagguard)
- **License**: MIT
