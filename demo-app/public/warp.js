/**
 * Flagsmith Warp Client Engine (Browser Runtime)
 * Interactive Split-Screen Mirror, Persona Simulator & Time-Travel Flight Recorder
 */

(function (global) {
  const DEFAULT_PERSONAS = [
    {
      id: 'enterprise_us',
      name: 'Sarah Connor',
      description: 'US Enterprise Tech Lead & Admin',
      avatar: '👩‍💼',
      identity: 'sarah_corp_us_9942',
      badgeColor: '#10b981',
      traits: {
        tier: 'enterprise',
        country: 'US',
        beta_tester: true,
        team_size: 45,
        annual_plan: true
      }
    },
    {
      id: 'free_eu',
      name: 'Lukas Schmidt',
      description: 'EU Free Tier Hobbyist',
      avatar: '👨‍💻',
      identity: 'lukas_dev_de_102',
      badgeColor: '#64748b',
      traits: {
        tier: 'free',
        country: 'DE',
        beta_tester: false,
        team_size: 1,
        annual_plan: false
      }
    },
    {
      id: 'beta_pro',
      name: 'Aisha Al-Mansoor',
      description: 'Pro Tier Early Adopter & VIP',
      avatar: '🚀',
      identity: 'aisha_vip_uk_771',
      badgeColor: '#8b5cf6',
      traits: {
        tier: 'pro',
        country: 'UK',
        beta_tester: true,
        team_size: 8,
        annual_plan: true
      }
    },
    {
      id: 'anonymous_visitor',
      name: 'Anonymous Guest',
      description: 'First-time organic landing page visitor',
      avatar: '👤',
      identity: 'anon_visitor_4821',
      badgeColor: '#f59e0b',
      traits: {
        tier: 'anonymous',
        country: 'CA',
        beta_tester: false,
        team_size: 0,
        annual_plan: false
      }
    }
  ];

  class WarpMirror {
    constructor() {
      this.overlayElement = null;
      this.isDragging = false;
      this.splitPercentage = 50;
      this.syncScrollEnabled = true;
      this.isSyncingScroll = false;
    }

    open(options) {
      if (this.overlayElement) return;

      this.splitPercentage = options.initialSplit || 50;

      const overlay = document.createElement('div');
      overlay.id = 'flagsmith-warp-mirror-overlay';
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        z-index: 999999;
        background: #020617;
        display: flex;
        flex-direction: column;
        user-select: none;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
        animation: warpFadeIn 0.25s ease-out;
      `;

      const styleTag = document.createElement('style');
      styleTag.textContent = `
        @keyframes warpFadeIn {
          from { opacity: 0; transform: scale(0.99); }
          to { opacity: 1; transform: scale(1); }
        }
        .warp-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 9999px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.03em;
        }
        .warp-divider:hover {
          background: #38bdf8 !important;
          box-shadow: 0 0 15px rgba(56, 189, 248, 0.8) !important;
        }
      `;
      overlay.appendChild(styleTag);

      const topBar = document.createElement('div');
      topBar.style.cssText = `
        height: 54px;
        background: #090d16;
        border-bottom: 1px solid #1e293b;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 20px;
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      topBar.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 8px; font-weight: 700; color: #38bdf8; font-size: 14px;">
            <span style="font-size: 18px;">⚡</span>
            <span>FLAGSMITH WARP MIRROR</span>
          </div>
          <div style="height: 16px; width: 1px; background: #334155;"></div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="warp-badge" style="background: rgba(100, 116, 139, 0.2); color: #94a3b8; border: 1px solid rgba(100, 116, 139, 0.4);">
              ◀ Left: ${options.variantALabel || 'Variant A (Free Tier)'}
            </span>
            <span style="color: #64748b; font-size: 12px; font-weight: bold;">VS</span>
            <span class="warp-badge" style="background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4);">
              ▶ Right: ${options.variantBLabel || 'Variant B (Enterprise Experiment)'}
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 14px;">
          <span id="warp-split-counter" style="color: #38bdf8; font-size: 12px; font-family: monospace; font-weight: 600;">
            Split: 50% / 50%
          </span>
          <button id="warp-btn-snap" style="background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 6px 12px; border-radius: 6px; font-size: 11px; cursor: pointer; font-weight: 500;">
            ⟲ Snap 50/50
          </button>
          <button id="warp-btn-close" style="background: #ef4444; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
            ✕ Exit Mirror (ESC)
          </button>
        </div>
      `;

      const viewportArea = document.createElement('div');
      viewportArea.id = 'warp-viewport-area';
      viewportArea.style.cssText = `
        position: relative;
        flex: 1;
        width: 100%;
        height: calc(100vh - 54px);
        overflow: hidden;
        display: flex;
      `;

      const paneA = document.createElement('div');
      paneA.id = 'warp-pane-a';
      paneA.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        width: ${this.splitPercentage}%;
        overflow: hidden;
      `;

      const iframeA = document.createElement('iframe');
      iframeA.id = 'warp-iframe-a';
      iframeA.src = options.variantAUrl;
      iframeA.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100%;
        border: none;
      `;
      paneA.appendChild(iframeA);

      const paneB = document.createElement('div');
      paneB.id = 'warp-pane-b';
      paneB.style.cssText = `
        position: absolute;
        top: 0;
        right: 0;
        height: 100%;
        width: ${100 - this.splitPercentage}%;
        overflow: hidden;
        border-left: 2px solid #0284c7;
      `;

      const iframeB = document.createElement('iframe');
      iframeB.id = 'warp-iframe-b';
      iframeB.src = options.variantBUrl;
      iframeB.style.cssText = `
        position: absolute;
        top: 0;
        right: 0;
        width: 100vw;
        height: 100%;
        border: none;
      `;
      paneB.appendChild(iframeB);

      const divider = document.createElement('div');
      divider.className = 'warp-divider';
      divider.id = 'warp-divider-line';
      divider.style.cssText = `
        position: absolute;
        top: 0;
        left: calc(${this.splitPercentage}% - 4px);
        width: 8px;
        height: 100%;
        background: #0284c7;
        cursor: col-resize;
        z-index: 50;
        box-shadow: 0 0 10px rgba(2, 132, 199, 0.5);
      `;

      const knob = document.createElement('div');
      knob.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: #0284c7;
        border: 3px solid #f8fafc;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        font-weight: bold;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.8);
        pointer-events: none;
      `;
      knob.innerHTML = `◀▶`;
      divider.appendChild(knob);

      viewportArea.appendChild(paneA);
      viewportArea.appendChild(paneB);
      viewportArea.appendChild(divider);

      overlay.appendChild(topBar);
      overlay.appendChild(viewportArea);
      document.body.appendChild(overlay);
      this.overlayElement = overlay;

      // Sync scroll
      const syncScroll = () => {
        try {
          const winA = iframeA.contentWindow;
          const winB = iframeB.contentWindow;
          if (winA && winB) {
            winA.addEventListener('scroll', () => {
              if (this.isSyncingScroll) return;
              this.isSyncingScroll = true;
              winB.scrollTo(winA.scrollX, winA.scrollY);
              requestAnimationFrame(() => (this.isSyncingScroll = false));
            });
            winB.addEventListener('scroll', () => {
              if (this.isSyncingScroll) return;
              this.isSyncingScroll = true;
              winA.scrollTo(winB.scrollX, winB.scrollY);
              requestAnimationFrame(() => (this.isSyncingScroll = false));
            });
          }
        } catch (e) {}
      };
      iframeA.onload = syncScroll;
      iframeB.onload = syncScroll;

      // Drag handler
      const updatePosition = (clientX) => {
        const rect = viewportArea.getBoundingClientRect();
        let percent = ((clientX - rect.left) / rect.width) * 100;
        percent = Math.max(5, Math.min(95, percent));
        this.splitPercentage = Math.round(percent);

        paneA.style.width = `${this.splitPercentage}%`;
        paneB.style.width = `${100 - this.splitPercentage}%`;
        divider.style.left = `calc(${this.splitPercentage}% - 4px)`;

        const counter = document.getElementById('warp-split-counter');
        if (counter) {
          counter.textContent = `Split: ${this.splitPercentage}% / ${100 - this.splitPercentage}%`;
        }
      };

      divider.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.isDragging = true;
        iframeA.style.pointerEvents = 'none';
        iframeB.style.pointerEvents = 'none';
      });

      window.addEventListener('mousemove', (e) => {
        if (!this.isDragging) return;
        updatePosition(e.clientX);
      });

      window.addEventListener('mouseup', () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        iframeA.style.pointerEvents = 'auto';
        iframeB.style.pointerEvents = 'auto';
      });

      document.getElementById('warp-btn-snap')?.addEventListener('click', () => {
        updatePosition(viewportArea.getBoundingClientRect().left + viewportArea.getBoundingClientRect().width / 2);
      });

      document.getElementById('warp-btn-close')?.addEventListener('click', () => {
        this.close();
        if (options.onClose) options.onClose();
      });

      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          this.close();
          if (options.onClose) options.onClose();
          window.removeEventListener('keydown', onKeyDown);
        }
      };
      window.addEventListener('keydown', onKeyDown);
    }

    close() {
      if (this.overlayElement) {
        this.overlayElement.remove();
        this.overlayElement = null;
      }
    }
  }

  class WarpHud {
    constructor(options = {}) {
      this.options = options;
      this.activePersona = DEFAULT_PERSONAS[0];
      this.flags = options.flags || [
        { name: 'new_checkout_flow', enabled: true, isMultivariate: false, description: '1-Click Instant Apple Pay vs 4-Step Checkout' },
        { name: 'pricing_display', enabled: true, isMultivariate: true, variants: ['annual', 'monthly'], description: 'Annual Discount vs Monthly Pricing' },
        { name: 'v2_analytics_chart', enabled: true, isMultivariate: true, variants: ['interactive_bar', 'simple_sparkline'], description: 'Interactive Bar Chart vs Sparkline' },
        { name: 'beta_ai_copilot', enabled: true, isMultivariate: false, description: 'AI PR Optimization Copilot' }
      ];
      this.overrides = {};
      this.evaluationHistory = [];
      this.mirror = new WarpMirror();
      this.isDrawerOpen = false;

      // Check URL params for variant simulation
      const params = new URLSearchParams(window.location.search);
      const personaParam = params.get('__warp_persona');
      if (personaParam) {
        const found = DEFAULT_PERSONAS.find((p) => p.id === personaParam);
        if (found) {
          this.activePersona = found;
          if (found.id === 'free_eu') {
            this.overrides['new_checkout_flow'] = false;
            this.overrides['pricing_display'] = 'monthly';
            this.overrides['v2_analytics_chart'] = 'simple_sparkline';
            this.overrides['beta_ai_copilot'] = false;
          } else if (found.id === 'enterprise_us') {
            this.overrides['new_checkout_flow'] = true;
            this.overrides['pricing_display'] = 'annual';
            this.overrides['v2_analytics_chart'] = 'interactive_bar';
            this.overrides['beta_ai_copilot'] = true;
          }
        }
      }
    }

    mount() {
      // Don't mount floating trigger if inside mirror iframe
      const params = new URLSearchParams(window.location.search);
      if (params.get('__warp_variant')) return;

      const container = document.createElement('div');
      container.id = 'flagsmith-warp-hud';
      container.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 999990;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'warp-trigger-btn';
      triggerBtn.style.cssText = `
        background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 9999px;
        padding: 10px 20px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 10px 25px -5px rgba(2, 132, 199, 0.6);
        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      `;
      triggerBtn.innerHTML = `
        <span style="font-size: 16px;">⚡</span>
        <span>WARP STUDIO</span>
        <span style="background: rgba(0,0,0,0.3); padding: 2px 8px; border-radius: 12px; font-size: 11px;">
          ${this.activePersona.avatar} ${this.activePersona.name.split(' ')[0]}
        </span>
      `;

      triggerBtn.onclick = () => this.toggleDrawer();

      const drawer = document.createElement('div');
      drawer.id = 'warp-drawer';
      drawer.style.cssText = `
        position: absolute;
        bottom: 58px;
        right: 0;
        width: 440px;
        max-height: 82vh;
        background: rgba(15, 23, 42, 0.96);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(56, 189, 248, 0.3);
        border-radius: 16px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 25px rgba(56, 189, 248, 0.2);
        display: none;
        flex-direction: column;
        overflow: hidden;
        color: #f8fafc;
      `;

      container.appendChild(drawer);
      container.appendChild(triggerBtn);
      document.body.appendChild(container);

      this.renderDrawerContent();
    }

    toggleDrawer() {
      const drawer = document.getElementById('warp-drawer');
      if (!drawer) return;
      this.isDrawerOpen = !this.isDrawerOpen;
      drawer.style.display = this.isDrawerOpen ? 'flex' : 'none';
      if (this.isDrawerOpen) this.renderDrawerContent();
    }

    renderDrawerContent() {
      const drawer = document.getElementById('warp-drawer');
      if (!drawer) return;

      drawer.innerHTML = `
        <div style="padding: 14px 18px; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; background: #090d16;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="color: #38bdf8; font-size: 18px;">⚡</span>
            <div>
              <div style="font-weight: 700; font-size: 13px; letter-spacing: 0.02em;">FLAGSMITH WARP STUDIO</div>
              <div style="font-size: 10px; color: #94a3b8;">Interactive Mirror & Persona Simulator</div>
            </div>
          </div>
          <button id="warp-drawer-close" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer;">✕</button>
        </div>

        <div style="padding: 12px 18px; background: linear-gradient(90deg, rgba(2, 132, 199, 0.2), rgba(37, 99, 235, 0.2)); border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 600; font-size: 12px; color: #7dd3fc;">🪞 Live Split-Screen Mirror</div>
            <div style="font-size: 10px; color: #94a3b8;">Render Variant A vs B on one live screen</div>
          </div>
          <button id="warp-btn-open-mirror" style="background: #0284c7; color: white; border: none; padding: 6px 14px; border-radius: 8px; font-size: 11px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.4);">
            <span>Launch Mirror</span>
            <span>▶</span>
          </button>
        </div>

        <div style="padding: 16px 18px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 16px; max-height: calc(82vh - 160px);">
          <div>
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>🎭 Active User Persona</span>
              <span style="color: #38bdf8;">1-Click Simulate</span>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              ${DEFAULT_PERSONAS.map((p) => `
                <div class="warp-persona-card" data-persona-id="${p.id}" style="
                  background: ${this.activePersona.id === p.id ? 'rgba(56, 189, 248, 0.15)' : '#0f172a'};
                  border: 1px solid ${this.activePersona.id === p.id ? '#38bdf8' : '#1e293b'};
                  border-radius: 8px;
                  padding: 8px;
                  cursor: pointer;
                ">
                  <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                    <span>${p.avatar}</span>
                    <span style="font-size: 11px; font-weight: 600; color: ${this.activePersona.id === p.id ? '#38bdf8' : '#f8fafc'};">${p.name}</span>
                  </div>
                  <div style="font-size: 9px; color: #94a3b8;">${p.description}</div>
                </div>
              `).join('')}
            </div>

            <div style="margin-top: 8px; background: #090d16; border: 1px solid #1e293b; border-radius: 8px; padding: 8px;">
              <div style="font-size: 10px; color: #64748b; margin-bottom: 4px;">Injected User Traits:</div>
              <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                ${Object.entries(this.activePersona.traits).map(([k, v]) => `
                  <span style="background: #1e293b; color: #38bdf8; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-family: monospace;">
                    ${k}: <strong>${v}</strong>
                  </span>
                `).join('')}
              </div>
            </div>
          </div>

          <div>
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>🚩 Flag Overrides</span>
              <span id="warp-btn-reset-flags" style="color: #f87171; cursor: pointer; text-transform: none; font-size: 10px;">Reset Overrides</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${this.flags.map((flag) => {
                const val = this.getFlag(flag.name);
                return `
                  <div style="background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; padding: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="font-size: 11px; font-weight: 600; color: #e2e8f0; font-family: monospace;">${flag.name}</div>
                      <div style="font-size: 9px; color: #64748b;">${flag.description}</div>
                    </div>
                    <div>
                      ${flag.isMultivariate ? `
                        <select class="warp-flag-select" data-flag="${flag.name}" style="background: #1e293b; color: #38bdf8; border: 1px solid #334155; border-radius: 6px; padding: 3px 6px; font-size: 10px; cursor: pointer;">
                          ${flag.variants.map((v) => `
                            <option value="${v}" ${val === v ? 'selected' : ''}>${v}</option>
                          `).join('')}
                        </select>
                      ` : `
                        <button class="warp-flag-toggle" data-flag="${flag.name}" style="
                          background: ${val ? '#10b981' : '#334155'};
                          color: white;
                          border: none;
                          padding: 3px 10px;
                          border-radius: 6px;
                          font-size: 10px;
                          font-weight: 600;
                          cursor: pointer;
                        ">
                          ${val ? 'ON' : 'OFF'}
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div>
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 8px;">
              ⏱️ QA Snapshot Export
            </div>
            <button id="warp-btn-qa-snapshot" style="width: 100%; background: #1e293b; hover: background: #334155; color: #38bdf8; border: 1px solid #38bdf8; padding: 8px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
              <span>📸 Copy QA Snapshot (JSON)</span>
            </button>
          </div>
        </div>
      `;

      this.attachListeners();
    }

    attachListeners() {
      document.getElementById('warp-drawer-close')?.addEventListener('click', () => this.toggleDrawer());

      document.querySelectorAll('.warp-persona-card').forEach((card) => {
        card.addEventListener('click', () => {
          const id = card.getAttribute('data-persona-id');
          const found = DEFAULT_PERSONAS.find((p) => p.id === id);
          if (found) this.setPersona(found);
        });
      });

      document.querySelectorAll('.warp-flag-toggle').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-flag');
          if (name) this.setOverride(name, !this.getFlag(name));
        });
      });

      document.querySelectorAll('.warp-flag-select').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          const name = sel.getAttribute('data-flag');
          if (name) this.setOverride(name, e.target.value);
        });
      });

      document.getElementById('warp-btn-reset-flags')?.addEventListener('click', () => {
        this.overrides = {};
        this.renderDrawerContent();
        if (this.options.onFlagsUpdate) this.options.onFlagsUpdate(this.getActiveFlags());
      });

      document.getElementById('warp-btn-open-mirror')?.addEventListener('click', () => {
        this.launchMirror();
      });

      document.getElementById('warp-btn-qa-snapshot')?.addEventListener('click', () => {
        this.exportQASnapshot();
      });
    }

    setPersona(persona) {
      this.activePersona = persona;
      if (persona.id === 'enterprise_us') {
        this.overrides['new_checkout_flow'] = true;
        this.overrides['pricing_display'] = 'annual';
        this.overrides['v2_analytics_chart'] = 'interactive_bar';
        this.overrides['beta_ai_copilot'] = true;
      } else if (persona.id === 'free_eu') {
        this.overrides['new_checkout_flow'] = false;
        this.overrides['pricing_display'] = 'monthly';
        this.overrides['v2_analytics_chart'] = 'simple_sparkline';
        this.overrides['beta_ai_copilot'] = false;
      } else if (persona.id === 'beta_pro') {
        this.overrides['new_checkout_flow'] = true;
        this.overrides['pricing_display'] = 'annual';
        this.overrides['v2_analytics_chart'] = 'interactive_bar';
        this.overrides['beta_ai_copilot'] = true;
      } else {
        this.overrides['new_checkout_flow'] = false;
        this.overrides['pricing_display'] = 'monthly';
        this.overrides['v2_analytics_chart'] = 'simple_sparkline';
        this.overrides['beta_ai_copilot'] = false;
      }

      this.renderDrawerContent();
      const triggerBtn = document.getElementById('warp-trigger-btn');
      if (triggerBtn) {
        triggerBtn.innerHTML = `
          <span style="font-size: 16px;">⚡</span>
          <span>WARP STUDIO</span>
          <span style="background: rgba(0,0,0,0.3); padding: 2px 8px; border-radius: 12px; font-size: 11px;">
            ${this.activePersona.avatar} ${this.activePersona.name.split(' ')[0]}
          </span>
        `;
      }

      if (this.options.onPersonaUpdate) this.options.onPersonaUpdate(persona);
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate(this.getActiveFlags());
    }

    setOverride(name, value) {
      this.overrides[name] = value;
      this.renderDrawerContent();
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate(this.getActiveFlags());
    }

    getFlag(name) {
      if (this.overrides[name] !== undefined) return this.overrides[name];
      const found = this.flags.find((f) => f.name === name);
      if (found) return found.value !== undefined ? found.value : found.enabled;
      return false;
    }

    getActiveFlags() {
      const res = {};
      for (const f of this.flags) res[f.name] = this.getFlag(f.name);
      return res;
    }

    launchMirror() {
      const urlA = new URL(window.location.href);
      urlA.searchParams.set('__warp_variant', 'A');
      urlA.searchParams.set('__warp_persona', 'free_eu');

      const urlB = new URL(window.location.href);
      urlB.searchParams.set('__warp_variant', 'B');
      urlB.searchParams.set('__warp_persona', 'enterprise_us');

      this.mirror.open({
        variantALabel: 'Baseline: Lukas Schmidt (Free Tier / Monthly / Legacy Checkout)',
        variantBLabel: 'Experiment: Sarah Connor (Enterprise / Annual / 1-Click Checkout)',
        variantAUrl: urlA.toString(),
        variantBUrl: urlB.toString(),
        initialSplit: 50
      });
    }

    exportQASnapshot() {
      const data = {
        tool: 'Flagsmith Warp',
        timestamp: new Date().toISOString(),
        activePersona: this.activePersona,
        activeFlags: this.getActiveFlags(),
        environment: {
          url: window.location.href,
          userAgent: navigator.userAgent
        }
      };
      const text = JSON.stringify(data, null, 2);
      navigator.clipboard.writeText(text).then(() => {
        alert('✔ QA Snapshot copied to clipboard! Ready to paste into Jira / GitHub Issue.');
      }).catch(() => {
        console.log('QA Snapshot JSON:', text);
        alert('QA Snapshot printed to browser console!');
      });
    }
  }

  global.FlagsmithWarp = {
    DEFAULT_PERSONAS,
    WarpMirror,
    WarpHud,
    init: function (options) {
      const hud = new WarpHud(options);
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        hud.mount();
      } else {
        window.addEventListener('DOMContentLoaded', () => hud.mount());
      }
      return hud;
    }
  };
})(typeof window !== 'undefined' ? window : this);
