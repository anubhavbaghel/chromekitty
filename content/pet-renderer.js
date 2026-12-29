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

    @keyframes kitty-cloud-shake {
      0%   { transform: translate(-50%, -50%) scale(0.96) rotate(-4deg); }
      25%  { transform: translate(-47%, -53%) scale(1.04) rotate(5deg); }
      50%  { transform: translate(-53%, -48%) scale(0.98) rotate(-6deg); }
      75%  { transform: translate(-49%, -52%) scale(1.06) rotate(4deg); }
      100% { transform: translate(-50%, -50%) scale(0.96) rotate(-4deg); }
    }

    @keyframes kitty-cloud-spin {
      0%   { transform: rotate(0deg) scale(1); }
      50%  { transform: rotate(180deg) scale(1.06); }
      100% { transform: rotate(360deg) scale(1); }
    }

    @keyframes kitty-cloud-pop {
      0%   { transform: translate(-50%, -50%) scale(0.2); opacity: 0; }
      20%  { transform: translate(-50%, -50%) scale(1.12); opacity: 1; }
      85%  { transform: translate(-50%, -50%) scale(1.0); opacity: 1; }
      100% { transform: translate(-50%, -50%) scale(1.35); opacity: 0; }
    }

    @keyframes kitty-comic-burst {
      0%, 100% { opacity: 0; transform: scale(0.5) rotate(-12deg); }
      35%, 65% { opacity: 1; transform: scale(1.15) rotate(8deg); }
    }

    .kitty-fight-cloud {
      position: fixed;
      width: 170px;
      height: 132px;
      pointer-events: none;
      z-index: 2147483646;
      transform: translate(-50%, -50%);
      animation: kitty-cloud-shake 0.16s linear infinite;
    }

    .kitty-fight-cloud.is-fading {
      animation: kitty-cloud-pop 0.35s ease-out forwards;
    }

    .kitty-fight-cloud svg {
      width: 100%;
      height: 100%;
      filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.25));
    }

    .kitty-cloud-spin {
      transform-origin: 85px 68px;
      animation: kitty-cloud-spin 0.65s linear infinite;
    }

    .kitty-comic-word {
      position: absolute;
      font-family: "Comic Sans MS", "Trebuchet MS", system-ui, sans-serif;
      font-weight: 900;
      font-size: 13px;
      letter-spacing: 0.03em;
      color: #ff4757;
      text-shadow: -1.5px -1.5px 0 #fff, 1.5px -1.5px 0 #fff, -1.5px 1.5px 0 #fff, 1.5px 1.5px 0 #fff;
      animation: kitty-comic-burst 0.55s ease-in-out infinite;
      user-select: none;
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
      this.petSize = PET_SIZE;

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

    showFightCloud(centerX, centerY, durationMs = 1900) {
      this.hideFightCloud();
      if (!this.shadow) {
        return;
      }
      const el = document.createElement('div');
      el.className = 'kitty-fight-cloud';
      el.style.left = `${Math.round(centerX)}px`;
      el.style.top = `${Math.round(centerY)}px`;

      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 170 132');

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'kitty-cloud-spin');

      const puffs = [
        [85, 68, 42, '#f7f3ee'],
        [48, 66, 30, '#ffffff'],
        [122, 64, 31, '#fffaf2'],
        [66, 40, 29, '#fffdf9'],
        [106, 40, 28, '#f5efe6'],
        [64, 92, 27, '#ede6dc'],
        [108, 92, 28, '#f8f4ee'],
        [85, 34, 24, '#ffffff']
      ];
      puffs.forEach(([cx, cy, r, fill]) => {
        const c = document.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', String(cx));
        c.setAttribute('cy', String(cy));
        c.setAttribute('r', String(r));
        c.setAttribute('fill', fill);
        c.setAttribute('stroke', '#33283d');
        c.setAttribute('stroke-width', '3');
        g.appendChild(c);
      });

      const core = document.createElementNS(SVG_NS, 'ellipse');
      core.setAttribute('cx', '85');
      core.setAttribute('cy', '66');
      core.setAttribute('rx', '52');
      core.setAttribute('ry', '36');
      core.setAttribute('fill', '#fffdf8');
      g.appendChild(core);

      const parts = [
        ['polygon', { points: '34,42 22,18 52,32', fill: '#ffffff', stroke: '#33283d', 'stroke-width': '2.6', 'stroke-linejoin': 'round' }],
        ['polygon', { points: '132,38 148,14 118,28', fill: '#2a2034', stroke: '#120b18', 'stroke-width': '2.6', 'stroke-linejoin': 'round' }],
        ['ellipse', { cx: '20', cy: '76', rx: '13', ry: '9', fill: '#ffffff', stroke: '#33283d', 'stroke-width': '2.4' }],
        ['ellipse', { cx: '150', cy: '78', rx: '13', ry: '9', fill: '#2a2034', stroke: '#120b18', 'stroke-width': '2.4' }],
        ['path', { d: 'M55 62 Q72 48 92 64 T118 58', fill: 'none', stroke: '#d6c8bc', 'stroke-width': '3', 'stroke-linecap': 'round' }],
        ['path', { d: 'M52 78 Q74 90 98 76 T120 82', fill: 'none', stroke: '#d6c8bc', 'stroke-width': '2.5', 'stroke-linecap': 'round' }]
      ];
      parts.forEach(([tag, attrs]) => {
        const node = document.createElementNS(SVG_NS, tag);
        Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
        g.appendChild(node);
      });

      svg.appendChild(g);
      el.appendChild(svg);

      const bursts = [
        ['POW!', '12px', '-6px', '0s', '#ff4757'],
        ['✦', '128px', '4px', '0.18s', '#ffa502'],
        ['BAP!', '108px', '96px', '0.32s', '#ff6b81'],
        ['★', '8px', '94px', '0.42s', '#ffd32a']
      ];
      bursts.forEach(([text, left, top, delay, color]) => {
        const span = document.createElement('span');
        span.className = 'kitty-comic-word';
        span.textContent = text;
        span.style.left = left;
        span.style.top = top;
        span.style.color = color;
        span.style.animationDelay = delay;
        el.appendChild(span);
      });

      this.shadow.appendChild(el);
      this.fightCloud = el;

      this.fightCloudTimerId = setTimeout(() => {
        this.hideFightCloud(true);
      }, durationMs);
    }

    hideFightCloud(animate = false) {
      if (this.fightCloudTimerId) {
        clearTimeout(this.fightCloudTimerId);
        this.fightCloudTimerId = null;
      }
      if (!this.fightCloud) {
        return;
      }
      const el = this.fightCloud;
      this.fightCloud = null;
      if (animate) {
        el.classList.add('is-fading');
        setTimeout(() => el.remove(), 340);
      } else {
        el.remove();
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
