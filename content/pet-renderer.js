(() => {
  'use strict';

  const HOST_ID = 'chrome-kitty-host';
  const PET_SIZE = 120;
  const DEFAULT_MARGIN = 20;
  const FLOOR_MARGIN = 6;

  const SCOPED_CSS = `
    :host {
      all: initial;
      zoom: 1;
    }

    .kitty-wrapper {
      position: fixed;
      left: 0;
      top: 0;
      width: ${PET_SIZE}px;
      height: ${PET_SIZE}px;
      pointer-events: auto;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      z-index: 2147483647;
      transform-origin: center bottom;
      filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.28));
    }

    .kitty-wrapper.is-dragging {
      cursor: grabbing;
    }

    .kitty-wrapper.is-hidden {
      display: none !important;
    }

    .kitty-svg,
    .kitty-sprite {
      display: block;
      width: 100%;
      height: 100%;
      image-rendering: pixelated;
      pointer-events: none;
    }

    .kitty-sprite {
      display: none;
    }

    .kitty-wrapper.is-facing-left .kitty-sprite {
      transform: scaleX(-1);
    }

    .kitty-wrapper.mode-sprite .kitty-sprite {
      display: block;
    }

    .kitty-wrapper.mode-sprite .kitty-svg {
      display: none;
    }

    /* Eye state visibility */
    .kitty-eyes-blink,
    .kitty-eyes-happy {
      display: none;
    }

    .kitty-wrapper.is-blinking .kitty-eyes-open {
      display: none;
    }

    .kitty-wrapper.is-blinking .kitty-eyes-blink {
      display: inline;
    }

    .kitty-wrapper.state-interact .kitty-eyes-open,
    .kitty-wrapper.state-interact .kitty-eyes-blink {
      display: none;
    }

    .kitty-wrapper.state-interact .kitty-eyes-happy {
      display: inline;
    }

    /* Idle breathing animation */
    @keyframes kitty-idle-bob {
      0%, 100% {
        transform: translateY(0px) scaleY(1);
      }
      50% {
        transform: translateY(-2px) scaleY(1.02);
      }
    }

    .kitty-wrapper.state-idle:not(.is-dragging):not(.state-interact) .kitty-svg {
      animation: kitty-idle-bob 2.2s ease-in-out infinite;
    }

    /* Click interaction bounce */
    @keyframes kitty-happy-bounce {
      0% {
        transform: translateY(0px) scale(1, 1);
      }
      25% {
        transform: translateY(-10px) scale(0.95, 1.06);
      }
      50% {
        transform: translateY(0px) scale(1.06, 0.94);
      }
      75% {
        transform: translateY(-4px) scale(0.98, 1.02);
      }
      100% {
        transform: translateY(0px) scale(1, 1);
      }
    }

    .kitty-wrapper.state-interact .kitty-svg,
    .kitty-wrapper.state-interact .kitty-sprite {
      animation: kitty-happy-bounce 0.65s ease-out;
    }

    .kitty-wrapper.is-dragging .kitty-svg,
    .kitty-wrapper.is-dragging .kitty-sprite {
      transform: translateY(-4px) rotate(-3deg) scale(1.03);
      transition: transform 0.12s ease-out;
    }
  `;

  class PetRenderer {
    constructor() {
      this.host = null;
      this.shadow = null;
      this.wrapper = null;
      this.spriteImg = null;
      this.position = null;
    }

    mount() {
      if (this.host && document.documentElement.contains(this.host)) {
        return;
      }

      const existing = document.getElementById(HOST_ID);
      if (existing) {
        existing.remove();
      }

      this.host = document.createElement('div');
      this.host.id = HOST_ID;
      this.host.style.cssText = 'all: initial; zoom: 1; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647;';

      this.shadow = this.host.attachShadow({ mode: 'open' });

      const style = document.createElement('style');
      style.textContent = SCOPED_CSS;

      this.wrapper = document.createElement('div');
      this.wrapper.className = 'kitty-wrapper';
      this.wrapper.setAttribute('role', 'button');
      this.wrapper.setAttribute('aria-label', 'Chrome Kitty pet');

      this.spriteImg = document.createElement('img');
      this.spriteImg.className = 'kitty-sprite';
      this.spriteImg.alt = 'Chrome Kitty';
      this.spriteImg.width = PET_SIZE;
      this.spriteImg.height = PET_SIZE;
      this.spriteImg.draggable = false;

      const svg = globalThis.ChromeKittyAsset.createPetSvg();
      this.wrapper.appendChild(this.spriteImg);
      this.wrapper.appendChild(svg);

      this.shadow.appendChild(style);
      this.shadow.appendChild(this.wrapper);

      document.documentElement.appendChild(this.host);
    }

    unmount() {
      if (this.host && this.host.parentNode) {
        this.host.parentNode.removeChild(this.host);
      }
      this.host = null;
      this.shadow = null;
      this.wrapper = null;
      this.spriteImg = null;
    }

    getPetElement() {
      return this.wrapper;
    }

    getSpriteElement() {
      return this.spriteImg;
    }

    setRenderMode(mode) {
      if (!this.wrapper) {
        return;
      }
      this.wrapper.classList.toggle('mode-sprite', mode === 'sprite');
    }

    setFacing(direction) {
      if (!this.wrapper) {
        return;
      }
      this.wrapper.classList.toggle('is-facing-left', direction === 'left');
    }

    getFloorY() {
      return Math.max(0, window.innerHeight - PET_SIZE - FLOOR_MARGIN);
    }

    getDefaultPosition() {
      const x = Math.max(0, window.innerWidth - PET_SIZE - DEFAULT_MARGIN);
      const y = this.getFloorY();
      return { x, y };
    }

    clampToViewport(x, y) {
      const maxX = Math.max(0, window.innerWidth - PET_SIZE);
      const maxY = Math.max(0, window.innerHeight - PET_SIZE);
      return {
        x: Math.min(Math.max(0, Math.round(x)), maxX),
        y: Math.min(Math.max(0, Math.round(y)), maxY)
      };
    }

    setPosition(pos) {
      if (!this.wrapper) {
        return;
      }
      const target = pos ? this.clampToViewport(pos.x, pos.y) : this.getDefaultPosition();
      this.position = target;
      this.wrapper.style.left = `${target.x}px`;
      this.wrapper.style.top = `${target.y}px`;
    }

    getPosition() {
      return this.position ? { ...this.position } : this.getDefaultPosition();
    }

    setVisible(visible) {
      if (!this.wrapper) {
        return;
      }
      this.wrapper.classList.toggle('is-hidden', !visible);
    }
  }

  globalThis.ChromeKittyRenderer = PetRenderer;
})();
