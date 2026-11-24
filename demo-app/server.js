const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_APP = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevFlow &mdash; Flagsmith Warp Experiment Studio</title>
  <link rel="preconnect" href="https://fonts.cdnfonts.com">
  <link href="https://fonts.cdnfonts.com/css/cal-sans" rel="stylesheet">
  <style>
    :root {
      /* Shared Tokens */
      --font-display: 'Cal Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);

      /* Master Bar */
      --topbar-bg: #050608;
      --topbar-border: rgba(255, 255, 255, 0.08);

      /* Version A (Classic Slate Console) */
      --a-bg: #0f172a;
      --a-sidebar: #0b1120;
      --a-card: #1e293b;
      --a-border: #334155;
      --a-text: #f8fafc;
      --a-text-muted: #94a3b8;
      --a-accent: #38bdf8;
      --a-badge: #0284c7;

      /* Version B (Next-Gen Ink Workspace) */
      --b-bg: #07080d;
      --b-card: #0f121a;
      --b-card-hover: #151924;
      --b-border: rgba(238, 240, 245, 0.08);
      --b-border-subtle: rgba(238, 240, 245, 0.14);
      --b-text: #eef0f5;
      --b-text-secondary: #a3a9b8;
      --b-text-muted: #64748b;
      --b-accent: #38bdf8;
      --b-positive: #4cc38a;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: var(--topbar-bg);
      color: #f8fafc;
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
    }

    /* MASTER TOPBAR CONTROLLER */
    #master-topbar {
      height: 48px;
      background: var(--topbar-bg);
      border-bottom: 1px solid var(--topbar-border);
      padding: 0 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 1000;
    }

    .master-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 15px;
      letter-spacing: -0.01em;
      color: #eef0f5;
    }
    .master-tag {
      font-family: var(--font-mono);
      font-size: 10px;
      color: #38bdf8;
      background: rgba(56, 189, 248, 0.12);
      padding: 2px 6px;
      border-radius: 4px;
    }

    /* Segmented View Switcher */
    .view-switcher {
      display: flex;
      background: #11141c;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 6px;
      padding: 2px;
      gap: 2px;
    }
    .view-btn {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 11px;
      font-weight: 500;
      padding: 4px 12px;
      border-radius: 4px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 120ms var(--ease);
    }
    .view-btn:hover { color: #f8fafc; }
    .view-btn.active {
      background: #1e293b;
      color: #ffffff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.4);
    }
    .view-btn-warp {
      background: #0284c7;
      color: white !important;
      font-weight: 600;
    }
    .view-btn-warp:hover { background: #0369a1; }

    /* Right controls */
    .master-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .persona-select {
      background: #11141c;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #eef0f5;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-qa {
      background: #1a1e28;
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #a3a9b8;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 6px;
      cursor: pointer;
      transition: all 120ms var(--ease);
    }
    .btn-qa:hover { color: #f8fafc; border-color: rgba(255,255,255,0.18); }

    /* STAGE VIEWPORT (FITS 100vh - 48px) */
    #stage {
      width: 100vw;
      height: calc(100vh - 48px);
      display: flex;
      overflow: hidden;
      position: relative;
    }

    /* SPLIT CONTAINER */
    .version-wrapper {
      flex: 1;
      height: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      position: relative;
      transition: width 180ms var(--ease), flex 180ms var(--ease);
    }
    .version-header-label {
      height: 32px;
      padding: 0 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-family: var(--font-mono);
      font-weight: 500;
      border-bottom: 1px solid;
    }

    /* VERSION A STYLES (Classic Modular Console) */
    #version-a-container {
      background: var(--a-bg);
      border-right: 1px solid var(--a-border);
    }
    #version-a-container .version-header-label {
      background: var(--a-sidebar);
      border-color: var(--a-border);
      color: var(--a-text-muted);
    }
    .a-body {
      flex: 1;
      display: flex;
      height: calc(100% - 32px);
      overflow: hidden;
    }
    .a-sidebar {
      width: 140px;
      background: var(--a-sidebar);
      border-right: 1px solid var(--a-border);
      padding: 12px 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .a-nav-item {
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 11px;
      color: var(--a-text-muted);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .a-nav-item.active {
      background: var(--a-card);
      color: #38bdf8;
      font-weight: 600;
    }
    .a-main {
      flex: 1;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow: hidden;
      justify-content: space-between;
    }
    .a-breadcrumb {
      font-size: 11px;
      color: var(--a-text-muted);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .a-card {
      background: var(--a-card);
      border: 1px solid var(--a-border);
      border-radius: 8px;
      padding: 12px;
    }
    .a-card-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--a-text);
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .a-stepper {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      color: var(--a-text-muted);
      margin-top: 6px;
    }
    .a-step-active {
      color: #38bdf8;
      font-weight: 600;
    }
    .a-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      color: var(--a-text-muted);
    }
    .a-table th {
      text-align: left;
      padding: 4px 6px;
      border-bottom: 1px solid var(--a-border);
      font-weight: 500;
      font-family: var(--font-mono);
      font-size: 10px;
    }
    .a-table td {
      padding: 5px 6px;
      border-bottom: 1px solid rgba(255,255,255,0.04);
      color: var(--a-text);
    }
    .a-badge-status {
      background: rgba(56, 189, 248, 0.15);
      color: #38bdf8;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 10px;
    }
    .a-btn {
      background: #0284c7;
      color: white;
      border: none;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 11px;
      cursor: pointer;
      font-weight: 600;
      width: 100%;
      margin-top: 8px;
    }
    .a-btn-outline {
      background: transparent;
      color: var(--a-text-muted);
      border: 1px solid var(--a-border);
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 11px;
      cursor: pointer;
      width: 100%;
      margin-top: 6px;
    }

    /* VERSION B STYLES (Next-Gen Obsidian Velocity Hub) */
    #version-b-container {
      background: var(--b-bg);
    }
    #version-b-container .version-header-label {
      background: #050608;
      border-color: var(--b-border);
      color: var(--b-text-muted);
    }
    .b-body {
      flex: 1;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      overflow: hidden;
      justify-content: space-between;
    }
    .b-command-bar {
      height: 36px;
      background: var(--b-card);
      border: 1px solid var(--b-border);
      border-radius: 8px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--b-text-secondary);
      font-size: 12px;
    }
    .b-keycap {
      background: #1a1e28;
      border: 1px solid rgba(255,255,255,0.1);
      padding: 1px 5px;
      border-radius: 4px;
      font-family: var(--font-mono);
      font-size: 10px;
    }
    .b-metric-ribbon {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .b-metric-card {
      background: var(--b-card);
      border: 1px solid var(--b-border);
      border-radius: 8px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: border-color 120ms var(--ease);
    }
    .b-metric-card:hover { border-color: var(--b-border-subtle); }
    .b-metric-num {
      font-family: var(--font-display);
      font-size: 20px;
      color: var(--b-text);
      line-height: 1.1;
    }
    .b-metric-lbl {
      font-size: 11px;
      color: var(--b-text-muted);
    }
    .b-pill-positive {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--b-positive);
    }
    .b-content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      flex: 1;
      min-height: 0;
    }
    .b-panel {
      background: var(--b-card);
      border: 1px solid var(--b-border);
      border-radius: 8px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .b-panel-title {
      font-family: var(--font-display);
      font-size: 14px;
      color: var(--b-text);
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .b-chart-bars {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      height: 70px;
      margin: 10px 0 6px 0;
    }
    .b-bar {
      flex: 1;
      background: #1a1e28;
      border-radius: 3px;
      transition: height 200ms var(--ease);
    }
    .b-bar.active { background: #38bdf8; }
    .b-btn-primary {
      height: 34px;
      background: #eef0f5;
      color: #07080d;
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.3);
      transition: opacity 120ms var(--ease);
    }
    .b-btn-primary:hover { opacity: 0.92; }

    /* Diagnostic footers */
    .diagnostic-bar {
      height: 24px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 10px;
      border-top: 1px solid;
    }
  </style>
</head>
<body>

  <!-- MASTER COMPARISON TOOLBAR -->
  <header id="master-topbar">
    <div class="master-logo">
      <span>FLAGSMITH WARP</span>
      <span class="master-tag">A/B STUDIO</span>
    </div>

    <!-- Segmented View Switcher -->
    <div class="view-switcher">
      <button id="view-btn-split" class="view-btn active" onclick="switchView('split')">
        <span>◫</span> Side-by-Side (50/50)
      </button>
      <button id="view-btn-a" class="view-btn" onclick="switchView('a')">
        <span>◀</span> Version A Only
      </button>
      <button id="view-btn-b" class="view-btn" onclick="switchView('b')">
        <span>▶</span> Version B Only
      </button>
      <button id="view-btn-warp" class="view-btn view-btn-warp" onclick="launchDraggableWarp()">
        <span>⚡</span> Drag Slider Mirror
      </button>
    </div>

    <!-- Right Controls -->
    <div class="master-right">
      <select id="persona-picker" class="persona-select" onchange="onPersonaSelect(this.value)">
        <option value="enterprise_us">Sarah Connor (Enterprise)</option>
        <option value="free_eu">Lukas Schmidt (Free Tier)</option>
        <option value="beta_pro">Aisha Al-Mansoor (VIP Beta)</option>
      </select>
      <button class="btn-qa" onclick="copyQAPackage()">📸 Copy QA Bundle</button>
    </div>
  </header>

  <!-- STAGE: ZERO-SCROLL COMPARISON VIEWPORT -->
  <div id="stage">

    <!-- VERSION A: CLASSIC MODULAR DASHBOARD CONSOLE -->
    <div id="version-a-container" class="version-wrapper">
      <div class="version-header-label">
        <span style="color: #94a3b8;">VERSION A &bull; CLASSIC MODULAR CONSOLE</span>
        <span style="color: #64748b;">Flag: new_checkout_flow = OFF</span>
      </div>

      <div class="a-body">
        <!-- Compact Sidebar -->
        <div class="a-sidebar">
          <div class="a-nav-item active"><span>▦</span> Pipelines</div>
          <div class="a-nav-item"><span>🚀</span> Deployments</div>
          <div class="a-nav-item"><span>📊</span> Analytics</div>
          <div class="a-nav-item"><span>💳</span> Billing</div>
          <div class="a-nav-item"><span>⚙</span> Settings</div>
        </div>

        <!-- Main Content (Fits Screen) -->
        <div class="a-main">
          <!-- Stepper Card -->
          <div class="a-card">
            <div class="a-breadcrumb">
              <span>acme-corp</span> / <span>core-api</span> / <span style="color: #38bdf8;">prod-east-1</span>
            </div>
            <div class="a-stepper">
              <span class="a-step-active">1. Commit #8f2a9 (passed)</span> &rarr;
              <span class="a-step-active">2. Test Suite (passed)</span> &rarr;
              <span style="color: #e2e8f0; font-weight: 500;">3. Staging Validation</span> &rarr;
              <span>4. Production</span>
            </div>
          </div>

          <!-- Dual Modular Panels -->
          <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 12px; flex: 1;">
            <!-- Left: Classic Table -->
            <div class="a-card" style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div class="a-card-title">
                  <span>Execution History</span>
                  <span class="a-badge-status">4 active</span>
                </div>
                <table class="a-table">
                  <thead>
                    <tr><th>Branch</th><th>Author</th><th>Time</th><th>Result</th></tr>
                  </thead>
                  <tbody>
                    <tr><td>main</td><td>s.connor</td><td>4.2m</td><td style="color:#38bdf8;">Passed</td></tr>
                    <tr><td>feat/api</td><td>l.schmidt</td><td>3.8m</td><td style="color:#38bdf8;">Passed</td></tr>
                    <tr><td>hotfix/db</td><td>d.vader</td><td>2.1m</td><td style="color:#f87171;">Failed</td></tr>
                  </tbody>
                </table>
              </div>
              <button class="a-btn-outline">Download Audit Logs</button>
            </div>

            <!-- Right: Standard Checkout & Billing -->
            <div class="a-card" style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div class="a-card-title">
                  <span>Billing Plan</span>
                  <span style="font-size: 11px; color: #94a3b8;">Monthly</span>
                </div>
                <div style="font-size: 24px; font-weight: 700; color: #f8fafc; margin-bottom: 4px;">
                  $49 <span style="font-size: 11px; color: #94a3b8; font-weight: 400;">/ user / mo</span>
                </div>
                <div style="font-size: 11px; color: #94a3b8; line-height: 1.4;">
                  Standard multi-step invoicing. 4-step manual verification wizard required.
                </div>
              </div>
              <div>
                <button class="a-btn">Continue to Step 2 &rarr;</button>
              </div>
            </div>
          </div>

          <!-- Diagnostic Strip -->
          <div class="diagnostic-bar" style="background: var(--a-sidebar); border-color: var(--a-border); color: var(--a-text-muted);">
            <span>Flagsmith SDK: Active (v2.4.1)</span>
            <span>Latency: 28ms &bull; Cache: Hit</span>
          </div>
        </div>
      </div>
    </div>

    <!-- VERSION B: NEXT-GEN OBSIDIAN VELOCITY HUB -->
    <div id="version-b-container" class="version-wrapper">
      <div class="version-header-label">
        <span style="color: #38bdf8;">VERSION B &bull; NEXT-GEN VELOCITY HUB</span>
        <span style="color: #4cc38a;">Flag: new_checkout_flow = ON &bull; Lift: +34%</span>
      </div>

      <div class="b-body">
        <!-- Minimal Command Bar Search -->
        <div class="b-command-bar">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="color: #38bdf8;">⚡</span>
            <span>Deploy velocity stream</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 11px; color: var(--b-text-muted);">Quick Action</span>
            <span class="b-keycap">&fnof;</span>
            <span class="b-keycap">K</span>
          </div>
        </div>

        <!-- High-Impact Velocity Metric Ribbon -->
        <div class="b-metric-ribbon">
          <div class="b-metric-card">
            <span class="b-metric-num">3.2m</span>
            <span class="b-metric-lbl">Queue Latency</span>
            <span class="b-pill-positive">&uarr; 34% faster</span>
          </div>
          <div class="b-metric-card">
            <span class="b-metric-num">99.98%</span>
            <span class="b-metric-lbl">Success Rate</span>
            <span class="b-pill-positive">Zero rollbacks</span>
          </div>
          <div class="b-metric-card">
            <span class="b-metric-num">$39</span>
            <span class="b-metric-lbl">Annual Rate</span>
            <span style="font-family: var(--font-mono); font-size: 10px; color: #38bdf8;">Save 20%</span>
          </div>
        </div>

        <!-- Two Fluid Cards -->
        <div class="b-content-grid">
          <!-- Live Velocity Pulse -->
          <div class="b-panel">
            <div>
              <div class="b-panel-title">
                <span>Pipeline Pulse</span>
                <span style="font-family: var(--font-mono); font-size: 10px; color: #4cc38a;">Live 1.4s</span>
              </div>
              <div style="font-size: 11px; color: var(--b-text-muted);">Daily frequency distribution</div>
              <div class="b-chart-bars">
                <div class="b-bar" style="height: 35%;"></div>
                <div class="b-bar" style="height: 55%;"></div>
                <div class="b-bar" style="height: 40%;"></div>
                <div class="b-bar" style="height: 75%;"></div>
                <div class="b-bar active" style="height: 95%;"></div>
              </div>
            </div>
            <button class="b-btn-primary" style="background: #1a1e28; color: #eef0f5; border: 1px solid rgba(255,255,255,0.08);">
              Trigger Instant Deploy
            </button>
          </div>

          <!-- Express Checkout & Feature Gate -->
          <div class="b-panel">
            <div>
              <div class="b-panel-title">
                <span>Express Tier</span>
                <span style="font-family: var(--font-mono); font-size: 10px; color: #38bdf8;">Instant</span>
              </div>
              <div style="font-size: 11px; color: var(--b-text-secondary); margin-bottom: 8px;">
                1-Click Biometric Apple Pay / WebAuthn upgrade.
              </div>
              <div style="font-size: 10px; color: var(--b-text-muted); line-height: 1.4;">
                &bull; Unlimited concurrent runners<br>
                &bull; Automated AI PR test synthesis
              </div>
            </div>
            <button class="b-btn-primary">
               Pay $39.00 in 1-Click
            </button>
          </div>
        </div>

        <!-- Diagnostic Strip -->
        <div class="diagnostic-bar" style="background: #050608; border-color: var(--b-border); color: var(--b-text-muted);">
          <span>Bayesian Stats: 96.4% Win Probability</span>
          <span style="color: #4cc38a;">Variant B Outperforming</span>
        </div>
      </div>
    </div>

  </div>

  <!-- Include Flagsmith Warp Runtime Engine -->
  <script src="/warp.js"></script>
  <script>
    // Initialize Flagsmith Warp
    const warp = window.FlagsmithWarp.init({
      onPersonaUpdate: (persona) => {
        const picker = document.getElementById('persona-picker');
        if (picker) picker.value = persona.id;
      }
    });

    // Initial URL Parameter Check for Iframe Mirroring
    const urlParams = new URLSearchParams(window.location.search);
    const variantParam = urlParams.get('__warp_variant');
    if (variantParam === 'A') {
      document.getElementById('master-topbar').style.display = 'none';
      document.getElementById('version-a-container').style.display = 'flex';
      document.getElementById('version-b-container').style.display = 'none';
      document.getElementById('stage').style.height = '100vh';
    } else if (variantParam === 'B') {
      document.getElementById('master-topbar').style.display = 'none';
      document.getElementById('version-a-container').style.display = 'none';
      document.getElementById('version-b-container').style.display = 'flex';
      document.getElementById('stage').style.height = '100vh';
    }

    // View Switching Logic
    function switchView(mode) {
      const btnSplit = document.getElementById('view-btn-split');
      const btnA = document.getElementById('view-btn-a');
      const btnB = document.getElementById('view-btn-b');
      const paneA = document.getElementById('version-a-container');
      const paneB = document.getElementById('version-b-container');

      btnSplit.classList.remove('active');
      btnA.classList.remove('active');
      btnB.classList.remove('active');

      if (mode === 'split') {
        btnSplit.classList.add('active');
        paneA.style.display = 'flex';
        paneB.style.display = 'flex';
        paneA.style.flex = '1';
        paneB.style.flex = '1';
      } else if (mode === 'a') {
        btnA.classList.add('active');
        paneA.style.display = 'flex';
        paneB.style.display = 'none';
        paneA.style.flex = '1';
      } else if (mode === 'b') {
        btnB.classList.add('active');
        paneA.style.display = 'none';
        paneB.style.display = 'flex';
        paneB.style.flex = '1';
      }
    }

    function launchDraggableWarp() {
      warp.launchMirror();
    }

    function onPersonaSelect(id) {
      const found = window.FlagsmithWarp.DEFAULT_PERSONAS.find(p => p.id === id);
      if (found) warp.setPersona(found);
    }

    function copyQAPackage() {
      warp.exportQASnapshot();
    }
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  if (req.url === '/warp.js') {
    const warpJsPath = path.join(__dirname, 'public', 'warp.js');
    if (fs.existsSync(warpJsPath)) {
      res.writeHead(200, { 'Content-Type': 'application/javascript' });
      res.end(fs.readFileSync(warpJsPath));
      return;
    }
  }

  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(HTML_APP);
});

server.listen(PORT, () => {
  console.log(`[DevFlow Zero-Scroll Comparison] Running at http://localhost:${PORT}`);
});
