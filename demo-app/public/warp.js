/**
 * Flagsmith Warp Client Engine (Unslopped & Polished)
 * Interactive Split-Screen Mirror, Persona Simulator & Time-Travel Flight Recorder
 */

(function (global) {
  const DEFAULT_PERSONAS = [
    {
      id: 'enterprise_us',
      name: 'Sarah Connor',
      role: 'Staff Infrastructure Engineer',
      identity: 'sarah_corp_us_9942',
      tier: 'Enterprise',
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
      role: 'Backend Contributor',
      identity: 'lukas_dev_de_102',
      tier: 'Free',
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
      role: 'Lead Architect',
      identity: 'aisha_vip_uk_771',
      tier: 'Pro',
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
      role: 'Unauthenticated visitor',
      identity: 'anon_guest_4821',
      tier: 'Guest',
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
        background: #06070a;
        display: flex;
        flex-direction: column;
        user-select: none;
        animation: warpFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      `;

      // Top comparison control bar
      const topBar = document.createElement('div');
      topBar.style.cssText = `
        height: 52px;
        background: #06070a;
        border-bottom: 1px solid rgba(238, 240, 245, 0.08);
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 24px;
        color: #ededf2;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      topBar.innerHTML = `
        <div style="display: flex; align-items: center; gap: 16px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #38bdf8;"></div>
            <span style="font-family: 'Cal Sans', sans-serif; font-size: 15px; letter-spacing: -0.01em;">Warp Split-Screen Studio</span>
          </div>

          <div style="height: 14px; width: 1px; background: rgba(238, 240, 245, 0.12);"></div>

          <div style="display: flex; align-items: center; gap: 12px; font-size: 12px;">
            <div style="display: flex; align-items: center; gap: 6px; background: #0f1219; border: 1px solid rgba(148, 163, 184, 0.2); padding: 3px 10px; border-radius: 4px;">
              <span style="color: #94a3b8;">&bull; Left:</span>
              <span style="color: #cbd5e1; font-weight: 500;">Baseline (Free &bull; Monthly &bull; 3-Step)</span>
            </div>
            <span style="color: #6b7385; font-size: 11px; font-family: ui-monospace, monospace;">VS</span>
            <div style="display: flex; align-items: center; gap: 6px; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.25); padding: 3px 10px; border-radius: 4px;">
              <span style="color: #38bdf8;">&bull; Right:</span>
              <span style="color: #7dd3fc; font-weight: 500;">Experiment (Enterprise &bull; Annual &bull; 1-Click)</span>
            </div>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 14px;">
          <span id="warp-split-counter" style="color: #9aa1b2; font-size: 12px; font-family: ui-monospace, monospace; background: #0f1219; border: 1px solid rgba(238, 240, 245, 0.08); padding: 3px 8px; border-radius: 4px;">
            50% / 50%
          </span>
          <button id="warp-btn-snap" style="background: #181d28; color: #9aa1b2; border: 1px solid rgba(238, 240, 245, 0.08); padding: 5px 12px; border-radius: 6px; font-size: 11px; cursor: pointer; transition: background 120ms;">
            Reset 50/50
          </button>
          <button id="warp-btn-close" style="background: transparent; color: #ededf2; border: 1px solid rgba(238, 240, 245, 0.16); padding: 5px 14px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer; transition: background 120ms;">
            Exit Mirror (ESC)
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
      `;

      // Pane A (Left / Baseline)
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

      // Pane B (Right / Experiment)
      const paneB = document.createElement('div');
      paneB.id = 'warp-pane-b';
      paneB.style.cssText = `
        position: absolute;
        top: 0;
        right: 0;
        height: 100%;
        width: ${100 - this.splitPercentage}%;
        overflow: hidden;
        border-left: 1px solid rgba(56, 189, 248, 0.2);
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

      // Draggable divider
      const divider = document.createElement('div');
      divider.id = 'warp-divider-line';
      divider.style.cssText = `
        position: absolute;
        top: 0;
        left: calc(${this.splitPercentage}% - 2px);
        width: 4px;
        height: 100%;
        background: #38bdf8;
        cursor: col-resize;
        z-index: 50;
        transition: background 120ms;
      `;

      const knob = document.createElement('div');
      knob.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #06070a;
        border: 1.5px solid #38bdf8;
        color: #38bdf8;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
        font-family: ui-monospace, monospace;
        pointer-events: none;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.7);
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

      // Synchronize scroll and hover interactions
      const setupSyncInteractions = () => {
        try {
          const winA = iframeA.contentWindow;
          const winB = iframeB.contentWindow;
          if (winA && winB) {
            // Synchronize Scroll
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

            // Synchronize Card Hover
            ['card-pricing', 'card-checkout', 'card-analytics', 'card-copilot'].forEach((cardId) => {
              const elA = winA.document.getElementById(cardId);
              const elB = winB.document.getElementById(cardId);
              if (elA && elB) {
                elA.addEventListener('mouseenter', () => {
                  elB.style.borderColor = 'rgba(56, 189, 248, 0.4)';
                  elB.style.background = '#141722';
                });
                elA.addEventListener('mouseleave', () => {
                  elB.style.borderColor = '';
                  elB.style.background = '';
                });
                elB.addEventListener('mouseenter', () => {
                  elA.style.borderColor = 'rgba(148, 163, 184, 0.4)';
                  elA.style.background = '#141722';
                });
                elB.addEventListener('mouseleave', () => {
                  elA.style.borderColor = '';
                  elA.style.background = '';
                });
              }
            });
          }
        } catch (e) {}
      };
      iframeA.onload = setupSyncInteractions;
      iframeB.onload = setupSyncInteractions;

      // Divider Dragging
      const updatePosition = (clientX) => {
        const rect = viewportArea.getBoundingClientRect();
        let percent = ((clientX - rect.left) / rect.width) * 100;
        percent = Math.max(8, Math.min(92, percent));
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
        } else if (e.code === 'Space' && (e.target === document.body || e.target === overlay)) {
          e.preventDefault();
          updatePosition(viewportArea.getBoundingClientRect().left + viewportArea.getBoundingClientRect().width / 2);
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
        { name: 'new_checkout_flow', enabled: true, isMultivariate: false, description: 'Express authentication versus form checkout' },
        { name: 'pricing_display', enabled: true, isMultivariate: true, variants: ['annual', 'monthly'], description: 'Annual commitment versus monthly subscription' },
        { name: 'v2_analytics_chart', enabled: true, isMultivariate: true, variants: ['interactive_bar', 'simple_sparkline'], description: 'Detailed queue bars versus aggregated sparkline' },
        { name: 'beta_ai_copilot', enabled: true, isMultivariate: false, description: 'Automated test suite review gate' }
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
        bottom: 24px;
        right: 24px;
        z-index: 999990;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      const triggerBtn = document.createElement('button');
      triggerBtn.id = 'warp-trigger-btn';
      triggerBtn.style.cssText = `
        background: #06070a;
        color: #ededf2;
        border: 1px solid rgba(238, 240, 245, 0.16);
        border-radius: 8px;
        padding: 8px 14px;
        font-size: 13px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
      `;
      triggerBtn.innerHTML = `
        <span style="width: 6px; height: 6px; border-radius: 50%; background: #38bdf8;"></span>
        <span style="font-family: 'Cal Sans', sans-serif; font-size: 14px;">Warp Studio</span>
        <span style="color: #6b7385; font-size: 12px;">&bull; ${this.activePersona.name}</span>
      `;

      triggerBtn.onclick = () => this.toggleDrawer();

      const drawer = document.createElement('div');
      drawer.id = 'warp-drawer';
      drawer.style.cssText = `
        position: absolute;
        bottom: 46px;
        right: 0;
        width: 380px;
        max-height: 80vh;
        background: #06070a;
        border: 1px solid rgba(238, 240, 245, 0.12);
        border-radius: 12px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6);
        display: none;
        flex-direction: column;
        overflow: hidden;
        color: #ededf2;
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
        <div style="padding: 14px 16px; border-bottom: 1px solid rgba(238, 240, 245, 0.08); display: flex; justify-content: space-between; align-items: baseline;">
          <div>
            <div style="font-family: 'Cal Sans', sans-serif; font-size: 15px; letter-spacing: -0.01em;">Warp Studio</div>
            <div style="font-size: 11px; color: #6b7385;">Feature flag & cohort simulation</div>
          </div>
          <button id="warp-drawer-close" style="background: none; border: none; color: #6b7385; font-size: 16px; cursor: pointer;">&times;</button>
        </div>

        <div style="padding: 12px 16px; background: #0b0d14; border-bottom: 1px solid rgba(238, 240, 245, 0.08); display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 12px; font-weight: 500;">Live split-screen</div>
            <div style="font-size: 11px; color: #6b7385;">Compare Baseline vs Experiment side-by-side</div>
          </div>
          <button id="warp-btn-open-mirror" style="background: #ededf2; color: #06070a; border: none; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer;">
            Launch mirror
          </button>
        </div>

        <div style="padding: 16px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 16px; max-height: calc(80vh - 130px);">
          <div>
            <div style="font-size: 11px; font-family: ui-monospace, monospace; color: #6b7385; text-transform: uppercase; margin-bottom: 8px;">
              Active cohort
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${DEFAULT_PERSONAS.map((p) => `
                <div class="warp-persona-card" data-persona-id="${p.id}" style="
                  background: ${this.activePersona.id === p.id ? '#181d28' : '#0f1219'};
                  border: 1px solid ${this.activePersona.id === p.id ? 'rgba(56, 189, 248, 0.3)' : 'rgba(238, 240, 245, 0.06)'};
                  border-radius: 6px;
                  padding: 8px 10px;
                  cursor: pointer;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                ">
                  <div>
                    <div style="font-size: 12px; font-weight: 500; color: ${this.activePersona.id === p.id ? '#38bdf8' : '#ededf2'};">${p.name}</div>
                    <div style="font-size: 11px; color: #6b7385;">${p.role}</div>
                  </div>
                  <span style="font-family: ui-monospace, monospace; font-size: 10px; color: #9aa1b2;">${p.tier}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div>
            <div style="font-size: 11px; font-family: ui-monospace, monospace; color: #6b7385; text-transform: uppercase; margin-bottom: 8px; display: flex; justify-content: space-between;">
              <span>Overrides</span>
              <span id="warp-btn-reset-flags" style="color: #6b7385; cursor: pointer; text-transform: none;">Reset</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${this.flags.map((flag) => {
                const val = this.getFlag(flag.name);
                return `
                  <div style="background: #0f1219; border: 1px solid rgba(238, 240, 245, 0.06); border-radius: 6px; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-family: ui-monospace, monospace; font-size: 11px; color: #9aa1b2;">${flag.name}</div>
                    <div>
                      ${flag.isMultivariate ? `
                        <select class="warp-flag-select" data-flag="${flag.name}" style="background: #181d28; color: #ededf2; border: 1px solid rgba(238, 240, 245, 0.08); border-radius: 4px; padding: 2px 6px; font-size: 11px; cursor: pointer;">
                          ${flag.variants.map((v) => `
                            <option value="${v}" ${val === v ? 'selected' : ''}>${v}</option>
                          `).join('')}
                        </select>
                      ` : `
                        <button class="warp-flag-toggle" data-flag="${flag.name}" style="
                          background: ${val ? 'rgba(76, 195, 138, 0.15)' : '#181d28'};
                          color: ${val ? '#4cc38a' : '#6b7385'};
                          border: 1px solid ${val ? 'rgba(76, 195, 138, 0.3)' : 'rgba(238, 240, 245, 0.08)'};
                          padding: 2px 8px;
                          border-radius: 4px;
                          font-size: 11px;
                          cursor: pointer;
                        ">
                          ${val ? 'Active' : 'Off'}
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div>
            <button id="warp-btn-qa-snapshot" style="width: 100%; background: #181d28; color: #9aa1b2; border: 1px solid rgba(238, 240, 245, 0.08); padding: 8px; border-radius: 6px; font-size: 12px; cursor: pointer;">
              Copy QA state bundle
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
          <span style="width: 6px; height: 6px; border-radius: 50%; background: #38bdf8;"></span>
          <span style="font-family: 'Cal Sans', sans-serif; font-size: 14px;">Warp Studio</span>
          <span style="color: #6b7385; font-size: 12px;">&bull; ${this.activePersona.name}</span>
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
        variantALabel: 'Lukas Schmidt (Baseline &bull; Community EU)',
        variantBLabel: 'Sarah Connor (Experiment &bull; Enterprise US)',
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
        alert('QA state bundle copied to clipboard.');
      }).catch(() => {
        console.log(text);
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
