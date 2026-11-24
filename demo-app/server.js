const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_APP = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevFlow &mdash; Workspace</title>
  <link rel="preconnect" href="https://fonts.cdnfonts.com">
  <link href="https://fonts.cdnfonts.com/css/cal-sans" rel="stylesheet">
  <style>
    :root {
      --bg: #0a0a0a;
      --header-bg: #0e0e0e;
      --card-bg: #141414;
      --card-hover: #191919;
      --input-bg: #181818;
      --border-subtle: #222222;
      --border-hover: #333333;
      --text-main: #f5f5f5;
      --text-muted: #888888;
      --text-subtle: #555555;
      --btn-white: #ffffff;
      --btn-white-text: #0a0a0a;
      --btn-dark: #1b1b1b;
      --btn-dark-border: #2a2a2a;
      --btn-dark-text: #f0f0f0;
      --badge-bg: #1c1c1c;
      --badge-border: #2a2a2a;
      --badge-text: #cccccc;
      --font-display: 'Cal Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background-color: var(--bg);
      color: var(--text-main);
      font-family: var(--font-sans);
      height: 100%;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    /* Top Navigation */
    header {
      height: 52px;
      background: var(--header-bg);
      border-bottom: 1px solid var(--border-subtle);
      padding: 0 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 16px;
      letter-spacing: -0.01em;
      color: var(--text-main);
    }
    .brand-mark {
      width: 14px;
      height: 14px;
      border: 1.5px solid var(--text-main);
      border-radius: 3px;
    }

    .header-user {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
    }
    .plan-chip {
      background: var(--badge-bg);
      border: 1px solid var(--badge-border);
      color: var(--badge-text);
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
    }

    /* Compact Main Container */
    .viewport-shell {
      max-width: 1120px;
      margin: 0 auto;
      padding: 24px 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    /* Streamlined Intro */
    .hero-strip {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .hero-strip h1 {
      font-family: var(--font-display);
      font-size: 26px;
      font-weight: 400;
      letter-spacing: -0.01em;
      color: var(--text-main);
      margin-bottom: 4px;
    }
    .hero-strip p {
      color: var(--text-muted);
      font-size: 13px;
    }
    .edition-tag {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
      background: var(--card-bg);
      border: 1px solid var(--border-subtle);
      padding: 4px 10px;
      border-radius: 4px;
    }

    /* Compact 2-Card Layout */
    .deck-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }
    @media (max-width: 780px) {
      .deck-grid { grid-template-columns: 1fr; }
    }

    /* Standard Card */
    .deck-card {
      background: var(--card-bg);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      transition: border-color 140ms var(--ease), background 140ms var(--ease);
    }
    .deck-card:hover {
      border-color: var(--border-hover);
      background: var(--card-hover);
    }

    .card-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .card-title {
      font-family: var(--font-display);
      font-size: 16px;
      font-weight: 400;
      color: var(--text-main);
    }
    .card-badge {
      font-size: 11px;
      color: var(--text-muted);
      background: #1b1b1b;
      border: 1px solid var(--border-subtle);
      padding: 2px 7px;
      border-radius: 4px;
    }

    /* Pricing section inside card */
    .rate-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 10px;
    }
    .rate-figure {
      font-family: var(--font-display);
      font-size: 32px;
      color: var(--text-main);
      font-feature-settings: 'tnum';
    }
    .rate-cycle {
      color: var(--text-muted);
      font-size: 12px;
    }
    .rate-savings {
      font-size: 11px;
      color: #ffffff;
      background: #222222;
      border: 1px solid #333333;
      padding: 2px 7px;
      border-radius: 4px;
      margin-left: 6px;
    }

    .feature-rows {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 16px;
    }
    .feature-rows li {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .feature-rows li::before {
      content: '—';
      color: var(--text-subtle);
    }

    /* Embedded checkout box */
    .checkout-module {
      background: #0d0d0d;
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .checkout-title {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-main);
    }
    .checkout-desc {
      font-size: 11px;
      color: var(--text-muted);
    }

    .form-preview-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 4px;
    }
    .input-stub {
      background: var(--input-bg);
      border: 1px solid var(--border-subtle);
      border-radius: 4px;
      padding: 5px 8px;
      font-size: 11px;
      color: var(--text-muted);
      font-family: var(--font-mono);
    }

    /* Buttons */
    .btn-solid {
      height: 36px;
      background: var(--btn-white);
      color: var(--btn-white-text);
      border: none;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      padding: 0 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      transition: opacity 120ms;
    }
    .btn-solid:hover { opacity: 0.9; }

    .btn-outline {
      height: 36px;
      background: var(--btn-dark);
      color: var(--btn-dark-text);
      border: 1px solid var(--btn-dark-border);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      padding: 0 14px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      transition: background 120ms;
    }
    .btn-outline:hover { background: #232323; }

    /* Performance & Workflow stats */
    .perf-metrics-box {
      background: #0d0d0d;
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .metric-data-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 12px;
    }
    .metric-label { color: var(--text-muted); }
    .metric-val {
      font-family: var(--font-mono);
      color: var(--text-main);
      font-weight: 500;
    }

    .mini-chart {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      height: 48px;
      padding-top: 8px;
      border-top: 1px solid var(--border-subtle);
    }
    .mini-bar {
      flex: 1;
      background: #252525;
      border-radius: 2px;
      transition: height 200ms;
    }
    .mini-bar.lead {
      background: #ffffff;
    }

    /* Workflow Review block */
    .workflow-block {
      background: #0d0d0d;
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .workflow-heading {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      font-weight: 500;
      color: var(--text-main);
    }
    .workflow-desc {
      font-size: 11px;
      color: var(--text-muted);
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-mark"></div>
      <span>DevFlow</span>
    </div>
    <div class="header-user">
      <span id="nav-user-name" style="color: var(--text-muted);">Member</span>
      <span id="nav-plan-chip" class="plan-chip">Standard Plan</span>
    </div>
  </header>

  <main class="viewport-shell">
    <div class="hero-strip">
      <div>
        <h1 id="hero-title">Developer Workspace</h1>
        <p id="hero-subtitle">Continuous integration runners and deployment workflows.</p>
      </div>
      <div id="edition-badge" class="edition-tag">Standard Edition</div>
    </div>

    <div class="deck-grid">
      <!-- CARD 1: Membership & Checkout -->
      <div class="deck-card" id="card-pricing">
        <div>
          <div class="card-header-row">
            <span class="card-title">Membership & Billing</span>
            <span class="card-badge" id="badge-billing-mode">Monthly</span>
          </div>

          <div id="pricing-slot">
            <!-- Injected by client -->
          </div>
        </div>

        <div id="checkout-slot">
          <!-- Injected by client -->
        </div>
      </div>

      <!-- CARD 2: Workspace & Pipeline Automation -->
      <div class="deck-card" id="card-workflow">
        <div>
          <div class="card-header-row">
            <span class="card-title">Pipeline & Code Review</span>
            <span class="card-badge" id="badge-workflow-mode">Manual Review</span>
          </div>

          <div class="perf-metrics-box" style="margin-bottom: 14px;">
            <div id="metrics-slot">
              <!-- Injected by client -->
            </div>
          </div>
        </div>

        <div id="workflow-slot">
          <!-- Injected by client -->
        </div>
      </div>
    </div>
  </main>

  <script src="/warp.js"></script>
  <script>
    const warp = window.FlagsmithWarp.init({
      onPersonaUpdate: (persona) => {
        updateView(persona);
      },
      onFlagsUpdate: () => {
        updateView(warp.activePersona);
      }
    });

    function updateView(persona) {
      document.getElementById('nav-user-name').textContent = persona.name;
      
      const isEnterprise = persona.traits && persona.traits.tier === 'enterprise';
      
      document.getElementById('nav-plan-chip').textContent = isEnterprise ? 'Enterprise Plan' : 'Standard Plan';
      document.getElementById('edition-badge').textContent = isEnterprise ? 'Enterprise Edition' : 'Standard Edition';
      document.getElementById('hero-title').textContent = isEnterprise ? 'Enterprise Workspace' : 'Developer Workspace';
      document.getElementById('hero-subtitle').textContent = isEnterprise 
        ? 'High-throughput dedicated runners and automated deployment verifications.' 
        : 'Shared community runners and standard pull request workflows.';

      document.getElementById('badge-billing-mode').textContent = warp.getFlag('pricing_display') === 'annual' ? 'Annual Billing' : 'Monthly Billing';
      document.getElementById('badge-workflow-mode').textContent = warp.getFlag('beta_ai_copilot') ? 'Automated Review' : 'Peer Review';

      renderSlots(isEnterprise);
    }

    function renderSlots(isEnterprise) {
      // 1. Pricing Slot
      const pricingVal = warp.getFlag('pricing_display');
      const pricingEl = document.getElementById('pricing-slot');
      if (pricingVal === 'annual') {
        pricingEl.innerHTML = \`
          <div class="rate-row">
            <span class="rate-figure">$39</span>
            <span class="rate-cycle">per user / month</span>
            <span class="rate-savings">Save 20%</span>
          </div>
          <ul class="feature-rows">
            <li>Dedicated build runners with zero queue latency</li>
            <li>Priority infrastructure & guaranteed SLA</li>
          </ul>
        \`;
      } else {
        pricingEl.innerHTML = \`
          <div class="rate-row">
            <span class="rate-figure">$49</span>
            <span class="rate-cycle">per user / month</span>
          </div>
          <ul class="feature-rows">
            <li>Standard shared build runner pool</li>
            <li>Monthly pay-as-you-go subscription</li>
          </ul>
        \`;
      }

      // 2. Checkout Slot
      const checkoutFlag = warp.getFlag('new_checkout_flow');
      const checkoutEl = document.getElementById('checkout-slot');
      if (checkoutFlag) {
        checkoutEl.innerHTML = \`
          <div class="checkout-module">
            <div class="checkout-title">1-Click Express Checkout</div>
            <div class="checkout-desc">Passkey authenticated. Ready for instant activation.</div>
            <button class="btn-solid" style="margin-top: 6px;">Confirm Membership ($39/mo)</button>
          </div>
        \`;
      } else {
        checkoutEl.innerHTML = \`
          <div class="checkout-module">
            <div class="checkout-title">Standard Checkout</div>
            <div class="form-preview-grid">
              <div class="input-stub">org: acme-dev</div>
              <div class="input-stub">vat: required</div>
            </div>
            <button class="btn-outline" style="margin-top: 6px;">Continue to Billing Details &rarr;</button>
          </div>
        \`;
      }

      // 3. Metrics Slot
      const chartFlag = warp.getFlag('v2_analytics_chart');
      const metricsEl = document.getElementById('metrics-slot');
      if (chartFlag === 'interactive_bar') {
        metricsEl.innerHTML = \`
          <div class="metric-data-row">
            <span class="metric-label">Average Queue Time</span>
            <span class="metric-val">1.8 min &bull; Fast</span>
          </div>
          <div class="mini-chart">
            <div class="mini-bar" style="height: 45%;"></div>
            <div class="mini-bar" style="height: 60%;"></div>
            <div class="mini-bar" style="height: 40%;"></div>
            <div class="mini-bar" style="height: 75%;"></div>
            <div class="mini-bar lead" style="height: 95%;"></div>
          </div>
        \`;
      } else {
        metricsEl.innerHTML = \`
          <div class="metric-data-row">
            <span class="metric-label">Average Queue Time</span>
            <span class="metric-val">3.4 min</span>
          </div>
          <div class="metric-data-row" style="margin-top: 6px;">
            <span class="metric-label">Daily Executions</span>
            <span class="metric-val">74 runs completed</span>
          </div>
        \`;
      }

      // 4. Workflow Review Slot
      const aiFlag = warp.getFlag('beta_ai_copilot');
      const workflowEl = document.getElementById('workflow-slot');
      if (aiFlag) {
        workflowEl.innerHTML = \`
          <div class="workflow-block">
            <div class="workflow-heading">
              <span>Automated Verification</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: #a0a0a0;">Ready</span>
            </div>
            <div class="workflow-desc">
              Automatic tests generated. Zero regressions found on current branch.
            </div>
            <button class="btn-solid" style="margin-top: 6px;">Approve & Merge</button>
          </div>
        \`;
      } else {
        workflowEl.innerHTML = \`
          <div class="workflow-block">
            <div class="workflow-heading">
              <span>Peer Review Required</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: #666666;">Pending</span>
            </div>
            <div class="workflow-desc">
              Standard review flow: 2 team member approvals required before merge.
            </div>
            <button class="btn-outline" style="margin-top: 6px;">Request Team Review</button>
          </div>
        \`;
      }
    }

    updateView(warp.activePersona);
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
  console.log(`[DevFlow Streamlined] Running at http://localhost:${PORT}`);
});
