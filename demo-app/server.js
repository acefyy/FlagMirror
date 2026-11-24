const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_APP = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevFlow &mdash; Feature Flag Orchestration</title>
  <link rel="preconnect" href="https://fonts.cdnfonts.com">
  <link href="https://fonts.cdnfonts.com/css/cal-sans" rel="stylesheet">
  <style>
    :root {
      --bg: #090b10;
      --surface-deep: #06070a;
      --card: #0f1219;
      --card-hover: #141722;
      --raised: #181d28;
      --raised-input: #12151f;
      --hairline: rgba(238, 240, 245, 0.08);
      --hairline-hover: rgba(238, 240, 245, 0.16);
      --text-primary: #ededf2;
      --text-secondary: #9aa1b2;
      --text-muted: #6b7385;
      --accent: #38bdf8;
      --accent-muted: rgba(56, 189, 248, 0.12);
      --positive: #4cc38a;
      --positive-muted: rgba(76, 195, 138, 0.12);
      --amber: #f59e0b;
      --amber-muted: rgba(245, 158, 11, 0.12);
      --font-display: 'Cal Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Variant-specific contextual styling */
    body.variant-a {
      --cohort-accent: #94a3b8;
      --cohort-bg-tint: rgba(148, 163, 184, 0.06);
    }
    body.variant-b {
      --cohort-accent: #38bdf8;
      --cohort-bg-tint: rgba(56, 189, 248, 0.08);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--bg);
      color: var(--text-primary);
      font-family: var(--font-sans);
      min-height: 100vh;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Cohort Mode Banner */
    .cohort-strip {
      height: 32px;
      background: var(--surface-deep);
      border-bottom: 1px solid var(--hairline);
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-family: var(--font-mono);
      color: var(--text-muted);
    }
    .cohort-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 2px 8px;
      border-radius: 4px;
      font-weight: 500;
    }
    .cohort-a-badge {
      background: rgba(148, 163, 184, 0.12);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }
    .cohort-b-badge {
      background: rgba(56, 189, 248, 0.12);
      color: #7dd3fc;
      border: 1px solid rgba(56, 189, 248, 0.25);
    }

    /* Header */
    header {
      height: 56px;
      background: var(--surface-deep);
      border-bottom: 1px solid var(--hairline);
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 17px;
      letter-spacing: -0.01em;
      color: var(--text-primary);
    }
    .brand-mark {
      width: 18px;
      height: 18px;
      border: 1.5px solid var(--accent);
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .brand-mark::after {
      content: '';
      width: 6px;
      height: 6px;
      background: var(--accent);
      border-radius: 1px;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
    }
    .user-tag {
      background: var(--raised);
      border: 1px solid var(--hairline);
      padding: 4px 10px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .status-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--positive);
    }
    .role-badge {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--accent);
      background: var(--accent-muted);
      padding: 2px 6px;
      border-radius: 4px;
    }

    /* Main Container */
    .container {
      max-width: 1160px;
      margin: 0 auto;
      padding: 36px 24px 64px 24px;
    }

    /* Hero */
    .hero {
      margin-bottom: 36px;
    }
    .hero-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
      margin-bottom: 8px;
    }
    .hero-meta span.active-tag {
      color: var(--accent);
    }
    .hero h1 {
      font-family: var(--font-display);
      font-size: 38px;
      line-height: 1.15;
      letter-spacing: -0.02em;
      font-weight: 400;
      color: var(--text-primary);
      margin-bottom: 8px;
    }
    .hero p {
      color: var(--text-secondary);
      font-size: 15px;
      max-width: 640px;
      line-height: 1.5;
    }

    /* Grid */
    .grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }
    @media (max-width: 820px) {
      .grid { grid-template-columns: 1fr; }
      .hero h1 { font-size: 28px; }
    }

    /* Cards */
    .card {
      background: var(--card);
      border: 1px solid var(--hairline);
      border-radius: 12px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 290px;
      transition: border-color 140ms var(--ease), background 140ms var(--ease);
      position: relative;
    }
    .card:hover {
      border-color: var(--hairline-hover);
      background: var(--card-hover);
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 6px;
    }
    .card-title {
      font-family: var(--font-display);
      font-size: 17px;
      color: var(--text-primary);
      letter-spacing: -0.01em;
    }
    .card-flag-key {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--text-muted);
      background: var(--surface-deep);
      border: 1px solid var(--hairline);
      padding: 2px 6px;
      border-radius: 4px;
    }
    .card-desc {
      color: var(--text-secondary);
      font-size: 13px;
      line-height: 1.45;
      margin-bottom: 18px;
    }

    /* Price styling */
    .price-block {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 6px;
    }
    .price-number {
      font-family: var(--font-display);
      font-size: 34px;
      font-weight: 400;
      color: var(--text-primary);
      font-feature-settings: 'tnum';
    }
    .price-unit {
      color: var(--text-muted);
      font-size: 13px;
    }
    .price-pill {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--positive);
      background: var(--positive-muted);
      padding: 2px 6px;
      border-radius: 4px;
      margin-left: 6px;
    }
    .features-list {
      list-style: none;
      font-size: 12px;
      color: var(--text-secondary);
      margin-bottom: 18px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .features-list li {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .features-list li::before {
      content: '✔';
      font-size: 10px;
      color: var(--positive);
    }
    .features-list.baseline li::before {
      content: '•';
      color: var(--text-muted);
      font-size: 12px;
    }

    /* Buttons */
    .btn-primary {
      height: 38px;
      background: var(--text-primary);
      color: var(--surface-deep);
      border: none;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      padding: 0 14px;
      cursor: pointer;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: opacity 120ms var(--ease);
    }
    .btn-primary:hover { opacity: 0.92; }

    .btn-secondary {
      height: 38px;
      background: var(--raised);
      color: var(--text-primary);
      border: 1px solid var(--hairline);
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      padding: 0 14px;
      cursor: pointer;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
      transition: background 120ms var(--ease);
    }
    .btn-secondary:hover { background: #222736; }

    /* Flow Preview Container */
    .flow-preview {
      background: var(--surface-deep);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 14px;
      margin-bottom: 16px;
    }
    .flow-steps {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 11px;
      color: var(--text-muted);
      font-family: var(--font-mono);
    }
    .flow-step-active {
      color: var(--accent);
      font-weight: 600;
    }

    .form-row-preview {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 12px;
    }
    .form-input-mock {
      background: var(--raised-input);
      border: 1px solid var(--hairline);
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 11px;
      color: var(--text-muted);
      font-family: var(--font-mono);
    }

    /* Chart Block */
    .chart-box {
      background: var(--surface-deep);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 16px;
      height: 135px;
      display: flex;
      align-items: flex-end;
      gap: 12px;
      justify-content: space-between;
      margin-bottom: 14px;
    }
    .bar-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      height: 100%;
      justify-content: flex-end;
    }
    .bar-line {
      width: 100%;
      background: var(--raised);
      border-radius: 3px;
      transition: height 240ms var(--ease);
    }
    .bar-line.highlight {
      background: var(--accent);
    }
    .bar-lbl {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--text-muted);
    }

    /* Metadata row */
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: var(--text-muted);
    }
    .meta-val {
      font-family: var(--font-mono);
      color: var(--text-secondary);
    }
  </style>
