import { Persona, FlagDefinition, FlagEvaluationEvent, QASnapshot } from './types';
import { DEFAULT_PERSONAS } from './personas';
import { WarpMirror } from './mirror';

export interface HudOptions {
  apiUrl?: string;
  environmentKey?: string;
  initialFlags?: FlagDefinition[];
  onFlagsUpdate?: (flags: Record<string, any>) => void;
  onPersonaUpdate?: (persona: Persona) => void;
}

export class WarpHud {
  private activePersona: Persona = DEFAULT_PERSONAS[0];
  private flags: FlagDefinition[] = [];
  private overrides: Record<string, any> = {};
  private evaluationHistory: FlagEvaluationEvent[] = [];
  private mirror: WarpMirror = new WarpMirror();
  private hudContainer: HTMLElement | null = null;
  private isDrawerOpen = false;
  private options: HudOptions;

  constructor(options: HudOptions = {}) {
    this.options = options;
    this.flags = options.initialFlags || [];
  }

  mount(): void {
    if (this.hudContainer) return;

    const container = document.createElement('div');
    container.id = 'flagsmith-warp-hud';
    container.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999990;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    // Floating Trigger Button
    const triggerBtn = document.createElement('button');
    triggerBtn.id = 'warp-trigger-btn';
    triggerBtn.style.cssText = `
      background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%);
      color: white;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 9999px;
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 10px 25px -5px rgba(2, 132, 199, 0.5), 0 8px 10px -6px rgba(2, 132, 199, 0.3);
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s;
    `;
    triggerBtn.innerHTML = `
      <span style="font-size: 16px;">⚡</span>
      <span>WARP STUDIO</span>
      <span style="background: rgba(0,0,0,0.25); padding: 2px 8px; border-radius: 12px; font-size: 11px;">
        ${this.activePersona.avatar} ${this.activePersona.name.split(' ')[0]}
      </span>
    `;

    triggerBtn.onmouseenter = () => { triggerBtn.style.transform = 'translateY(-2px) scale(1.02)'; };
    triggerBtn.onmouseleave = () => { triggerBtn.style.transform = 'translateY(0) scale(1)'; };
    triggerBtn.onclick = () => this.toggleDrawer();

    // Drawer Container
    const drawer = document.createElement('div');
    drawer.id = 'warp-drawer';
    drawer.style.cssText = `
      position: absolute;
      bottom: 60px;
      right: 0;
      width: 440px;
      max-height: 82vh;
      background: rgba(15, 23, 42, 0.94);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: 16px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 20px rgba(56, 189, 248, 0.15);
      display: none;
      flex-direction: column;
      overflow: hidden;
      color: #f8fafc;
      animation: warpDrawerOpen 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    container.appendChild(drawer);
    container.appendChild(triggerBtn);
    document.body.appendChild(container);
    this.hudContainer = container;

    this.renderDrawerContent();
  }

  private toggleDrawer(): void {
    const drawer = document.getElementById('warp-drawer');
    if (!drawer) return;
    this.isDrawerOpen = !this.isDrawerOpen;
    drawer.style.display = this.isDrawerOpen ? 'flex' : 'none';
    if (this.isDrawerOpen) {
      this.renderDrawerContent();
    }
  }

  renderDrawerContent(): void {
    const drawer = document.getElementById('warp-drawer');
    if (!drawer) return;

    drawer.innerHTML = `
      <!-- Header -->
      <div style="padding: 16px 20px; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center; background: rgba(2, 6, 23, 0.6);">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="color: #38bdf8; font-size: 18px;">⚡</span>
          <div>
            <div style="font-weight: 700; font-size: 14px; letter-spacing: 0.02em;">FLAGSMITH WARP</div>
            <div style="font-size: 11px; color: #94a3b8;">Live Mirror & Simulation Studio</div>
          </div>
        </div>
        <button id="warp-drawer-close" style="background: none; border: none; color: #94a3b8; font-size: 18px; cursor: pointer; padding: 4px;">✕</button>
      </div>

      <!-- Quick Action: Split Screen Mirror -->
      <div style="padding: 14px 20px; background: linear-gradient(90deg, rgba(2, 132, 199, 0.15), rgba(37, 99, 235, 0.15)); border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 600; font-size: 13px; color: #7dd3fc;">🪞 Live Split-Screen Mirror</div>
          <div style="font-size: 11px; color: #94a3b8;">Compare Variant A vs Variant B side-by-side</div>
        </div>
        <button id="warp-btn-open-mirror" style="background: #0284c7; color: white; border: none; padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.4);">
          <span>Launch Mirror</span>
          <span>▶</span>
        </button>
      </div>

      <!-- Scrollable Body -->
      <div style="padding: 16px 20px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 18px; max-height: calc(82vh - 170px);">
        <!-- Section 1: Personas -->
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
                padding: 10px;
                cursor: pointer;
                transition: border 0.15s, background 0.15s;
              ">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                  <span style="font-size: 16px;">${p.avatar}</span>
                  <span style="font-size: 12px; font-weight: 600; color: ${this.activePersona.id === p.id ? '#38bdf8' : '#f8fafc'};">${p.name}</span>
                </div>
                <div style="font-size: 10px; color: #94a3b8; line-height: 1.3;">${p.description}</div>
              </div>
            `).join('')}
          </div>

          <!-- Active Traits Badge Cloud -->
          <div style="margin-top: 10px; background: #090d16; border: 1px solid #1e293b; border-radius: 8px; padding: 10px;">
            <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">Injected Flagsmith User Traits:</div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${Object.entries(this.activePersona.traits).map(([k, v]) => `
                <span style="background: #1e293b; color: #38bdf8; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-family: monospace;">
                  ${k}: <strong>${v}</strong>
                </span>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Section 2: Flag Overrides -->
        <div>
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 8px; display: flex; justify-content: space-between;">
            <span>🚩 Flagsmith Flag Overrides</span>
            <span id="warp-btn-reset-flags" style="color: #f87171; cursor: pointer; text-transform: none; font-size: 11px;">Reset Overrides</span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${this.flags.map((flag) => {
              const currentValue = this.overrides[flag.name] ?? flag.enabled;
              return `
                <div style="background: #0f172a; border: 1px solid #1e293b; border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div style="font-size: 12px; font-weight: 600; color: #e2e8f0; font-family: monospace;">${flag.name}</div>
                    <div style="font-size: 10px; color: #64748b;">${flag.description || 'Feature flag'}</div>
                  </div>
                  <div>
                    ${flag.isMultivariate ? `
                      <select class="warp-flag-select" data-flag="${flag.name}" style="background: #1e293b; color: #38bdf8; border: 1px solid #334155; border-radius: 6px; padding: 4px 8px; font-size: 11px; cursor: pointer;">
                        ${(flag.variants || ['variant_a', 'variant_b']).map((v) => `
                          <option value="${v}" ${currentValue === v ? 'selected' : ''}>${v}</option>
                        `).join('')}
                      </select>
                    ` : `
                      <button class="warp-flag-toggle" data-flag="${flag.name}" style="
                        background: ${currentValue ? '#10b981' : '#334155'};
                        color: white;
                        border: none;
                        padding: 4px 12px;
                        border-radius: 6px;
                        font-size: 11px;
                        font-weight: 600;
                        cursor: pointer;
                      ">
                        ${currentValue ? 'ENABLED' : 'DISABLED'}
                      </button>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Section 3: Time-Travel & QA Snapshot -->
        <div>
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 0.05em; margin-bottom: 8px;">
            ⏱️ Flight Recorder & QA Snapshot
          </div>
          <div style="background: #090d16; border: 1px solid #1e293b; border-radius: 8px; padding: 12px;">
            <div style="font-size: 11px; color: #94a3b8; margin-bottom: 8px;">
              Evaluated <strong>${this.evaluationHistory.length}</strong> flag calls during this session.
            </div>
            <button id="warp-btn-qa-snapshot" style="width: 100%; background: #334155; hover: background: #475569; color: white; border: 1px solid #475569; padding: 8px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
              <span>📸 Copy QA Snapshot (JSON)</span>
            </button>
          </div>
        </div>
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    // Close Drawer
    document.getElementById('warp-drawer-close')?.addEventListener('click', () => this.toggleDrawer());

    // Persona Selection
    const cards = document.querySelectorAll('.warp-persona-card');
    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-persona-id');
        const found = DEFAULT_PERSONAS.find((p) => p.id === id);
        if (found) {
          this.setPersona(found);
        }
      });
    });

