const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const HTML_APP = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daily Kitchen &mdash; Food Order</title>
  <link rel="preconnect" href="https://fonts.cdnfonts.com">
  <link href="https://fonts.cdnfonts.com/css/cal-sans" rel="stylesheet">
  <style>
    :root {
      --bg: #0a0a0a;
      --header-bg: #0e0e0e;
      --card-bg: #141414;
      --card-hover: #181818;
      --inner-box: #0d0d0d;
      --input-bg: #161616;
      --border-subtle: #222222;
      --border-hover: #333333;
      --text-main: #f5f5f5;
      --text-muted: #888888;
      --text-subtle: #555555;
      --btn-white: #ffffff;
      --btn-white-text: #0a0a0a;
      --btn-dark: #1a1a1a;
      --btn-dark-border: #282828;
      --btn-dark-text: #f0f0f0;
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
      min-height: 100vh;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    /* Minimal Header */
    header {
      height: 52px;
      background: var(--header-bg);
      border-bottom: 1px solid var(--border-subtle);
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 17px;
      color: var(--text-main);
    }
    .brand-mark {
      width: 14px;
      height: 14px;
      border: 1.5px solid var(--text-main);
      border-radius: 3px;
    }

    .mode-pill {
      font-size: 11px;
      color: var(--text-muted);
      background: #141414;
      border: 1px solid var(--border-subtle);
      padding: 3px 8px;
      border-radius: 4px;
      font-family: var(--font-mono);
    }

    /* Single Screen Shell */
    .viewport-shell {
      max-width: 960px;
      margin: 0 auto;
      padding: 24px 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Banner */
    .top-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .top-strip h1 {
      font-family: var(--font-display);
      font-size: 22px;
      color: var(--text-main);
      font-weight: 400;
    }
    .top-strip p {
      color: var(--text-muted);
      font-size: 12px;
    }

    /* Main Container Card */
    .order-card {
      background: var(--card-bg);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* SIDE A STYLES (Traditional Form) */
    .step-breadcrumbs {
      display: flex;
      gap: 8px;
      font-size: 11px;
      color: var(--text-subtle);
      font-family: var(--font-mono);
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .step-active {
      color: #ffffff;
      font-weight: 500;
    }

    .item-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    .item-table th {
      text-align: left;
      color: var(--text-muted);
      font-weight: 400;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .item-table td {
      padding: 8px 0;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-main);
    }
    .item-price {
      text-align: right;
      font-family: var(--font-mono);
    }

    .form-section-title {
      font-size: 11px;
      font-family: var(--font-mono);
      text-transform: uppercase;
      color: var(--text-muted);
      margin-top: 4px;
      margin-bottom: 6px;
    }

    .form-inputs-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 8px;
      margin-bottom: 10px;
    }
    .input-field {
      background: var(--input-bg);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      border-radius: 4px;
      padding: 7px 10px;
      font-size: 12px;
      font-family: var(--font-sans);
    }
    .input-field:focus {
      outline: none;
      border-color: var(--border-hover);
    }

    /* SIDE B STYLES (Modern 1-Tap) */
    .express-basket-box {
      background: var(--inner-box);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .basket-meal-name {
      font-family: var(--font-display);
      font-size: 17px;
      color: var(--text-main);
      margin-bottom: 2px;
    }
    .basket-meal-sub {
      font-size: 12px;
      color: var(--text-muted);
    }
    .basket-meal-total {
      font-family: var(--font-display);
      font-size: 24px;
      color: var(--text-main);
      text-align: right;
    }

    .express-delivery-row {
      background: var(--inner-box);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 12px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }
    .delivery-title {
      color: var(--text-main);
      font-weight: 500;
    }
    .delivery-time {
      font-family: var(--font-mono);
      color: var(--text-muted);
      font-size: 11px;
    }

    /* Buttons */
    .btn-submit-a {
      height: 38px;
      background: var(--btn-dark);
      color: var(--btn-dark-text);
      border: 1px solid var(--btn-dark-border);
      border-radius: 6px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      transition: background 120ms;
    }
    .btn-submit-a:hover { background: #222222; }

    .btn-submit-b {
      height: 42px;
      background: var(--btn-white);
      color: var(--btn-white-text);
      border: none;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      transition: opacity 120ms;
    }
    .btn-submit-b:hover { opacity: 0.9; }

    /* Success State */
    .success-alert {
      background: #111111;
      border: 1px solid #333333;
      border-radius: 6px;
      padding: 14px;
      text-align: center;
      font-size: 12px;
      color: #f0f0f0;
      animation: fadeIn 0.2s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-mark"></div>
      <span>Daily Kitchen</span>
    </div>
    <div class="mode-pill" id="header-mode-badge">Classic Checkout</div>
  </header>

  <main class="viewport-shell">
    <div class="top-strip">
      <div>
        <h1 id="page-title">Order Summary</h1>
        <p id="page-subtitle">Fresh artisanal lunch delivered directly to your desk.</p>
      </div>
      <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted);" id="eta-pill">
        Estimated Delivery: 20 min
      </div>
    </div>

    <div class="order-card" id="app-content-root">
      <!-- Injected by client based on active variant -->
    </div>
  </main>

  <script src="/warp.js"></script>
  <script>
    const warp = window.FlagsmithWarp.init({
      onPersonaUpdate: () => render(),
      onFlagsUpdate: () => render()
    });

    function render() {
      const isModern = warp.getFlag('modern_express_checkout');
      const root = document.getElementById('app-content-root');
      const badge = document.getElementById('header-mode-badge');
      const title = document.getElementById('page-title');
      const subtitle = document.getElementById('page-subtitle');

      if (isModern) {
        // SIDE B: MODERN 1-TAP EXPERIENCE
        badge.textContent = '1-Tap Express';
        badge.style.color = '#ffffff';
        badge.style.borderColor = '#444444';
        title.textContent = 'Express Checkout';
        subtitle.textContent = 'Your meal is packed and ready. Tap once to confirm delivery.';

        root.innerHTML = \`
          <div class="express-basket-box">
            <div>
              <div class="basket-meal-name">Avocado Grain Bowl & Nitro Cold Brew</div>
              <div class="basket-meal-sub">Smoked chicken, warm quinoa, organic greens & single-origin oat brew</div>
            </div>
            <div class="basket-meal-total">$16.50</div>
          </div>

          <div class="express-delivery-row">
            <div>
              <div class="delivery-title">Deliver to: Home (742 Evergreen Terr)</div>
              <div class="delivery-time">Courier leaves in 4 mins &bull; Contactless drop-off</div>
            </div>
            <button style="background: none; border: 1px solid #333; color: #aaa; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">Change</button>
          </div>

          <div class="express-delivery-row">
            <div>
              <div class="delivery-title">Payment: Apple Pay (Visa ending in 4242)</div>
              <div class="delivery-time">Pre-authorized &bull; Zero receipts required</div>
            </div>
            <span style="font-family: var(--font-mono); font-size: 11px; color: #666;">Ready</span>
          </div>

          <div id="express-action-area">
            <button class="btn-submit-b" onclick="handleModernOrder()">
              Tap to Place Order &bull; $16.50
            </button>
          </div>
        \`;
      } else {
        // SIDE A: TRADITIONAL FORM-BASED EXPERIENCE
        badge.textContent = 'Classic Multi-Step';
        badge.style.color = '#888888';
        badge.style.borderColor = '#222222';
        title.textContent = 'Order Checkout & Verification';
        subtitle.textContent = 'Please complete the steps below to place your delivery request.';

        root.innerHTML = \`
          <div class="step-breadcrumbs">
            <span>Step 1: Basket Review</span> &rsaquo;
            <span class="step-active">Step 2: Delivery & Billing</span> &rsaquo;
            <span>Step 3: Confirmation</span>
          </div>

          <table class="item-table">
            <thead>
              <tr>
                <th>Item Description</th>
                <th style="width: 50px;">Qty</th>
                <th style="text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Smoked Chicken & Avocado Grain Bowl</td>
                <td>1</td>
                <td class="item-price">$12.50</td>
              </tr>
              <tr>
                <td>Nitro Cold Brew (Oat Milk)</td>
                <td>1</td>
                <td class="item-price">$4.00</td>
              </tr>
              <tr>
                <td colspan="2" style="font-weight: 500;">Subtotal</td>
                <td class="item-price" style="font-weight: 500;">$16.50</td>
              </tr>
            </tbody>
          </table>

          <div>
            <div class="form-section-title">Delivery Address</div>
            <div class="form-inputs-grid">
              <input type="text" class="input-field" placeholder="Street Address" value="742 Evergreen Terrace">
              <input type="text" class="input-field" placeholder="Apt / Suite" value="Apt 4B">
            </div>
          </div>

          <div>
            <div class="form-section-title">Payment Information</div>
            <div class="form-inputs-grid">
              <input type="text" class="input-field" placeholder="Card Number" value="4242 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 1092">
              <input type="text" class="input-field" placeholder="MM / YY" value="09 / 28">
            </div>
          </div>

          <div id="classic-action-area">
            <button class="btn-submit-a" onclick="handleClassicOrder()">
              Submit Order Request ($16.50) &rarr;
            </button>
          </div>
        \`;
      }
    }

    function handleModernOrder() {
      const area = document.getElementById('express-action-area');
      area.innerHTML = \`
        <div class="success-alert">
          <div style="font-size: 14px; font-weight: 500; margin-bottom: 2px;">Order Placed</div>
          <div style="color: #888;">Courier assigned. Preparing your bowl fresh now. Estimated arrival: 18 min.</div>
        </div>
      \`;
    }

    function handleClassicOrder() {
      const area = document.getElementById('classic-action-area');
      area.innerHTML = \`
        <div class="success-alert">
          <div style="font-size: 13px; font-weight: 500; margin-bottom: 2px;">Transaction Completed</div>
          <div style="color: #888;">Order #8491 registered. Invoice sent to billing address. Delivery in 20 min.</div>
        </div>
      \`;
    }

    render();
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
  console.log(`[Daily Kitchen Food Demo] Running at http://localhost:${PORT}`);
});