</head>
<body>
  <!-- Cohort Context Strip -->
  <div class="cohort-strip">
    <div style="display: flex; align-items: center; gap: 8px;">
      <span id="strip-cohort-badge" class="cohort-badge cohort-a-badge">Baseline &bull; Standard</span>
      <span id="strip-cohort-desc">Showing default community tier configurations</span>
    </div>
    <div style="display: flex; align-items: center; gap: 14px;">
      <span>Cohort: <strong id="strip-cohort-name" style="color: var(--text-secondary); font-weight: 500;">Default</strong></span>
      <span>Region: <strong id="strip-cohort-region" style="color: var(--text-secondary); font-weight: 500;">Global</strong></span>
    </div>
  </div>

  <header>
    <div class="brand">
      <div class="brand-mark"></div>
      <span>DevFlow</span>
    </div>
    <div class="user-profile">
      <div class="user-tag">
        <span class="status-dot"></span>
        <span id="nav-user-name" style="color: var(--text-primary);">Member</span>
        <span id="nav-user-tier" class="role-badge">COMMUNITY</span>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="hero">
      <div class="hero-meta">
        <span class="status-dot"></span>
        <span class="active-tag">ORCHESTRATION PIPELINE</span>
        &bull;
        <span id="hero-env-label">FLAGS EVALUATED VIA FLAGSMITH RUNTIME</span>
      </div>
      <h1 id="hero-headline">Continuous deployment infrastructure</h1>
      <p id="hero-subtext">Automated canary routing, remote configurations, and multivariate experimentation powered by Flagsmith.</p>
    </div>

    <div class="grid">
      <!-- 1. PRICING EXPERIMENT -->
      <div class="card" id="card-pricing">
        <div>
          <div class="card-top">
            <h2 class="card-title">Subscription tier</h2>
            <span class="card-flag-key">pricing_display</span>
          </div>
          <p class="card-desc">Multivariate experiment evaluating annual commitment versus monthly billing conversion.</p>
          <div id="pricing-render-area"></div>
        </div>
      </div>

      <!-- 2. CHECKOUT FLOW -->
      <div class="card" id="card-checkout">
        <div>
          <div class="card-top">
            <h2 class="card-title">Checkout checkout path</h2>
            <span class="card-flag-key">new_checkout_flow</span>
          </div>
          <p class="card-desc">Evaluating friction reduction between express authentication and standard form inputs.</p>
          <div id="checkout-render-area"></div>
        </div>
      </div>

      <!-- 3. VELOCITY ANALYTICS -->
      <div class="card" id="card-analytics">
        <div>
          <div class="card-top">
            <h2 class="card-title">Pipeline duration</h2>
            <span class="card-flag-key">v2_analytics_chart</span>
          </div>
          <p class="card-desc">Distribution of deployment queue latency across active runner nodes.</p>
          <div id="analytics-render-area"></div>
        </div>
      </div>

      <!-- 4. COPILOT FEATURE GATE -->
      <div class="card" id="card-copilot">
        <div>
          <div class="card-top">
            <h2 class="card-title">Automated PR reviewer</h2>
            <span class="card-flag-key">beta_ai_copilot</span>
          </div>
          <p class="card-desc">Synthetic test coverage analysis and automated rollback checks on opened pull requests.</p>
          <div id="ai-copilot-render-area"></div>
        </div>
      </div>
    </div>
  </main>

  <script src="/warp.js"></script>
  <script>
    const warp = window.FlagsmithWarp.init({
      onPersonaUpdate: (persona) => {
        updateNavbar(persona);
        renderApp();
      },
      onFlagsUpdate: () => {
        renderApp();
      }
    });

    function updateNavbar(persona) {
      document.getElementById('nav-user-name').textContent = persona.name;
      const tierEl = document.getElementById('nav-user-tier');
      const tier = (persona.traits.tier || 'USER').toUpperCase();
      tierEl.textContent = tier;

      // Update Cohort Context Strip
      const badgeEl = document.getElementById('strip-cohort-badge');
      const descEl = document.getElementById('strip-cohort-desc');
      const nameEl = document.getElementById('strip-cohort-name');
      const regEl = document.getElementById('strip-cohort-region');

      if (persona.traits.tier === 'enterprise') {
        document.body.className = 'variant-b';
        badgeEl.className = 'cohort-badge cohort-b-badge';
        badgeEl.innerHTML = '&bull; Experiment Cohort (v2.1)';
        descEl.textContent = 'Active Flagsmith A/B test: Express Checkout + Annual billing';
        nameEl.textContent = 'Enterprise US';
        regEl.textContent = 'us-east-1';
      } else {
        document.body.className = 'variant-a';
        badgeEl.className = 'cohort-badge cohort-a-badge';
        badgeEl.innerHTML = '&bull; Baseline Cohort (v1.0)';
        descEl.textContent = 'Control group: Standard 3-step form + Monthly billing';
        nameEl.textContent = 'Free Community EU';
        regEl.textContent = 'eu-central-1';
      }
    }

    function renderApp() {
      // 1. Pricing Card
      const pricingVal = warp.getFlag('pricing_display');
      const pricingEl = document.getElementById('pricing-render-area');
      if (pricingVal === 'annual') {
        pricingEl.innerHTML = \`
          <div class="price-block">
            <span class="price-number">$39</span>
            <span class="price-unit">per seat / month</span>
            <span class="price-pill">Annual commitment &bull; save $120/yr</span>
          </div>
          <ul class="features-list">
            <li>Dedicated autoscaling build clusters</li>
            <li>99.9% uptime SLA with priority routing</li>
            <li>Immutable audit logs & compliance exporter</li>
          </ul>
          <button class="btn-primary">Update to Annual Plan</button>
        \`;
      } else {
        pricingEl.innerHTML = \`
          <div class="price-block">
            <span class="price-number">$49</span>
            <span class="price-unit">per seat / month</span>
          </div>
          <ul class="features-list baseline">
            <li>3 shared community build runners</li>
            <li>Standard queue priority & public docs support</li>
            <li>Flexible pay-as-you-go monthly invoicing</li>
          </ul>
          <button class="btn-secondary">Subscribe monthly &rarr;</button>
        \`;
      }

      // 2. Checkout Card
      const checkoutFlag = warp.getFlag('new_checkout_flow');
      const checkoutEl = document.getElementById('checkout-render-area');
      if (checkoutFlag) {
        checkoutEl.innerHTML = \`
          <div class="flow-preview">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 500; color: var(--accent);">Biometric express checkout</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: var(--positive);">Pre-verified</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">
              Passkey authentication verified for Sarah Connor (sarah_corp_us_9942).
            </div>
            <button class="btn-primary">Authorize $39.00 with 1-Click</button>
          </div>
        \`;
      } else {
        checkoutEl.innerHTML = \`
          <div class="flow-preview">
            <div class="flow-steps">
              <span class="flow-step-active">1. Account</span> &rsaquo;
              <span>2. Billing details</span> &rsaquo;
              <span>3. Verification</span>
            </div>
            <div class="form-row-preview">
              <div class="form-input-mock">org: acme-corp</div>
              <div class="form-input-mock">vat: DE-948102</div>
            </div>
            <button class="btn-secondary">Proceed to billing address &rarr;</button>
          </div>
        \`;
      }

      // 3. Analytics Card
      const chartFlag = warp.getFlag('v2_analytics_chart');
      const analyticsEl = document.getElementById('analytics-render-area');
      if (chartFlag === 'interactive_bar') {
        analyticsEl.innerHTML = \`
          <div class="chart-box">
            <div class="bar-col"><div class="bar-line" style="height: 38%;"></div><span class="bar-lbl">Mon</span></div>
            <div class="bar-col"><div class="bar-line" style="height: 52%;"></div><span class="bar-lbl">Tue</span></div>
            <div class="bar-col"><div class="bar-line" style="height: 44%;"></div><span class="bar-lbl">Wed</span></div>
            <div class="bar-col"><div class="bar-line" style="height: 68%;"></div><span class="bar-lbl">Thu</span></div>
            <div class="bar-col"><div class="bar-line highlight" style="height: 94%;"></div><span class="bar-lbl" style="color: var(--accent);">Fri</span></div>
          </div>
          <div class="meta-row">
            <span>Peak queue latency: <strong class="meta-val">1.8m</strong></span>
            <span>Throughput: <strong class="meta-val" style="color: var(--positive);">+42%</strong></span>
          </div>
        \`;
      } else {
        analyticsEl.innerHTML = \`
          <div class="chart-box" style="align-items: center; justify-content: center; font-size: 13px; color: var(--text-muted);">
            74 pipeline runs completed in the last 24 hours
          </div>
          <div class="meta-row">
            <span>Average queue latency: <strong class="meta-val">3.4m</strong></span>
            <span>Runner status: <strong class="meta-val">Normal</strong></span>
          </div>
        \`;
      }

      // 4. Copilot Card
      const aiFlag = warp.getFlag('beta_ai_copilot');
      const aiEl = document.getElementById('ai-copilot-render-area');
      if (aiFlag) {
        aiEl.innerHTML = \`
          <div class="flow-preview">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 500; color: var(--accent);">Synthetic test analyzer active</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: var(--positive);">v1.4.2</span>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 14px;">
              2 integration tests synthesized for payment webhook handler. Zero regressions detected.
            </div>
            <button class="btn-primary">Inspect & Merge Branch</button>
          </div>
        \`;
      } else {
        aiEl.innerHTML = \`
          <div class="flow-preview">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 500;">Manual peer review checklist</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: var(--text-muted);">Standard</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">
              Requires 2 peer approvals and green CI linter before staging promotion.
            </div>
            <button class="btn-secondary">Request peer review &rarr;</button>
          </div>
        \`;
      }
    }

    renderApp();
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
  console.log(`[DevFlow Enhanced] Running at http://localhost:${PORT}`);
});
