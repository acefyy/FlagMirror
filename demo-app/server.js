const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_APP = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevFlow Cloud - Next-Gen CI/CD Platform (Powered by Flagsmith)</title>
  <style>
    :root {
      --bg: #090d16;
      --card-bg: #0f172a;
      --border: #1e293b;
      --primary: #38bdf8;
      --accent: #10b981;
      --purple: #8b5cf6;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background-color: var(--bg); color: var(--text); min-height: 100vh; overflow-x: hidden; }

    header {
      background: rgba(2, 6, 23, 0.8);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 1rem 2.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .logo { font-size: 1.25rem; font-weight: 800; color: #f8fafc; display: flex; align-items: center; gap: 0.6rem; letter-spacing: -0.02em; }
    .logo span { color: var(--primary); }

    .user-pill {
      background: #1e293b;
      border: 1px solid #334155;
      padding: 0.4rem 0.9rem;
      border-radius: 9999px;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .badge-tier {
      padding: 0.2rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
    }

    .container { max-width: 1200px; margin: 0 auto; padding: 3rem 2rem; }

    /* Hero */
    .hero { text-align: center; margin-bottom: 3.5rem; }
    .hero-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      color: #38bdf8;
      padding: 0.3rem 0.9rem;
      border-radius: 9999px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .hero h1 { font-size: 2.75rem; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 1rem; }
    .hero p { color: var(--muted); font-size: 1.15rem; max-width: 650px; margin: 0 auto; line-height: 1.6; }

    /* Grid */
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 2rem; margin-bottom: 3rem; }
    .card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; display: flex; flex-direction: column; justify-content: space-between; position: relative; transition: border-color 0.2s; }
    .card:hover { border-color: #334155; }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem; }
    .card-title { font-size: 1.2rem; font-weight: 700; color: #f8fafc; }
    .card-flag-badge { font-size: 0.75rem; font-family: monospace; background: rgba(56, 189, 248, 0.15); color: #7dd3fc; padding: 0.2rem 0.5rem; border-radius: 6px; }

    /* Pricing Component */
    .price-value { font-size: 2.75rem; font-weight: 800; color: #f8fafc; margin: 0.8rem 0; display: flex; align-items: baseline; gap: 0.3rem; }
    .price-period { font-size: 1rem; color: var(--muted); font-weight: 500; }
    .discount-pill { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700; margin-left: 0.5rem; }

    .btn-action {
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
      color: white;
      border: none;
      padding: 0.85rem 1.5rem;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      width: 100%;
      box-shadow: 0 4px 14px rgba(2, 132, 199, 0.4);
      margin-top: 1.5rem;
      transition: opacity 0.15s;
    }
    .btn-action:hover { opacity: 0.92; }

    .btn-legacy {
      background: #1e293b;
      color: #cbd5e1;
      border: 1px solid #334155;
      padding: 0.85rem 1.5rem;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      text-align: center;
      width: 100%;
      margin-top: 1.5rem;
    }

    /* Checkout Flow */
    .checkout-flow-box { background: #090d16; border: 1px solid #1e293b; border-radius: 12px; padding: 1.25rem; margin-top: 1rem; }
    .step-indicator { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--muted); margin-bottom: 0.8rem; }
    .step-active { color: #38bdf8; font-weight: 700; }

    /* Chart Simulation */
    .chart-container { background: #090d16; border-radius: 12px; padding: 1.5rem; height: 180px; display: flex; align-items: flex-end; gap: 12px; justify-content: center; margin-top: 1rem; }
    .chart-bar { flex: 1; background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%); border-radius: 6px 6px 0 0; transition: height 0.5s ease; min-width: 24px; position: relative; }
    .chart-bar span { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 10px; color: var(--muted); }

    /* AI Copilot Card */
    .ai-box { background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(30, 41, 59, 0.4) 100%); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 12px; padding: 1.25rem; margin-top: 1rem; }
    .ai-badge { display: inline-flex; align-items: center; gap: 6px; background: rgba(139, 92, 246, 0.2); color: #c084fc; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700; }
  </style>
</head>
<body>
  <header>
    <div class="logo">
      <span>⚡</span> DevFlow Cloud
    </div>
    <div style="display: flex; align-items: center; gap: 1rem;">
      <div class="user-pill">
        <span id="nav-user-avatar">👩‍💼</span>
        <span id="nav-user-name" style="font-weight: 600;">Sarah Connor</span>
        <span id="nav-user-tier" class="badge-tier" style="background: rgba(16, 185, 129, 0.2); color: #34d399;">ENTERPRISE</span>
      </div>
    </div>
  </header>

  <div class="container">
    <div class="hero">
      <div class="hero-tag">
        <span>🚩 Flagsmith Experimentation & Remote Config Live</span>
      </div>
      <h1>Intelligent CI/CD & Deployments</h1>
      <p>Continuous integration and automated rollouts powered by open-source Flagsmith feature flags and Bayesian experimentation.</p>
    </div>

    <div class="grid">
      <!-- 1. PRICING EXPERIMENT CARD -->
      <div class="card">
        <div>
          <div class="card-header">
            <span class="card-title">Billing & Subscription</span>
            <span class="card-flag-badge">flag: pricing_display</span>
          </div>
          <p style="color: var(--muted); font-size: 0.9rem;">
            Multivariate A/B experiment comparing Monthly vs Annual discounted conversion.
          </p>

          <div id="pricing-render-area">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>

      <!-- 2. CHECKOUT FLOW COMPONENT -->
      <div class="card">
        <div>
          <div class="card-header">
            <span class="card-title">Checkout Experience</span>
            <span class="card-flag-badge">flag: new_checkout_flow</span>
          </div>
          <p style="color: var(--muted); font-size: 0.9rem;">
            Testing 1-Click Instant Apple Pay vs 4-Step Legacy Checkout wizard.
          </p>

          <div id="checkout-render-area">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>

      <!-- 3. REALTIME REVENUE ANALYTICS -->
      <div class="card">
        <div>
          <div class="card-header">
            <span class="card-title">Live Pipeline Velocity</span>
            <span class="card-flag-badge">flag: v2_analytics_chart</span>
          </div>
          <p style="color: var(--muted); font-size: 0.9rem;">
            A/B test: Interactive Bar Chart vs Sparkline conversion metrics.
          </p>

          <div id="analytics-render-area">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>

      <!-- 4. AI COPILOT FEATURE GATE -->
      <div class="card">
        <div>
          <div class="card-header">
            <span class="card-title">AI Pull Request Copilot</span>
            <span class="card-flag-badge">flag: beta_ai_copilot</span>
          </div>
          <p style="color: var(--muted); font-size: 0.9rem;">
            Autonomous code review and PR test synthesis for enterprise teams.
          </p>

          <div id="ai-copilot-render-area">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Include Flagsmith Warp Client Engine -->
  <script src="/warp.js"></script>
  <script>
    // Initialize Flagsmith Warp Studio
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
      document.getElementById('nav-user-avatar').textContent = persona.avatar;
      document.getElementById('nav-user-name').textContent = persona.name;
      const tierEl = document.getElementById('nav-user-tier');
      tierEl.textContent = (persona.traits.tier || 'USER').toUpperCase();
      if (persona.traits.tier === 'enterprise') {
        tierEl.style.background = 'rgba(16, 185, 129, 0.2)';
        tierEl.style.color = '#34d399';
      } else if (persona.traits.tier === 'pro') {
        tierEl.style.background = 'rgba(139, 92, 246, 0.2)';
        tierEl.style.color = '#c084fc';
      } else {
        tierEl.style.background = 'rgba(100, 116, 139, 0.2)';
        tierEl.style.color = '#94a3b8';
      }
    }

    function renderApp() {
      // 1. Pricing Section
      const pricingVal = warp.getFlag('pricing_display');
      const pricingEl = document.getElementById('pricing-render-area');
      if (pricingVal === 'annual') {
        pricingEl.innerHTML = \`
          <div class="price-value">
            $39 <span class="price-period">/ user / mo</span>
            <span class="discount-pill">SAVE 20% (Annual)</span>
          </div>
          <p style="color: #34d399; font-size: 0.85rem; font-weight: 600;">✔ Includes unlimited build minutes & SLA</p>
          <button class="btn-action">Upgrade to Annual Pro</button>
        \`;
      } else {
        pricingEl.innerHTML = \`
          <div class="price-value">
            $49 <span class="price-period">/ user / mo</span>
          </div>
          <p style="color: var(--muted); font-size: 0.85rem;">Standard monthly billing (no commitment)</p>
          <button class="btn-legacy">Subscribe Monthly</button>
        \`;
      }

      // 2. Checkout Section
      const checkoutFlag = warp.getFlag('new_checkout_flow');
      const checkoutEl = document.getElementById('checkout-render-area');
      if (checkoutFlag) {
        checkoutEl.innerHTML = \`
          <div class="checkout-flow-box" style="border: 1px solid rgba(56, 189, 248, 0.4);">
            <div style="color: #38bdf8; font-weight: 700; font-size: 0.95rem; margin-bottom: 0.4rem;">
              ⚡ 1-Click Instant Express Checkout
            </div>
            <p style="color: var(--muted); font-size: 0.8rem; margin-bottom: 1rem;">
              Biometric Apple Pay / Google Pay authentication enabled.
            </p>
            <button class="btn-action" style="background: #0ea5e9;"> Pay $39.00 in One-Click</button>
          </div>
        \`;
      } else {
        checkoutEl.innerHTML = \`
          <div class="checkout-flow-box">
            <div class="step-indicator">
              <span class="step-active">1. Billing</span>
              <span>2. Shipping</span>
              <span>3. Review</span>
              <span>4. Pay</span>
            </div>
            <p style="color: var(--muted); font-size: 0.8rem; margin-bottom: 0.8rem;">
              Legacy multi-step checkout form required.
            </p>
            <button class="btn-legacy">Proceed to Step 2: Shipping →</button>
          </div>
        \`;
      }

      // 3. Analytics Section
      const chartFlag = warp.getFlag('v2_analytics_chart');
      const analyticsEl = document.getElementById('analytics-render-area');
      if (chartFlag === 'interactive_bar') {
        analyticsEl.innerHTML = \`
          <div class="chart-container">
            <div class="chart-bar" style="height: 45%;"><span>45m</span></div>
            <div class="chart-bar" style="height: 70%;"><span>70m</span></div>
            <div class="chart-bar" style="height: 90%; background: linear-gradient(180deg, #10b981 0%, #059669 100%);"><span>92m</span></div>
            <div class="chart-bar" style="height: 60%;"><span>60m</span></div>
            <div class="chart-bar" style="height: 85%;"><span>85m</span></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #10b981; margin-top: 0.6rem; font-weight: 600;">
            <span>Interactive Bar Chart Active</span>
            <span>+34% Team Velocity</span>
          </div>
        \`;
      } else {
        analyticsEl.innerHTML = \`
          <div class="chart-container" style="align-items: center; color: var(--muted); font-size: 0.9rem;">
            📈 Sparkline View: 124 builds completed today (Average 3.2m)
          </div>
          <div style="font-size: 0.75rem; color: var(--muted); margin-top: 0.6rem;">
            Simple static sparkline
          </div>
        \`;
      }

      // 4. AI Copilot Section
      const aiFlag = warp.getFlag('beta_ai_copilot');
      const aiEl = document.getElementById('ai-copilot-render-area');
      if (aiFlag) {
        aiEl.innerHTML = \`
          <div class="ai-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
              <span class="ai-badge">✨ AI COPILOT UNLOCKED</span>
              <span style="font-size: 0.75rem; color: #a78bfa;">Active</span>
            </div>
            <p style="color: #cbd5e1; font-size: 0.85rem; line-height: 1.5;">
              "Suggested fix: Refactored SQL query on line 42 to reduce pool contention by 40%."
            </p>
            <button class="btn-action" style="background: linear-gradient(135deg, #7c3aed 0%, #6366f1 100%);">Auto-Merge with AI Review</button>
          </div>
        \`;
      } else {
        aiEl.innerHTML = \`
          <div class="ai-box" style="background: #090d16; border-color: #1e293b; opacity: 0.7;">
            <div style="color: var(--muted); font-size: 0.85rem; margin-bottom: 0.8rem;">
              🔒 AI Copilot is restricted to Enterprise & Beta users.
            </div>
            <button class="btn-legacy">Request Early Access</button>
          </div>
        \`;
      }
    }

    // Initial render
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
  console.log(`[DevFlow + Flagsmith Warp] Running at http://localhost:${PORT}`);
});
