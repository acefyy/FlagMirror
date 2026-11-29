export * from './types';
export * from './personas';
export * from './mirror';
export * from './hud';

import { WarpHud, HudOptions } from './hud';

// Convenience auto-initializer
export function initFlagMirror(options: HudOptions = {}): WarpHud {
  const hud = new WarpHud(options);
  if (typeof document !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => hud.mount());
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      hud.mount();
    }
  }
  return hud;
}

export const initFlagsmithWarp = initFlagMirror;
