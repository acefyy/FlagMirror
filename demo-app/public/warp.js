/**
 * Flagsmith Warp Client Engine (Grey & Black Monochrome Edition)
 * Minimal, user-friendly live comparison studio & persona simulator
 */

(function (global) {
  const DEFAULT_PERSONAS = [
    {
      id: 'free_eu',
      name: 'Lukas Schmidt',
      summary: 'Standard self-serve plan with monthly billing and standard checkout',
      tier: 'Standard',
      traits: {
        tier: 'standard',
        annual_plan: false
      }
    },
    {
      id: 'enterprise_us',
      name: 'Sarah Connor',
      summary: 'Enterprise tier with annual savings, 1-click checkout, and automated reviews',
      tier: 'Enterprise',
      traits: {
        tier: 'enterprise',
        annual_plan: true
      }
    }
  ];

  class WarpMirror {
    constructor() {
      this.overlayElement = null;
      this.isDragging = false;
      this.splitPercentage = 50;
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
        background: #0a0a0a;
        display: flex;
        flex-direction: column;
        user-select: none;
      `;

      // Top control bar
      const topBar = document.createElement('div');
      topBar.style.cssText = `
        height: 48px;
        background: #0e0e0e;
        border-bottom: 1px solid #222222;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 24px;
        color: #f5f5f5;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      topBar.innerHTML = `
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 8px; height: 8px; border-radius: 2px; background: #ffffff;"></div>
            <span style="font-family: 'Cal Sans', sans-serif; font-size: 15px; letter-spacing: -0.01em;">Warp Studio &bull; Side-by-Side View</span>
          </div>

          <div style="height: 14px; width: 1px; background: #262626;"></div>

          <div style="display: flex; align-items: center; gap: 8px; font-size: 12px;">
            <span style="background: #181818; border: 1px solid #2a2a2a; color: #cccccc; padding: 2px 8px; border-radius: 4px;">
              Left: Standard Edition
            </span>
            <span style="color: #666666;">vs</span>
            <span style="background: #181818; border: 1px solid #2a2a2a; color: #ffffff; padding: 2px 8px; border-radius: 4px;">
              Right: Enterprise Edition
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 12px;">
          <span id="warp-split-counter" style="color: #888888; font-size: 11px; font-family: ui-monospace, monospace; background: #141414; border: 1px solid #222222; padding: 3px 8px; border-radius: 4px;">
            50% / 50%
          </span>
          <button id="warp-btn-snap" style="background: #181818; color: #cccccc; border: 1px solid #2a2a2a; padding: 4px 10px; border-radius: 4px; font-size: 11px; cursor: pointer;">
            Center
          </button>
          <button id="warp-btn-close" style="background: #ffffff; color: #0a0a0a; border: none; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer;">
            Exit &times;
          </button>
        </div>
      `;

      const viewportArea = document.createElement('div');
      viewportArea.id = 'warp-viewport-area';
      viewportArea.style.cssText = `
        position: relative;
        flex: 1;
        width: 100%;
        height: calc(100vh - 48px);
        overflow: hidden;
        display: flex;
      `;

      // Pane A (Left / Standard)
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

      // Pane B (Right / Enterprise)
      const paneB = document.createElement('div');
      paneB.id = 'warp-pane-b';
      paneB.style.cssText = `
        position: absolute;
        top: 0;
        right: 0;
        height: 100%;
        width: ${100 - this.splitPercentage}%;
        overflow: hidden;
        border-left: 1px solid #282828;
      `;

      const iframeB = document.createElement('iframe');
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

      // Minimalist hairline divider
      const divider = document.createElement('div');
      divider.id = 'warp-divider-line';
      divider.style.cssText = `
        position: absolute;
        top: 0;
        left: calc(${this.splitPercentage}% - 2px);
        width: 4px;
        height: 100%;
        background: #ffffff;
        cursor: col-resize;
        z-index: 50;
      `;

      const knob = document.createElement('div');
      knob.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: #0a0a0a;
        border: 1px solid #ffffff;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-family: ui-monospace, monospace;
        pointer-events: none;
      `;
      knob.innerHTML = `&larr;&rarr;`;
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

      // Drag
      const updatePosition = (clientX) => {
        const rect = viewportArea.getBoundingClientRect();
        let percent = ((clientX - rect.left) / rect.width) * 100;
        percent = Math.max(10, Math.min(90, percent));
        this.splitPercentage = Math.round(percent);

        paneA.style.width = `${this.splitPercentage}%`;
        paneB.style.width = `${100 - this.splitPercentage}%`;
        divider.style.left = `calc(${this.splitPercentage}% - 2px)`;

        const counter = document.getElementById('warp-split-counter');
        if (counter) {
          counter.textContent = `${this.splitPercentage}% / ${100 - this.splitPercentage}%`;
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
      this.activePersona = DEFAULT_PERSONAS[0]; // Lukas (Standard) by default
      this.flags = options.flags || [
        { key: 'pricing_display', label: 'Billing Cycle', options: [{ label: 'Annual (Save 20%)', val: 'annual' }, { label: 'Monthly', val: 'monthly' }] },
        { key: 'new_checkout_flow', label: 'Checkout Method', options: [{ label: '1-Click Express', val: true }, { label: 'Standard Form', val: false }] },
        { key: 'v2_analytics_chart', label: 'Queue Metrics Detail', options: [{ label: 'Performance Breakdown', val: 'interactive_bar' }, { label: 'Simple Summary', val: 'simple_sparkline' }] },
        { key: 'beta_ai_copilot', label: 'Code Review Mode', options: [{ label: 'Automated Verification', val: true }, { label: 'Manual Peer Approval', val: false }] }
      ];
      this.overrides = {};
      this.mirror = new WarpMirror();
      this.isDrawerOpen = false;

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
      const params = new URLSearchParams(window.location.search);
      if (params.get('__warp_variant')) return;

      const container = document.createElement('div');
      container.id = 'flagsmith-warp-hud';
      container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 999990;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      // Refined monochrome trigger button
      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'warp-trigger-btn';
      triggerBtn.style.cssText = `
        background: #141414;
        color: #f0f0f0;
        border: 1px solid #282828;
        border-radius: 6px;
        padding: 7px 12px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
        transition: border-color 120ms, background 120ms;
      `;
      triggerBtn.innerHTML = `
        <span style="width: 6px; height: 6px; border-radius: 1px; background: #ffffff;"></span>
        <span style="font-family: 'Cal Sans', sans-serif; font-size: 13px;">Warp Studio</span>
        <span style="color: #777777;">&bull;</span>
        <span style="color: #aaaaaa; font-size: 11px;">${this.activePersona.name} (${this.activePersona.tier})</span>
      `;
      triggerBtn.onmouseenter = () => { triggerBtn.style.borderColor = '#444444'; };
      triggerBtn.onmouseleave = () => { triggerBtn.style.borderColor = '#282828'; };

      triggerBtn.onclick = () => this.toggleDrawer();

      // Drawer panel
      const drawer = document.createElement('div');
      drawer.id = 'warp-drawer';
      drawer.style.cssText = `
        position: absolute;
        bottom: 42px;
        right: 0;
        width: 360px;
        max-height: 80vh;
        background: #111111;
        border: 1px solid #262626;
        border-radius: 8px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.7);
        display: none;
        flex-direction: column;
        overflow: hidden;
        color: #f0f0f0;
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
        <!-- Drawer Header -->
        <div style="padding: 14px 16px; border-bottom: 1px solid #222222; display: flex; justify-content: space-between; align-items: center; background: #0c0c0c;">
          <div>
            <div style="font-family: 'Cal Sans', sans-serif; font-size: 15px; color: #ffffff;">Experience Controller</div>
            <div style="font-size: 11px; color: #777777;">Compare and switch between product experiences</div>
          </div>
          <button id="warp-drawer-close" style="background: none; border: none; color: #888888; font-size: 16px; cursor: pointer; padding: 2px 6px;">&times;</button>
        </div>

        <!-- Primary Action: Launch Comparison -->
        <div style="padding: 12px 16px; background: #161616; border-bottom: 1px solid #222222;">
          <button id="warp-btn-open-mirror" style="width: 100%; height: 34px; background: #ffffff; color: #0a0a0a; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
            <span>Compare Both Experiences Side-by-Side &rarr;</span>
          </button>
        </div>

        <!-- Scrollable Body -->
        <div style="padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 18px; max-height: calc(80vh - 120px);">
          
          <!-- Section 1: User Profiles -->
          <div>
            <div style="font-size: 11px; font-family: ui-monospace, monospace; text-transform: uppercase; color: #777777; margin-bottom: 8px;">
              Active Experience
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${DEFAULT_PERSONAS.map((p) => `
                <div class="warp-persona-card" data-persona-id="${p.id}" style="
                  background: ${this.activePersona.id === p.id ? '#1f1f1f' : '#141414'};
                  border: 1px solid ${this.activePersona.id === p.id ? '#444444' : '#222222'};
                  border-radius: 6px;
                  padding: 10px 12px;
                  cursor: pointer;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                  transition: background 120ms;
                ">
                  <div>
                    <div style="font-size: 13px; font-weight: 500; color: ${this.activePersona.id === p.id ? '#ffffff' : '#cccccc'};">
                      ${p.name}
                    </div>
                    <div style="font-size: 11px; color: #777777; margin-top: 2px;">${p.summary}</div>
                  </div>
                  <span style="font-size: 11px; color: ${this.activePersona.id === p.id ? '#ffffff' : '#666666'}; font-family: ui-monospace, monospace; padding-left: 8px;">
                    ${p.tier}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Section 2: Feature Preferences -->
          <div>
            <div style="font-size: 11px; font-family: ui-monospace, monospace; text-transform: uppercase; color: #777777; margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>Custom Preferences</span>
              <span id="warp-btn-reset-flags" style="color: #888888; cursor: pointer; text-transform: none;">Reset Defaults</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${this.flags.map((item) => {
                const currentVal = this.getFlag(item.key);
                return `
                  <div style="background: #141414; border: 1px solid #222222; border-radius: 6px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-size: 12px; color: #cccccc;">${item.label}</div>
                    <select class="warp-flag-select" data-key="${item.key}" style="
                      background: #1a1a1a;
                      color: #ffffff;
                      border: 1px solid #303030;
                      border-radius: 4px;
                      padding: 4px 8px;
                      font-size: 11px;
                      cursor: pointer;
                    ">
                      ${item.options.map((opt) => `
                        <option value="${opt.val}" ${String(currentVal) === String(opt.val) ? 'selected' : ''}>${opt.label}</option>
                      `).join('')}
                    </select>
                  </div>
                `;
              }).join('')}
            </div>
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

      document.querySelectorAll('.warp-flag-select').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          const key = sel.getAttribute('data-key');
          let val = e.target.value;
          if (val === 'true') val = true;
          if (val === 'false') val = false;
          if (key) this.setOverride(key, val);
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
    }

    setPersona(persona) {
      this.activePersona = persona;
      if (persona.id === 'enterprise_us') {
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
          <span style="width: 6px; height: 6px; border-radius: 1px; background: #ffffff;"></span>
          <span style="font-family: 'Cal Sans', sans-serif; font-size: 13px;">Warp Studio</span>
          <span style="color: #777777;">&bull;</span>
          <span style="color: #aaaaaa; font-size: 11px;">${this.activePersona.name} (${this.activePersona.tier})</span>
        `;
      }

      if (this.options.onPersonaUpdate) this.options.onPersonaUpdate(persona);
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate(this.getActiveFlags());
    }

    setOverride(key, value) {
      this.overrides[key] = value;
      this.renderDrawerContent();
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate(this.getActiveFlags());
    }

    getFlag(key) {
      if (this.overrides[key] !== undefined) return this.overrides[key];
      // Defaults based on active persona
      if (this.activePersona.id === 'enterprise_us') {
        if (key === 'pricing_display') return 'annual';
        if (key === 'new_checkout_flow') return true;
        if (key === 'v2_analytics_chart') return 'interactive_bar';
        if (key === 'beta_ai_copilot') return true;
      } else {
        if (key === 'pricing_display') return 'monthly';
        if (key === 'new_checkout_flow') return false;
        if (key === 'v2_analytics_chart') return 'simple_sparkline';
        if (key === 'beta_ai_copilot') return false;
      }
      return false;
    }

    getActiveFlags() {
      const res = {};
      for (const item of this.flags) res[item.key] = this.getFlag(item.key);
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
        variantAUrl: urlA.toString(),
        variantBUrl: urlB.toString(),
        initialSplit: 50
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
