/**
 * FlagMirror Client Studio (Everyday Pricing Demo Edition)
 * Lets anyone switch feature flags, preview versions, and open the interactive split-screen mirror.
 */

(function (global) {
  const FLAG_DEFINITIONS = [
    {
      key: 'higher_price_tier',
      label: 'Updated price (€8,99)',
      description: 'Switches Premium from €6,99 to €8,99 per month',
      defaultA: false,
      defaultB: true
    },
    {
      key: 'popular_badge_style',
      label: '"Most popular" badge',
      description: 'Replaces the subtle Recommended tag with Most popular',
      defaultA: false,
      defaultB: true
    },
    {
      key: 'trial_focused_copy',
      label: 'Trial-focused wording',
      description: 'Highlights a 14-day free trial and benefit-led descriptions',
      defaultA: false,
      defaultB: true
    },
    {
      key: 'accent_card_highlight',
      label: 'Highlighted Premium card',
      description: 'Adds a tinted card border and accent button on Premium',
      defaultA: false,
      defaultB: true
    }
  ];

  function buildPresetFlags(preset) {
    const flags = {};
    for (const def of FLAG_DEFINITIONS) {
      flags[def.key] = preset === 'B' ? def.defaultB : def.defaultA;
    }
    return flags;
  }

  class WarpMirror {
    constructor() {
      this.overlayElement = null;
      this.isDragging = false;
      this.splitPercentage = 50;
      this.isSyncingScroll = false;
      this.boundOnMove = null;
      this.boundOnUp = null;
      this.boundOnKeyDown = null;
    }

    open(options) {
      if (this.overlayElement) return;

      this.splitPercentage = options.initialSplit || 50;

      const overlay = document.createElement('div');
      overlay.id = 'flagmirror-mirror-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'FlagMirror split screen comparison');
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 999999;
        background: #f6f5f1;
        display: flex;
        flex-direction: column;
        user-select: none;
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      const topBar = document.createElement('div');
      topBar.style.cssText = `
        height: 52px;
        background: #ffffff;
        border-bottom: 1px solid #e5e3dc;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 20px;
        color: #161614;
        gap: 12px;
      `;

      topBar.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; white-space: nowrap;">
            <span style="width: 8px; height: 8px; border-radius: 9999px; background: #0f766e; display: inline-block;"></span>
            <span>FlagMirror Split Comparison</span>
          </div>
          <div style="height: 16px; width: 1px; background: #e5e3dc;"></div>
          <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; flex-wrap: wrap;">
            <span style="background: #f6f5f1; border: 1px solid #e5e3dc; color: #57554e; padding: 3px 10px; border-radius: 6px; font-weight: 500;">
              Left: ${options.variantALabel || 'Version A'}
            </span>
            <span style="color: #858279;">vs</span>
            <span style="background: #f2f8f7; border: 1px solid #b8dbd7; color: #0f766e; padding: 3px 10px; border-radius: 6px; font-weight: 500;">
              Right: ${options.variantBLabel || 'Version B'}
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          <span id="warp-split-counter" style="color: #57554e; font-size: 12px; font-variant-numeric: tabular-nums; background: #f6f5f1; border: 1px solid #e5e3dc; padding: 4px 10px; border-radius: 6px;">
            50% / 50%
          </span>
          <button id="warp-btn-snap" type="button" style="background: #ffffff; color: #161614; border: 1px solid #d4d1c7; padding: 5px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer;">
            Center
          </button>
          <button id="warp-btn-close" type="button" style="background: #161614; color: #ffffff; border: none; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer;">
            Close
          </button>
        </div>
      `;

      const viewportArea = document.createElement('div');
      viewportArea.id = 'warp-viewport-area';
      viewportArea.style.cssText = `
        position: relative;
        flex: 1;
        width: 100%;
        height: calc(100vh - 52px);
        overflow: hidden;
        display: flex;
        background: #f6f5f1;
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
      iframeA.title = 'Version A pricing view';
      iframeA.src = options.variantAUrl;
      iframeA.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100%;
        border: none;
        background: #f6f5f1;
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
      `;

      const iframeB = document.createElement('iframe');
      iframeB.title = 'Version B pricing view';
      iframeB.src = options.variantBUrl;
      iframeB.style.cssText = `
        position: absolute;
        top: 0;
        right: 0;
        width: 100vw;
        height: 100%;
        border: none;
        background: #f6f5f1;
      `;
      paneB.appendChild(iframeB);

      const divider = document.createElement('div');
      divider.id = 'warp-divider-line';
      divider.setAttribute('role', 'separator');
      divider.setAttribute('aria-label', 'Drag to compare Version A and Version B');
      divider.style.cssText = `
        position: absolute;
        top: 0;
        left: calc(${this.splitPercentage}% - 1px);
        width: 2px;
        height: 100%;
        background: #0f766e;
        cursor: col-resize;
        z-index: 50;
        touch-action: none;
      `;

      // Larger invisible hit area for effortless grabbing
      const hitArea = document.createElement('div');
      hitArea.style.cssText = `
        position: absolute;
        top: 0;
        left: -14px;
        width: 30px;
        height: 100%;
        cursor: col-resize;
      `;
      divider.appendChild(hitArea);

      const knob = document.createElement('div');
      knob.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 36px;
        height: 36px;
        border-radius: 9999px;
        background: #ffffff;
        border: 1.5px solid #0f766e;
        color: #0f766e;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 14px rgba(22, 22, 20, 0.14);
        pointer-events: none;
      `;
      knob.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6" transform="translate(-4, 0)"></polyline>
          <polyline points="9 18 15 12 9 6" transform="translate(4, 0)"></polyline>
        </svg>
      `;
      divider.appendChild(knob);

      viewportArea.appendChild(paneA);
      viewportArea.appendChild(paneB);
      viewportArea.appendChild(divider);

      overlay.appendChild(topBar);
      overlay.appendChild(viewportArea);
      document.body.appendChild(overlay);
      this.overlayElement = overlay;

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

      const updatePosition = (clientX) => {
        const rect = viewportArea.getBoundingClientRect();
        let percent = ((clientX - rect.left) / rect.width) * 100;
        percent = Math.max(8, Math.min(92, percent));
        this.splitPercentage = Math.round(percent);

        paneA.style.width = `${this.splitPercentage}%`;
        paneB.style.width = `${100 - this.splitPercentage}%`;
        divider.style.left = `calc(${this.splitPercentage}% - 1px)`;

        const counter = document.getElementById('warp-split-counter');
        if (counter) {
          counter.textContent = `${this.splitPercentage}% / ${100 - this.splitPercentage}%`;
        }
      };

      const startDrag = (e) => {
        e.preventDefault();
        this.isDragging = true;
        iframeA.style.pointerEvents = 'none';
        iframeB.style.pointerEvents = 'none';
      };

      this.boundOnMove = (e) => {
        if (!this.isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        updatePosition(clientX);
      };

      this.boundOnUp = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        iframeA.style.pointerEvents = 'auto';
        iframeB.style.pointerEvents = 'auto';
      };

      divider.addEventListener('pointerdown', startDrag);
      window.addEventListener('pointermove', this.boundOnMove);
      window.addEventListener('pointerup', this.boundOnUp);

      document.getElementById('warp-btn-snap')?.addEventListener('click', () => {
        const rect = viewportArea.getBoundingClientRect();
        updatePosition(rect.left + rect.width / 2);
      });

      document.getElementById('warp-btn-close')?.addEventListener('click', () => {
        this.close();
        if (options.onClose) options.onClose();
      });

      this.boundOnKeyDown = (e) => {
        if (e.key === 'Escape') {
          this.close();
          if (options.onClose) options.onClose();
        }
      };
      window.addEventListener('keydown', this.boundOnKeyDown);
    }

    close() {
      if (this.boundOnMove) window.removeEventListener('pointermove', this.boundOnMove);
      if (this.boundOnUp) window.removeEventListener('pointerup', this.boundOnUp);
      if (this.boundOnKeyDown) window.removeEventListener('keydown', this.boundOnKeyDown);
      if (this.overlayElement) {
        this.overlayElement.remove();
        this.overlayElement = null;
      }
    }
  }

  class WarpHud {
    constructor(options = {}) {
      this.options = options;
      this.mirror = new WarpMirror();
      this.isDrawerOpen = false;
      this.flags = buildPresetFlags('B');

      const params = new URLSearchParams(window.location.search);
      const variant = params.get('__warp_variant');
      if (variant === 'A') {
        this.flags = buildPresetFlags('A');
      } else if (variant === 'B') {
        this.flags = buildPresetFlags('B');
        const customFlags = params.get('flags');
        if (customFlags) {
          try {
            Object.assign(this.flags, JSON.parse(customFlags));
          } catch (e) {}
        }
      } else if (this.options.apiUrl && this.options.environmentKey) {
        this.syncFromFlagsmith();
      }
    }

    async syncFromFlagsmith() {
      try {
        const baseUrl = this.options.apiUrl.replace(/\/+$/, '');
        const res = await fetch(`${baseUrl}/flags/`, {
          headers: { 'X-Environment-Key': this.options.environmentKey }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data)) return;
        for (const item of data) {
          const name = item?.feature?.name;
          if (name && Object.prototype.hasOwnProperty.call(this.flags, name)) {
            this.flags[name] = !!item.enabled;
          }
        }
        this.updateTriggerLabel();
        this.renderDrawer();
        if (this.options.onFlagsUpdate) this.options.onFlagsUpdate({ ...this.flags });
      } catch (e) {
        // Fallback to local preset flags when Flagsmith server is unreachable
      }
    }

    mount() {
      const params = new URLSearchParams(window.location.search);
      if (params.get('__warp_variant') || this.options.hideFloatingTrigger) return; // hide HUD inside mirror iframes or when inline controls are shown

      const container = document.createElement('div');
      container.id = 'flagsmith-warp-hud';
      container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 99990;
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'warp-trigger-btn';
      triggerBtn.type = 'button';
      triggerBtn.style.cssText = `
        background: #ffffff;
        color: #161614;
        border: 1px solid #d4d1c7;
        border-radius: 10px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 6px 20px rgba(22, 22, 20, 0.10);
        transition: border-color 140ms ease, background 140ms ease;
      `;
      triggerBtn.onclick = () => this.toggleDrawer();

      const drawer = document.createElement('div');
      drawer.id = 'warp-drawer';
      drawer.style.cssText = `
        position: absolute;
        bottom: 48px;
        right: 0;
        width: 340px;
        background: #ffffff;
        border: 1px solid #e5e3dc;
        border-radius: 14px;
        box-shadow: 0 20px 44px rgba(22, 22, 20, 0.14);
        display: none;
        flex-direction: column;
        overflow: hidden;
        color: #161614;
      `;

      container.appendChild(drawer);
      container.appendChild(triggerBtn);
      document.body.appendChild(container);

      this.updateTriggerLabel();
      this.renderDrawer();
    }

    getActivePresetName() {
      const a = buildPresetFlags('A');
      const b = buildPresetFlags('B');
      const isA = FLAG_DEFINITIONS.every((d) => this.flags[d.key] === a[d.key]);
      if (isA) return 'Version A';
      const isB = FLAG_DEFINITIONS.every((d) => this.flags[d.key] === b[d.key]);
      if (isB) return 'Version B';
      return 'Custom';
    }

    updateTriggerLabel() {
      const triggerBtn = document.getElementById('warp-trigger-btn');
      if (!triggerBtn) return;
      const preset = this.getActivePresetName();
      triggerBtn.innerHTML = `
        <span style="width: 8px; height: 8px; border-radius: 9999px; background: #0f766e;"></span>
        <span>Flag Controls</span>
        <span style="color: #d4d1c7;">|</span>
        <span style="color: #57554e; font-size: 12px;">${preset}</span>
      `;
    }

    toggleDrawer() {
      const drawer = document.getElementById('warp-drawer');
      if (!drawer) return;
      this.isDrawerOpen = !this.isDrawerOpen;
      drawer.style.display = this.isDrawerOpen ? 'flex' : 'none';
      if (this.isDrawerOpen) this.renderDrawer();
    }

    renderDrawer() {
      const drawer = document.getElementById('warp-drawer');
      if (!drawer) return;
      const activePreset = this.getActivePresetName();

      drawer.innerHTML = `
        <div style="padding: 14px 16px; border-bottom: 1px solid #e5e3dc; display: flex; justify-content: space-between; align-items: center; background: #fbfbfa;">
          <div>
            <div style="font-size: 14px; font-weight: 600; color: #161614;">Flagsmith Experience Studio</div>
            <div style="font-size: 12px; color: #57554e;">Adjust feature flags or compare both versions</div>
          </div>
          <button id="warp-drawer-close" type="button" aria-label="Close" style="background: none; border: none; color: #858279; font-size: 18px; line-height: 1; cursor: pointer; padding: 4px;">&times;</button>
        </div>

        <div style="padding: 12px 16px; border-bottom: 1px solid #e5e3dc; display: flex; gap: 8px;">
          <button id="warp-btn-preset-a" type="button" style="flex: 1; height: 34px; border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid ${activePreset === 'Version A' ? '#161614' : '#e5e3dc'}; background: ${activePreset === 'Version A' ? '#161614' : '#ffffff'}; color: ${activePreset === 'Version A' ? '#ffffff' : '#161614'};">
            Version A
          </button>
          <button id="warp-btn-preset-b" type="button" style="flex: 1; height: 34px; border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer; border: 1px solid ${activePreset === 'Version B' ? '#0f766e' : '#e5e3dc'}; background: ${activePreset === 'Version B' ? '#0f766e' : '#ffffff'}; color: ${activePreset === 'Version B' ? '#ffffff' : '#161614'};">
            Version B
          </button>
        </div>

        <div style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;">
          ${FLAG_DEFINITIONS.map((def) => {
            const on = !!this.flags[def.key];
            return `
              <button type="button" class="warp-flag-row" data-flag-key="${def.key}" style="display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: left; background: #fbfbfa; border: 1px solid #e5e3dc; border-radius: 8px; padding: 10px 12px; cursor: pointer;">
                <div>
                  <div style="font-size: 13px; font-weight: 500; color: #161614;">${def.label}</div>
                  <div style="font-size: 11px; color: #57554e; margin-top: 2px;">${def.description}</div>
                </div>
                <span style="flex-shrink: 0; width: 34px; height: 20px; border-radius: 9999px; background: ${on ? '#0f766e' : '#d4d1c7'}; position: relative; transition: background 140ms ease;">
                  <span style="position: absolute; top: 2px; left: ${on ? '16px' : '2px'}; width: 16px; height: 16px; border-radius: 9999px; background: #ffffff; transition: left 140ms ease;"></span>
                </span>
              </button>
            `;
          }).join('')}
        </div>

        <div style="padding: 12px 16px; border-top: 1px solid #e5e3dc; background: #fbfbfa;">
          <button id="warp-btn-open-mirror" type="button" style="width: 100%; height: 36px; background: #161614; color: #ffffff; border: none; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer;">
            Open Split Slider
          </button>
        </div>
      `;

      this.attachListeners();
    }

    attachListeners() {
      document.getElementById('warp-drawer-close')?.addEventListener('click', () => this.toggleDrawer());
      document.getElementById('warp-btn-preset-a')?.addEventListener('click', () => this.setPreset('A'));
      document.getElementById('warp-btn-preset-b')?.addEventListener('click', () => this.setPreset('B'));
      document.querySelectorAll('.warp-flag-row').forEach((row) => {
        row.addEventListener('click', () => {
          const key = row.getAttribute('data-flag-key');
          if (key) this.setFlag(key, !this.flags[key]);
        });
      });
      document.getElementById('warp-btn-open-mirror')?.addEventListener('click', () => {
        this.launchMirror();
      });
    }

    setPreset(preset) {
      this.flags = buildPresetFlags(preset);
      this.updateTriggerLabel();
      this.renderDrawer();
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate({ ...this.flags });
    }

    setFlag(key, value) {
      this.flags[key] = !!value;
      this.updateTriggerLabel();
      this.renderDrawer();
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate({ ...this.flags });
    }

    getFlag(key) {
      return !!this.flags[key];
    }

    getFlags() {
      return { ...this.flags };
    }

    launchMirror(extraParams = {}) {
      const urlA = new URL(window.location.href);
      urlA.searchParams.set('__warp_variant', 'A');
      if (extraParams.billing) urlA.searchParams.set('billing', extraParams.billing);

      const urlB = new URL(window.location.href);
      urlB.searchParams.set('__warp_variant', 'B');
      urlB.searchParams.set('flags', JSON.stringify(this.flags));
      if (extraParams.billing) urlB.searchParams.set('billing', extraParams.billing);

      this.mirror.open({
        variantALabel: 'Version A (Standard)',
        variantBLabel: 'Version B (Updated)',
        variantAUrl: urlA.toString(),
        variantBUrl: urlB.toString(),
        initialSplit: 50
      });
    }
  }

  const FlagMirrorSDK = {
    FLAG_DEFINITIONS,
    buildPresetFlags,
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

  global.FlagMirror = FlagMirrorSDK;
  global.FlagsmithWarp = FlagMirrorSDK;
})(typeof window !== 'undefined' ? window : this);
