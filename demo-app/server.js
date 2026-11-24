const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Acme Cloud Platform - Powered by Flagsmith</title>
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --border: #334155;
      --primary: #38bdf8;
      --accent: #10b981;
      --danger: #ef4444;
      --warning: #f59e0b;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    body { background-color: var(--bg); color: var(--text); min-height: 100vh; display: flex; flex-direction: column; }
    header { background: #020617; border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 1.25rem; font-weight: 700; color: var(--primary); display: flex; align-items: center; gap: 0.5rem; }
    .badge { background: #1e3a8a; color: #93c5fd; padding: 0.25rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; }
    
    .promo-banner { background: linear-gradient(90deg, #b91c1c, #dc2626); color: white; text-align: center; padding: 0.6rem; font-size: 0.9rem; font-weight: 500; }
    .default-banner { background: #1e293b; border-bottom: 1px solid var(--border); text-align: center; padding: 0.5rem; font-size: 0.85rem; color: var(--muted); }

    .container { max-width: 1200px; margin: 2rem auto; padding: 0 1.5rem; display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; width: 100%; }
    .card { background: var(--card-bg); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .card h2 { font-size: 1.25rem; margin-bottom: 1rem; color: #e2e8f0; display: flex; align-items: center; justify-content: space-between; }

    .tag-shipped { background: rgba(16, 185, 129, 0.2); color: #34d399; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.75rem; border: 1px solid rgba(16, 185, 129, 0.4); }
    .tag-killed { background: rgba(239, 68, 68, 0.2); color: #f87171; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.75rem; border: 1px solid rgba(239, 68, 68, 0.4); }
    .tag-active { background: rgba(56, 189, 248, 0.2); color: #7dd3fc; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.75rem; border: 1px solid rgba(56, 189, 248, 0.4); }
    .tag-ghost { background: rgba(168, 85, 247, 0.2); color: #c084fc; padding: 0.2rem 0.5rem; border-radius: 6px; font-size: 0.75rem; border: 1px solid rgba(168, 85, 247, 0.4); }

    .checkout-box { background: #0f172a; border: 1px dashed #38bdf8; border-radius: 8px; padding: 1.5rem; text-align: center; }
    .checkout-btn { background: #0284c7; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; margin-top: 1rem; }
    .checkout-btn:hover { background: #0369a1; }

    .chart-box { background: #0f172a; border-radius: 8px; padding: 1.5rem; text-align: center; color: var(--muted); height: 140px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }

    .sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
    .hud-header { display: flex; align-items: center; gap: 0.5rem; font-size: 1.1rem; font-weight: 600; color: #f8fafc; }
    .flag-item { background: #0f172a; border: 1px solid var(--border); border-radius: 8px; padding: 0.8rem; margin-top: 0.8rem; }
    .flag-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; font-size: 0.9rem; }
    .flag-name { font-weight: 600; color: #38bdf8; font-family: monospace; }
    .flag-desc { font-size: 0.8rem; color: var(--muted); }

    .cli-box { background: #000; border: 1px solid #1e293b; border-radius: 8px; padding: 1rem; font-family: monospace; font-size: 0.85rem; color: #4ade80; }
    .cli-btn { width: 100%; background: #3b82f6; color: white; border: none; padding: 0.6rem; border-radius: 6px; font-weight: 600; cursor: pointer; margin-top: 0.8rem; }
  </style>
</head>
<body>
  <div class="default-banner">
    Welcome to Acme Cloud SaaS Platform &bull; FlagGuard Demo
  </div>

  <header>
    <div class="logo">
      <span>🚩 Acme Cloud Platform</span>
      <span class="badge">Self-Hosted Flagsmith Connected</span>
    </div>
    <div style="font-size: 0.9rem; color: var(--muted);">
      User: <strong>sarah_dev@acme.corp</strong>
    </div>
  </header>

  <div class="container">
    <main>
      <!-- Checkout Component -->
      <div class="card">
        <h2>
          <span>Checkout Flow Component</span>
          <span class="tag-shipped">🚀 100% Shipped (new_checkout_flow)</span>
        </h2>
        <div class="checkout-box">
          <div style="color: #38bdf8; font-weight: 600; margin-bottom: 0.5rem;">⚡ One-Page Instant Checkout</div>
          <p style="color: var(--muted); font-size: 0.9rem;">Modern streamlined single-page checkout flow with Apple Pay and Credit Card integration.</p>
          <button class="checkout-btn">Pay $49.00 with One-Click</button>
        </div>
      </div>

      <!-- Analytics Component -->
      <div class="card">
        <h2>
          <span>Live Experimentation Dashboard</span>
          <span class="tag-active">🟢 Active A/B Split (v2_analytics_chart)</span>
        </h2>
        <div class="chart-box">
          📊 Interactive Bar Chart (Variant A - 50% Traffic Allocation)
        </div>
      </div>

      <!-- User Profile Component -->
      <div class="card">
        <h2>
          <span>User Profile Component</span>
          <span class="tag-ghost">👻 Ghost Flag (legacy_user_badge)</span>
        </h2>
        <p style="font-size: 0.9rem; color: var(--muted); margin-bottom: 0.8rem;">
          This component calls <code>flagsmith.hasFeature("legacy_user_badge")</code>, but the flag was deleted in Flagsmith 6 months ago!
        </p>
        <span style="background: #334155; padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.85rem;">Pro Member (Fallback)</span>
      </div>
    </main>

    <aside class="sidebar">
      <div class="card">
        <div class="hud-header">
          <span>🚩 Flagsmith Instance State</span>
        </div>
        <p style="font-size: 0.8rem; color: var(--muted); margin-top: 0.4rem;">
          Self-Hosted Flagsmith environment tracking:
        </p>

        <div class="flag-item">
          <div class="flag-header">
            <span class="flag-name">new_checkout_flow</span>
            <span class="tag-shipped">100% Enabled</span>
          </div>
          <div class="flag-desc">Last updated: 48 days ago &bull; Ready to unwrap</div>
        </div>

        <div class="flag-item">
          <div class="flag-header">
            <span class="flag-name">holiday_flash_sale</span>
            <span class="tag-killed">0% Disabled</span>
          </div>
          <div class="flag-desc">Last updated: 62 days ago &bull; Dead code candidate</div>
        </div>

        <div class="flag-item">
          <div class="flag-header">
            <span class="flag-name">v2_analytics_chart</span>
            <span class="tag-active">50/50 Split</span>
          </div>
          <div class="flag-desc">Active experiment &bull; Bayesian tracking in progress</div>
        </div>

        <div class="flag-item">
          <div class="flag-header">
            <span class="flag-name">legacy_user_badge</span>
            <span class="tag-ghost">Deleted from API</span>
          </div>
          <div class="flag-desc">Orphaned in code &bull; Silent fallback</div>
        </div>
      </div>

      <div class="card">
        <div class="hud-header">
          <span>⚡ FlagGuard Terminal Quick-Run</span>
        </div>
        <p style="font-size: 0.8rem; color: var(--muted); margin: 0.4rem 0 0.8rem 0;">
          Run in your terminal to see AST refactoring in real time:
        </p>
        <div class="cli-box">
          $ npx flagguard scan<br>
          $ npx flagguard prune new_checkout_flow --write
        </div>
      </div>
    </aside>
  </div>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(HTML_CONTENT);
});

server.listen(PORT, () => {
  console.log(`[Acme Demo App] Running at http://localhost:${PORT}`);
});
