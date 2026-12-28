(() => {
  'use strict';

  const HOST_ID = 'chrome-kitty-host';
  const PET_SIZE = 120;
  const DEFAULT_MARGIN = 20;
  const FLOOR_MARGIN = 6;
  const BOWL_WIDTH = 40;
  const BOWL_HEIGHT = 24;
  const SVG_NS = 'http://www.w3.org/2000/svg';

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

    .kitty-svg {
      display: none;
    }

    .kitty-sprite {
      display: block;
      object-fit: contain;
    }

    .kitty-wrapper.is-facing-left .kitty-sprite {
      transform: scaleX(-1);
    }

    .kitty-wrapper.mode-svg .kitty-sprite {
      display: none;
    }

    .kitty-wrapper.mode-svg .kitty-svg {
      display: block;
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

    @keyframes kitty-angry-shake {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      20% { transform: translate(-2px, -1px) rotate(-3deg); }
      40% { transform: translate(2px, 1px) rotate(3deg); }
      60% { transform: translate(-2px, 1px) rotate(-2deg); }
      80% { transform: translate(2px, -1px) rotate(2deg); }
    }

    .kitty-wrapper.state-angry {
      filter: drop-shadow(0 0 6px rgba(214, 52, 71, 0.85));
    }

    .kitty-wrapper.state-angry .kitty-sprite,
    .kitty-wrapper.state-angry .kitty-svg {
      animation: kitty-angry-shake 0.18s linear infinite;
    }

    .kitty-wrapper.is-facing-left.state-angry .kitty-sprite {
      transform: scaleX(-1);
    }

    @keyframes kitty-bubble-pop {
      0% {
        opacity: 0;
        transform: translate(-50%, 6px) scale(0.6);
      }
      20% {
        opacity: 1;
        transform: translate(-50%, -2px) scale(1.08);
      }
      35% {
        transform: translate(-50%, 0px) scale(1);
      }
      80% {
        opacity: 1;
        transform: translate(-50%, -3px) scale(1);
      }
      100% {
        opacity: 0;
        transform: translate(-50%, -8px) scale(0.9);
      }
    }

    /* Thought / mood bubble + on-page bowl */
    .kitty-bowl {
      position: absolute;
      width: 40px;
      height: 24px;
      pointer-events: none;
      z-index: 0;
    }

    .kitty-bowl .kitty-bowl-svg {
      display: block;
      width: 40px;
      height: 24px;
    }

    .kitty-laser {
      position: absolute;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: radial-gradient(circle, #ff5a68 0%, #ff1f3f 45%, rgba(255, 31, 63, 0) 70%);
      box-shadow: 0 0 10px 2px rgba(255, 31, 63, 0.8);
      pointer-events: none;
      z-index: 0;
      display: none;
    }

    .kitty-bubble {
      position: absolute;
      left: 50%;
      top: -18px;
      transform: translateX(-50%);
      padding: 2px 6px;
      font-family: "Courier New", Courier, monospace;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.1;
      color: #231b24;
      background-color: #fff6e8;
      border: 2px solid #231b24;
      box-shadow: 2px 2px 0 rgba(35, 27, 36, 0.35);
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      display: none;
    }

    .kitty-bubble.is-visible {
      display: block;
      animation: kitty-bubble-pop 1.3s ease-out forwards;
    }

    .kitty-bubble.is-heart {
      color: #d63447;
    }

    .kitty-bubble.is-angry {
      color: #ffffff;
      background-color: #d63447;
      border-color: #231b24;
    }
  `;

  class PetRenderer {
    constructor(options = {}) {
      this.hostId = options.hostId || HOST_ID;
      this.petSize = PET_SIZE;
      this.host = null;
      this.shadow = null;
      this.wrapper = null;
      this.spriteImg = null;
      this.bowl = null;
      this.bowlFood = null;
      this.laserDot = null;
      this.bubble = null;
      this.bubbleTimeoutId = null;
      this.position = null;
    }

    mount(character = 'white') {
      if (this.host && document.documentElement.contains(this.host)) {
        return;
      }
      this.petSize = character === 'black' ? 60 : PET_SIZE;

      const existing = document.getElementById(this.hostId);
      if (existing) {
        existing.remove();
      }

      this.host = document.createElement('div');
      this.host.id = this.hostId;
      this.host.style.cssText = 'all: initial; zoom: 1; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647;';

      this.shadow = this.host.attachShadow({ mode: 'open' });

      const style = document.createElement('style');
      style.textContent = SCOPED_CSS;

      this.wrapper = document.createElement('div');
      this.wrapper.className = 'kitty-wrapper';
      this.wrapper.style.width = `${this.petSize}px`;
      this.wrapper.style.height = `${this.petSize}px`;
      this.wrapper.setAttribute('role', 'button');
      this.wrapper.setAttribute('aria-label', 'Chrome Kitty pet');

      this.spriteImg = document.createElement('img');
      this.spriteImg.className = 'kitty-sprite';
      this.spriteImg.alt = 'Chrome Kitty';
      this.spriteImg.width = this.petSize;
      this.spriteImg.height = this.petSize;
      this.spriteImg.draggable = false;

      if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function') {
        const masterPath = (character === 'white' || character === 'black')
          ? `assets/sprites/${character}/character/master.png`
          : 'assets/sprites/character/master-final.png';
        this.spriteImg.src = chrome.runtime.getURL(masterPath);
        this.spriteImg.addEventListener('error', () => {
          if (this.wrapper) {
            this.wrapper.classList.add('mode-svg');
          }
        }, { once: true });
      }

      this.bubble = document.createElement('div');
      this.bubble.className = 'kitty-bubble';
      this.bubble.setAttribute('aria-hidden', 'true');

      const svg = globalThis.ChromeKittyAsset.createPetSvg();
      this.wrapper.appendChild(this.bubble);
      this.wrapper.appendChild(this.spriteImg);
      this.wrapper.appendChild(svg);

      this.bowl = this.createBowl();

      this.laserDot = document.createElement('div');
      this.laserDot.className = 'kitty-laser';
      this.laserDot.style.display = 'none';

      this.shadow.appendChild(style);
      this.shadow.appendChild(this.bowl);
      this.shadow.appendChild(this.laserDot);
      this.shadow.appendChild(this.wrapper);

      document.documentElement.appendChild(this.host);
    }

    unmount() {
      if (this.bubbleTimeoutId !== null) {
        clearTimeout(this.bubbleTimeoutId);
        this.bubbleTimeoutId = null;
      }
      if (this.host && this.host.parentNode) {
        this.host.parentNode.removeChild(this.host);
      }
      this.host = null;
      this.shadow = null;
      this.wrapper = null;
      this.spriteImg = null;
      this.bowl = null;
      this.bowlFood = null;
      this.laserDot = null;
      this.bubble = null;
    }

    createBowl() {
      const bowlEl = document.createElement('div');
      bowlEl.className = 'kitty-bowl';
      bowlEl.style.display = 'none';

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'kitty-bowl-svg');
      svg.setAttribute('viewBox', '0 0 40 24');
      svg.setAttribute('width', BOWL_WIDTH);
      svg.setAttribute('height', BOWL_HEIGHT);
      svg.setAttribute('aria-hidden', 'true');

      const saucer = document.createElementNS(SVG_NS, 'ellipse');
      saucer.setAttribute('cx', '20');
      saucer.setAttribute('cy', '21');
      saucer.setAttribute('rx', '17');
      saucer.setAttribute('ry', '6');
      saucer.setAttribute('fill', '#F59645');

      const interior = document.createElementNS(SVG_NS, 'ellipse');
      interior.setAttribute('cx', '20');
      interior.setAttribute('cy', '18');
      interior.setAttribute('rx', '12');
      interior.setAttribute('ry', '4');
      interior.setAttribute('fill', '#FFF5E4');

      const food = document.createElementNS(SVG_NS, 'ellipse');
      food.setAttribute('cx', '20');
      food.setAttribute('cy', '17');
      food.setAttribute('rx', '8');
      food.setAttribute('ry', '3');
      food.setAttribute('fill', '#F7C948');

      svg.appendChild(saucer);
      svg.appendChild(interior);
      svg.appendChild(food);
      this.bowlFood = food;
      bowlEl.appendChild(svg);
      return bowlEl;
    }

    spawnBowl(centerX, floorY, action) {
      if (!this.bowl) {
        return null;
      }
      const margin = 24;
      const maxX = Math.max(margin, window.innerWidth - PET_SIZE - margin);
      const x = Math.min(Math.max(margin, centerX), maxX);
      this.bowl.style.display = 'block';
      this.bowl.style.left = `${Math.round(x - BOWL_WIDTH / 2)}px`;
      this.bowl.style.top = `${Math.round(floorY + PET_SIZE - BOWL_HEIGHT)}px`;
      if (this.bowlFood) {
        this.bowlFood.setAttribute('fill', action === 'drink' ? '#FFFFFF' : '#F7C948');
      }
      return x;
    }

    hideBowl() {
      if (this.bowl) {
        this.bowl.style.display = 'none';
      }
    }

    showLaserDot(x, y) {
      if (!this.laserDot) {
        return;
      }
      this.laserDot.style.display = 'block';
      this.laserDot.style.left = `${Math.round(x - 6)}px`;
      this.laserDot.style.top = `${Math.round(y - 6)}px`;
    }

    hideLaserDot() {
      if (this.laserDot) {
        this.laserDot.style.display = 'none';
      }
    }

    showBubble(symbol, durationMs = 1300) {
      if (!this.bubble) {
        return;
      }
      if (this.bubbleTimeoutId !== null) {
        clearTimeout(this.bubbleTimeoutId);
        this.bubbleTimeoutId = null;
      }
      this.bubble.textContent = symbol;
      this.bubble.classList.toggle('is-heart', symbol === '♥');
      this.bubble.classList.toggle('is-angry', symbol === '💢' || symbol === '>:(' || symbol === 'HISSS!');
      this.bubble.classList.remove('is-visible');
      void this.bubble.offsetWidth;
      this.bubble.classList.add('is-visible');
      this.bubbleTimeoutId = setTimeout(() => {
        if (this.bubble) {
          this.bubble.classList.remove('is-visible');
        }
        this.bubbleTimeoutId = null;
      }, durationMs);
    }

    showThought(symbol, durationMs = 1800) {
      if (!this.bubble) {
        return;
      }
      if (this.bubbleTimeoutId !== null) {
        clearTimeout(this.bubbleTimeoutId);
        this.bubbleTimeoutId = null;
      }
      this.bubble.textContent = symbol;
      this.bubble.classList.toggle('is-heart', symbol === '♥');
      this.bubble.classList.toggle('is-angry', symbol === '💢' || symbol === '>:(' || symbol === 'HISSS!');
      this.bubble.classList.remove('is-visible');
      void this.bubble.offsetWidth;
      this.bubble.classList.add('is-visible');
      this.bubbleTimeoutId = setTimeout(() => {
        if (this.bubble) {
          this.bubble.classList.remove('is-visible');
        }
        this.bubbleTimeoutId = null;
      }, durationMs);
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
      this.wrapper.classList.toggle('mode-svg', mode === 'svg');
      this.wrapper.classList.toggle('mode-sprite', mode === 'sprite');
    }

    setFacing(direction) {
      if (!this.wrapper) {
        return;
      }
      this.wrapper.classList.toggle('is-facing-left', direction === 'left');
    }

    setAngry(angry) {
      if (!this.wrapper) {
        return;
      }
      this.wrapper.classList.toggle('state-angry', Boolean(angry));
    }

    getFloorY() {
      return Math.max(0, window.innerHeight - this.petSize - FLOOR_MARGIN);
    }

    getDefaultPosition() {
      const x = Math.max(0, window.innerWidth - this.petSize - DEFAULT_MARGIN);
      const y = this.getFloorY();
      return { x, y };
    }

    clampToViewport(x, y) {
      const maxX = Math.max(0, window.innerWidth - this.petSize);
      const maxY = Math.max(0, window.innerHeight - this.petSize);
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
