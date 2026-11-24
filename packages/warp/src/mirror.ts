/**
 * Flagsmith Warp - Interactive Live Split-Screen Mirror
 * Enables side-by-side rendering and comparison of two Flagsmith feature flag variants
 * on a live web application with a draggable divider and synchronized scrolling.
 */

export interface MirrorOptions {
  variantALabel?: string;
  variantBLabel?: string;
  variantAUrl: string;
  variantBUrl: string;
  initialSplit?: number; // percentage (0 - 100)
  onClose?: () => void;
}

export class WarpMirror {
  private overlayElement: HTMLElement | null = null;
  private isDragging = false;
  private splitPercentage = 50;
  private syncScrollEnabled = true;
  private isSyncingScroll = false;

  open(options: MirrorOptions): void {
    if (this.overlayElement) return;

    this.splitPercentage = options.initialSplit ?? 50;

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

    // Inject CSS keyframes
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
        text-transform: uppercase;
      }
      .warp-divider:hover {
        background: #38bdf8 !important;
        box-shadow: 0 0 15px rgba(56, 189, 248, 0.8) !important;
      }
    `;
    overlay.appendChild(styleTag);

    // 1. Top Control Bar
    const topBar = document.createElement('div');
    topBar.style.cssText = `
      height: 52px;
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
          <span class="warp-badge" style="background: rgba(59, 130, 246, 0.2); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.4);">
            ◀ Left: ${options.variantALabel || 'Variant A (Baseline)'}
          </span>
          <span style="color: #64748b; font-size: 12px;">VS</span>
          <span class="warp-badge" style="background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4);">
            ▶ Right: ${options.variantBLabel || 'Variant B (Experiment / Persona)'}
          </span>
        </div>
      </div>

      <div style="display: flex; align-items: center; gap: 14px;">
        <span id="warp-split-counter" style="color: #94a3b8; font-size: 12px; font-family: monospace;">
          Split: 50% / 50%
        </span>
        <button id="warp-btn-snap" style="background: #1e293b; color: #cbd5e1; border: 1px solid #334155; padding: 4px 10px; border-radius: 6px; font-size: 11px; cursor: pointer;">
          ⟲ Reset 50/50
        </button>
        <button id="warp-btn-close" style="background: #ef4444; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px;">
          ✕ Exit Mirror (ESC)
        </button>
      </div>
    `;

    // 2. Viewport Area (Dual Panes + Draggable Divider)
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

    // Pane A (Left)
    const paneA = document.createElement('div');
    paneA.id = 'warp-pane-a';
    paneA.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      height: 100%;
      width: ${this.splitPercentage}%;
      overflow: hidden;
      border-right: 1px solid rgba(56, 189, 248, 0.3);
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

    // Pane B (Right)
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

    // Draggable Divider Line & Knob
    const divider = document.createElement('div');
    divider.className = 'warp-divider';
    divider.id = 'warp-divider-line';
    divider.style.cssText = `
      position: absolute;
      top: 0;
      left: calc(${this.splitPercentage}% - 3px);
      width: 6px;
      height: 100%;
      background: #0284c7;
      cursor: col-resize;
      z-index: 50;
      transition: background 0.15s, box-shadow 0.15s;
    `;

    // Handle button in the center of divider
    const knob = document.createElement('div');
    knob.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #0284c7;
      border: 3px solid #f8fafc;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6);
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

    // Synchronize scrolling between iframes
    const setupSyncScroll = () => {
      try {
        const docA = iframeA.contentWindow;
        const docB = iframeB.contentWindow;

        if (docA && docB) {
          docA.addEventListener('scroll', () => {
            if (!this.syncScrollEnabled || this.isSyncingScroll) return;
            this.isSyncingScroll = true;
            docB.scrollTo(docA.scrollX, docA.scrollY);
            requestAnimationFrame(() => (this.isSyncingScroll = false));
          });

          docB.addEventListener('scroll', () => {
            if (!this.syncScrollEnabled || this.isSyncingScroll) return;
            this.isSyncingScroll = true;
            docA.scrollTo(docB.scrollX, docB.scrollY);
            requestAnimationFrame(() => (this.isSyncingScroll = false));
          });
        }
      } catch (err) {
        // Cross-origin fallback
      }
    };

    iframeA.onload = setupSyncScroll;
    iframeB.onload = setupSyncScroll;

    // Dragger interaction
    const updatePosition = (clientX: number) => {
      const rect = viewportArea.getBoundingClientRect();
      let percent = ((clientX - rect.left) / rect.width) * 100;
      percent = Math.max(5, Math.min(95, percent));
      this.splitPercentage = Math.round(percent);

      paneA.style.width = `${this.splitPercentage}%`;
      paneB.style.width = `${100 - this.splitPercentage}%`;
      divider.style.left = `calc(${this.splitPercentage}% - 3px)`;

      const counter = document.getElementById('warp-split-counter');
      if (counter) {
        counter.textContent = `Split: ${this.splitPercentage}% / ${100 - this.splitPercentage}%`;
      }
    };

    divider.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.isDragging = true;
      // Disable iframe pointer events during drag for smooth tracking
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

    // Reset snap
    document.getElementById('warp-btn-snap')?.addEventListener('click', () => {
      updatePosition(viewportArea.getBoundingClientRect().left + viewportArea.getBoundingClientRect().width / 2);
    });

    // Close button
    const closeBtn = document.getElementById('warp-btn-close');
    closeBtn?.addEventListener('click', () => {
      this.close();
      options.onClose?.();
    });

    // ESC key listener
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.close();
        options.onClose?.();
        window.removeEventListener('keydown', onKeyDown);
      }
    };
    window.addEventListener('keydown', onKeyDown);
  }

  close(): void {
    if (this.overlayElement) {
      this.overlayElement.remove();
      this.overlayElement = null;
    }
  }

  isOpen(): boolean {
    return this.overlayElement !== null;
  }
}
