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
      --bg: #0b0d14;
      --surface-deep: #07080d;
      --card: #11141c;
      --raised: #1a1e28;
      --hairline: rgba(238, 240, 245, 0.08);
      --hairline-hover: rgba(238, 240, 245, 0.16);
      --text-primary: #eef0f5;
      --text-secondary: #a3a9b8;
      --text-muted: #7a8296;
      --accent: #38bdf8;
      --accent-muted: rgba(56, 189, 248, 0.12);
      --positive: #4cc38a;
      --positive-muted: rgba(76, 195, 138, 0.12);
      --font-display: 'Cal Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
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

    /* Navigation */
    header {
      height: 56px;
      background: var(--surface-deep);
      border-bottom: 1px solid var(--hairline);
      padding: 0 32px;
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
      position: relative;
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
      gap: 12px;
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
      max-width: 1200px;
      margin: 0 auto;
      padding: 48px 32px 80px 32px;
    }

    /* Hero */
    .hero {
      margin-bottom: 48px;
    }

    .hero-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--text-muted);
      margin-bottom: 12px;
    }

    .hero-meta span {
      color: var(--accent);
    }

    .hero h1 {
      font-family: var(--font-display);
      font-size: 44px;
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-weight: 400;
      color: var(--text-primary);
      margin-bottom: 12px;
    }

    .hero p {
      color: var(--text-secondary);
      font-size: 16px;
      max-width: 620px;
      line-height: 1.6;
    }

    /* Grid */
    .grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }

    @media (max-width: 860px) {
      .grid { grid-template-columns: 1fr; }
      .hero h1 { font-size: 32px; }
    }

    /* Card */
    .card {
      background: var(--card);
      border: 1px solid var(--hairline);
      border-radius: 12px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 280px;
      transition: border-color 140ms var(--ease);
    }
    .card:hover {
      border-color: var(--hairline-hover);
    }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 8px;
    }

    .card-title {
      font-family: var(--font-display);
      font-size: 18px;
      color: var(--text-primary);
      letter-spacing: -0.01em;
    }

    .card-flag-key {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
    }

    .card-desc {
      color: var(--text-secondary);
      font-size: 13px;
      line-height: 1.5;
      margin-bottom: 24px;
    }

    /* Pricing Component */
    .price-block {
      display: flex;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 8px;
    }

    .price-number {
      font-family: var(--font-display);
      font-size: 36px;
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
      font-size: 11px;
      color: var(--positive);
      background: var(--positive-muted);
      padding: 2px 8px;
      border-radius: 4px;
      margin-left: 8px;
    }

    .price-terms {
      font-size: 12px;
      color: var(--text-secondary);
      margin-bottom: 20px;
    }

    /* Buttons */
    .btn-primary {
      height: 40px;
      background: var(--text-primary);
      color: var(--bg);
      border: none;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      padding: 0 16px;
      cursor: pointer;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: opacity 120ms var(--ease);
    }
    .btn-primary:hover { opacity: 0.9; }

    .btn-secondary {
      height: 40px;
      background: var(--raised);
      color: var(--text-primary);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
      padding: 0 16px;
      cursor: pointer;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
      transition: background 120ms var(--ease), border-color 120ms var(--ease);
    }
    .btn-secondary:hover {
      background: #232836;
      border-color: var(--hairline-hover);
    }

    /* Checkout Flow Box */
    .checkout-preview {
      background: var(--surface-deep);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
    }

    .flow-steps {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
      font-size: 12px;
      color: var(--text-muted);
    }

    .flow-step-active {
      color: var(--accent);
      font-weight: 500;
    }

    /* Chart */
    .chart-box {
      background: var(--surface-deep);
      border: 1px solid var(--hairline);
      border-radius: 8px;
      padding: 20px;
      height: 140px;
      display: flex;
      align-items: flex-end;
      gap: 16px;
      justify-content: space-between;
      margin-bottom: 16px;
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

    /* Meta text */
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--text-muted);
    }
    .meta-val {
      font-family: var(--font-mono);
      color: var(--text-secondary);
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-mark"></div>
      <span>DevFlow</span>
    </div>
    <div class="user-profile">
      <div class="user-tag">
        <span class="status-dot"></span>
        <span id="nav-user-name" style="color: var(--text-primary);">Sarah Connor</span>
        <span id="nav-user-tier" class="role-badge">ENTERPRISE</span>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="hero">
      <div class="hero-meta">
        <span class="status-dot"></span>
        <span>FLAGSMITH RUNTIME</span>
        &bull;
        <span style="color: var(--text-muted);">ENVIRONMENT: PRODUCTION-US</span>
      </div>
      <h1>Continuous deployment infrastructure</h1>
      <p>Automated canary routing, remote configurations, and multivariate experimentation powered by Flagsmith.</p>
    </div>

    <div class="grid">
      <!-- 1. PRICING EXPERIMENT -->
      <div class="card">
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
      <div class="card">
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
      <div class="card">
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
      <div class="card">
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
    }

    function renderApp() {
      // 1. Pricing
      const pricingVal = warp.getFlag('pricing_display');
      const pricingEl = document.getElementById('pricing-render-area');
      if (pricingVal === 'annual') {
        pricingEl.innerHTML = \`
          <div class="price-block">
            <span class="price-number">$39</span>
            <span class="price-unit">per user / month</span>
            <span class="price-pill">Annual billing &bull; save 20%</span>
          </div>
          <div class="price-terms">Includes dedicated runners, audit retention, and 99.9% uptime SLA</div>
          <button class="btn-primary">Update subscription</button>
        \`;
      } else {
        pricingEl.innerHTML = \`
          <div class="price-block">
            <span class="price-number">$49</span>
            <span class="price-unit">per user / month</span>
          </div>
          <div class="price-terms">Standard monthly subscription with 14-day cancellation window</div>
          <button class="btn-secondary">Subscribe monthly</button>
        \`;
      }

      // 2. Checkout
      const checkoutFlag = warp.getFlag('new_checkout_flow');
      const checkoutEl = document.getElementById('checkout-render-area');
      if (checkoutFlag) {
        checkoutEl.innerHTML = \`
          <div class="checkout-preview">
            <div style="font-size: 13px; font-weight: 500; margin-bottom: 4px;">Express authentication</div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">Verified credentials detected via Apple Pay and WebAuthn.</div>
            <button class="btn-primary">Authorize $39.00 payment</button>
          </div>
        \`;
      } else {
        checkoutEl.innerHTML = \`
          <div class="checkout-preview">
            <div class="flow-steps">
              <span class="flow-step-active">1. Account</span> &rsaquo;
              <span>2. Billing</span> &rsaquo;
              <span>3. Verification</span>
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">Standard billing address and VAT verification required.</div>
            <button class="btn-secondary">Continue to billing &rarr;</button>
          </div>
        \`;
      }

      // 3. Analytics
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
            <span>Peak queue time</span>
            <span class="meta-val">1.8m (Friday 14:00)</span>
          </div>
        \`;
      } else {
        analyticsEl.innerHTML = \`
          <div class="chart-box" style="align-items: center; justify-content: center; font-size: 13px; color: var(--text-muted);">
            74 pipeline runs completed in the last 24 hours
          </div>
          <div class="meta-row">
            <span>Average duration</span>
            <span class="meta-val">3.4m</span>
          </div>
        \`;
      }

      // 4. Copilot Feature Gate
      const aiFlag = warp.getFlag('beta_ai_copilot');
      const aiEl = document.getElementById('ai-copilot-render-area');
      if (aiFlag) {
        aiEl.innerHTML = \`
          <div class="checkout-preview">
            <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
              <span style="font-size: 13px; font-weight: 500;">Automated reviewer active</span>
              <span style="font-family: var(--font-mono); font-size: 10px; color: var(--positive);">v1.4.2</span>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 16px;">
              Analyzing branch divergence against main. 2 integration tests suggested for payment webhook.
            </div>
            <button class="btn-primary">Inspect test suite</button>
          </div>
        \`;
      } else {
        aiEl.innerHTML = \`
          <div class="checkout-preview" style="opacity: 0.65;">
            <div style="font-size: 13px; font-weight: 500; margin-bottom: 4px;">Enterprise feature gated</div>
            <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">Available to Enterprise plan members and beta cohort.</div>
            <button class="btn-secondary">Request cohort access</button>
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
  console.log(`[DevFlow Unslopped] Running at http://localhost:${PORT}`);
});