    // Flag Toggles
    const toggles = document.querySelectorAll('.warp-flag-toggle');
    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        const flagName = btn.getAttribute('data-flag');
        if (!flagName) return;
        const current = this.overrides[flagName] ?? this.flags.find((f) => f.name === flagName)?.enabled ?? false;
        this.setOverride(flagName, !current);
      });
    });

    // Multivariate Flag Selects
    const selects = document.querySelectorAll('.warp-flag-select');
    selects.forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const flagName = sel.getAttribute('data-flag');
        const target = e.target as HTMLSelectElement;
        if (flagName && target) {
          this.setOverride(flagName, target.value);
        }
      });
    });

    // Reset Overrides
    document.getElementById('warp-btn-reset-flags')?.addEventListener('click', () => {
      this.overrides = {};
      this.renderDrawerContent();
      this.options.onFlagsUpdate?.(this.getActiveFlagsMap());
    });

    // Launch Mirror
    document.getElementById('warp-btn-open-mirror')?.addEventListener('click', () => {
      this.launchMirror();
    });

    // QA Snapshot
    document.getElementById('warp-btn-qa-snapshot')?.addEventListener('click', () => {
      this.exportQASnapshot();
    });
  }

  setPersona(persona: Persona): void {
    this.activePersona = persona;
    // Auto-align flags based on persona
    if (persona.id === 'enterprise_us') {
      this.overrides['new_checkout_flow'] = true;
      this.overrides['pricing_display'] = 'annual';
      this.overrides['v2_analytics_chart'] = 'interactive_bar';
    } else if (persona.id === 'free_eu') {
      this.overrides['new_checkout_flow'] = false;
      this.overrides['pricing_display'] = 'monthly';
      this.overrides['v2_analytics_chart'] = 'simple_sparkline';
    }

    this.renderDrawerContent();

    // Update trigger button label
    const triggerBtn = document.getElementById('warp-trigger-btn');
    if (triggerBtn) {
      triggerBtn.innerHTML = `
        <span style="font-size: 16px;">⚡</span>
        <span>WARP STUDIO</span>
        <span style="background: rgba(0,0,0,0.25); padding: 2px 8px; border-radius: 12px; font-size: 11px;">
          ${this.activePersona.avatar} ${this.activePersona.name.split(' ')[0]}
        </span>
      `;
    }

    this.options.onPersonaUpdate?.(persona);
    this.options.onFlagsUpdate?.(this.getActiveFlagsMap());
  }

  setOverride(flagName: string, value: any): void {
    this.overrides[flagName] = value;
    this.recordEvaluation(flagName, value, false);
    this.renderDrawerContent();
    this.options.onFlagsUpdate?.(this.getActiveFlagsMap());
  }

  recordEvaluation(flagName: string, value: any, isMultivariate: boolean = false): void {
    const now = new Date();
    this.evaluationHistory.push({
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      timeFormatted: now.toLocaleTimeString(),
      flagName,
      value,
      isMultivariate,
      traits: { ...this.activePersona.traits },
      personaName: this.activePersona.name
    });
  }

  getActiveFlagsMap(): Record<string, any> {
    const result: Record<string, any> = {};
    for (const f of this.flags) {
      result[f.name] = this.overrides[f.name] ?? f.value ?? f.enabled;
    }
    return result;
  }

  launchMirror(): void {
    const currentUrl = new URL(window.location.href);
    
    // Variant A: Baseline Free Tier
    currentUrl.searchParams.set('__warp_variant', 'A');
    currentUrl.searchParams.set('__warp_persona', 'free_eu');
    const urlA = currentUrl.toString();

    // Variant B: Experiment Enterprise Tier
    currentUrl.searchParams.set('__warp_variant', 'B');
    currentUrl.searchParams.set('__warp_persona', 'enterprise_us');
    const urlB = currentUrl.toString();

    this.mirror.open({
      variantALabel: 'Baseline: Free Tier (Monthly / Legacy Checkout)',
      variantBLabel: 'Experiment: Enterprise (Annual / Instant Checkout)',
      variantAUrl: urlA,
      variantBUrl: urlB,
      initialSplit: 50
    });
  }

  exportQASnapshot(): void {
    const snapshot: QASnapshot = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      activePersona: this.activePersona,
      overrides: this.overrides,
      activeFlags: this.getActiveFlagsMap(),
      evaluationHistory: this.evaluationHistory.slice(-20),
      environment: {
        url: window.location.href,
        userAgent: navigator.userAgent,
        viewport: { width: window.innerWidth, height: window.innerHeight }
      }
    };

    const text = JSON.stringify(snapshot, null, 2);
    navigator.clipboard.writeText(text).then(() => {
      alert('✔ QA Snapshot copied to clipboard! Ready to paste into Jira / GitHub Issue.');
    }).catch(() => {
      console.log('QA Snapshot JSON:', text);
      alert('QA Snapshot printed to browser console!');
    });
  }
}
