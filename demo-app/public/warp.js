/**
 * Flagsmith Warp Client Engine (Everyday Food Ordering Edition)
 * Minimalist grey-and-black comparison studio
 */

(function (global) {
  const EXPERIENCES = [
    {
      id: 'classic_checkout',
      name: 'Classic Multi-Step Form',
      description: 'Traditional table receipt, manual address fields, and credit card form',
      isModern: false
    },
    {
      id: 'express_checkout',
      name: '1-Tap Express Checkout',
      description: 'Single glanceable card with saved address and instant 1-tap ordering',
      isModern: true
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
            <span style="font-family: 'Cal Sans', sans-serif; font-size: 15px; letter-spacing: -0.01em;">Warp Studio &bull; Compare Ordering Experiences</span>
          </div>

          <div style="height: 14px; width: 1px; background: #262626;"></div>

          <div style="display: flex; align-items: center; gap: 8px; font-size: 12px;">
            <span style="background: #181818; border: 1px solid #2a2a2a; color: #aaaaaa; padding: 2px 8px; border-radius: 4px;">
              Left: Classic Multi-Step Form
            </span>
            <span style="color: #666666;">vs</span>
            <span style="background: #181818; border: 1px solid #2a2a2a; color: #ffffff; padding: 2px 8px; border-radius: 4px;">
              Right: 1-Tap Express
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

      // Pane A (Left / Classic Form)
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

      // Pane B (Right / 1-Tap Modern)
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

      // Center Divider Line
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

      // Drag divider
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
      this.activeExperience = EXPERIENCES[0]; // Classic by default
      this.mirror = new WarpMirror();
      this.isDrawerOpen = false;

      // Check query param
      const params = new URLSearchParams(window.location.search);
      const variant = params.get('__warp_variant');
      if (variant === 'B') {
        this.activeExperience = EXPERIENCES[1];
      } else if (variant === 'A') {
        this.activeExperience = EXPERIENCES[0];
      }
    }

    mount() {
      const params = new URLSearchParams(window.location.search);
      if (params.get('__warp_variant')) return; // inside iframe

      const container = document.createElement('div');
      container.id = 'flagsmith-warp-hud';
      container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 999990;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'warp-trigger-btn';
      triggerBtn.style.cssText = `
        background: #141414;
        color: #f0f0f0;
        border: 1px solid #282828;
        border-radius: 6px;
        padding: 8px 14px;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      `;
      triggerBtn.innerHTML = `
        <span style="width: 6px; height: 6px; border-radius: 1px; background: #ffffff;"></span>
        <span style="font-family: 'Cal Sans', sans-serif; font-size: 13px;">Warp Studio</span>
        <span style="color: #777777;">&bull;</span>
        <span style="color: #aaaaaa; font-size: 11px;">${this.activeExperience.name}</span>
      `;
      triggerBtn.onclick = () => this.toggleDrawer();

      const drawer = document.createElement('div');
      drawer.id = 'warp-drawer';
      drawer.style.cssText = `
        position: absolute;
        bottom: 44px;
        right: 0;
        width: 350px;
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

      this.renderDrawer();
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

      drawer.innerHTML = `
        <!-- Drawer Header -->
        <div style="padding: 14px 16px; border-bottom: 1px solid #222222; display: flex; justify-content: space-between; align-items: center; background: #0c0c0c;">
          <div>
            <div style="font-family: 'Cal Sans', sans-serif; font-size: 15px; color: #ffffff;">Compare Checkout Experiences</div>
            <div style="font-size: 11px; color: #777777;">See how design changes the ordering process</div>
          </div>
          <button id="warp-drawer-close" style="background: none; border: none; color: #888888; font-size: 16px; cursor: pointer; padding: 2px 6px;">&times;</button>
        </div>

        <!-- Launch Comparison Button -->
        <div style="padding: 12px 16px; background: #161616; border-bottom: 1px solid #222222;">
          <button id="warp-btn-open-mirror" style="width: 100%; height: 36px; background: #ffffff; color: #0a0a0a; border: none; border-radius: 4px; font-size: 12px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
            <span>Compare Both Side-by-Side &rarr;</span>
          </button>
        </div>

        <!-- Switcher -->
        <div style="padding: 16px; display: flex; flex-direction: column; gap: 12px;">
          <div style="font-size: 11px; font-family: ui-monospace, monospace; text-transform: uppercase; color: #777777;">
            Active Design
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${EXPERIENCES.map((exp) => `
              <div class="warp-exp-card" data-exp-id="${exp.id}" style="
                background: ${this.activeExperience.id === exp.id ? '#1f1f1f' : '#141414'};
                border: 1px solid ${this.activeExperience.id === exp.id ? '#444444' : '#222222'};
                border-radius: 6px;
                padding: 12px;
                cursor: pointer;
              ">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <span style="font-size: 13px; font-weight: 500; color: ${this.activeExperience.id === exp.id ? '#ffffff' : '#cccccc'};">
                    ${exp.name}
                  </span>
                  <span style="font-size: 10px; font-family: ui-monospace, monospace; color: ${this.activeExperience.id === exp.id ? '#ffffff' : '#555555'};">
                    ${this.activeExperience.id === exp.id ? 'ACTIVE' : 'SELECT'}
                  </span>
                </div>
                <div style="font-size: 11px; color: #777777; line-height: 1.4;">${exp.description}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

      this.attachListeners();
    }

    attachListeners() {
      document.getElementById('warp-drawer-close')?.addEventListener('click', () => this.toggleDrawer());

      document.querySelectorAll('.warp-exp-card').forEach((card) => {
        card.addEventListener('click', () => {
          const id = card.getAttribute('data-exp-id');
          const found = EXPERIENCES.find((e) => e.id === id);
          if (found) this.setExperience(found);
        });
      });

      document.getElementById('warp-btn-open-mirror')?.addEventListener('click', () => {
        this.launchMirror();
      });
    }

    setExperience(exp) {
      this.activeExperience = exp;
      this.renderDrawer();
      const triggerBtn = document.getElementById('warp-trigger-btn');
      if (triggerBtn) {
        triggerBtn.innerHTML = `
          <span style="width: 6px; height: 6px; border-radius: 1px; background: #ffffff;"></span>
          <span style="font-family: 'Cal Sans', sans-serif; font-size: 13px;">Warp Studio</span>
          <span style="color: #777777;">&bull;</span>
          <span style="color: #aaaaaa; font-size: 11px;">${this.activeExperience.name}</span>
        `;
      }
      if (this.options.onFlagsUpdate) this.options.onFlagsUpdate();
    }

    getFlag(key) {
      if (key === 'modern_express_checkout') {
        return this.activeExperience.isModern;
      }
      return false;
    }

    launchMirror() {
      const urlA = new URL(window.location.href);
      urlA.searchParams.set('__warp_variant', 'A');

      const urlB = new URL(window.location.href);
      urlB.searchParams.set('__warp_variant', 'B');

      this.mirror.open({
        variantAUrl: urlA.toString(),
        variantBUrl: urlB.toString(),
        initialSplit: 50
      });
    }
  }

  global.FlagsmithWarp = {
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
