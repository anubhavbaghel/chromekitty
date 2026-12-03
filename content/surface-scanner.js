(function () {
  'use strict';

  const MIN_LEDGE_WIDTH_PX = 140;
  const MAX_L_EDGE_TOP_RATIO = 0.85;

  class SurfaceScanner {
    constructor() {
      this.surfaces = [];
    }

    scan() {
      const ledges = [];
      if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') {
        return ledges;
      }

      const candidates = document.querySelectorAll(
        'header, video, img, article, section, nav, aside, main, .card, [class*="card"], [id*="hero"], [class*="banner"]'
      );

      for (const el of candidates) {
        if (typeof el.offsetWidth !== 'number' || typeof el.offsetHeight !== 'number') {
          continue;
        }
        if (el.offsetWidth < MIN_LEDGE_WIDTH_PX) {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (!rect.height || rect.width < MIN_LEDGE_WIDTH_PX) {
          continue;
        }
        if (rect.top >= window.innerHeight * MAX_L_EDGE_TOP_RATIO) {
          continue;
        }
        ledges.push({
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height,
          element: el
        });
      }

      this.surfaces = ledges;
      return ledges;
    }

    clear() {
      this.surfaces = [];
    }

    destroy() {
      this.clear();
    }
  }

  globalThis.ChromeKittySurfaceScanner = SurfaceScanner;
})();
