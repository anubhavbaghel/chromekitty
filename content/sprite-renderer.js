(() => {
  'use strict';

  const Registry = globalThis.ChromeKittyAnimationRegistry;

  class SpriteRenderer {
    constructor({ imgElement, character = 'orange', onSpriteReady, onFallback }) {
      this.imgElement = imgElement;
      this.character = ['white', 'black'].includes(character) ? character : 'orange';
      this.onSpriteReady = onSpriteReady;
      this.onFallback = onFallback;

      this.cache = new Map(); // `${character}:${animationName}` -> string[] (resolved URLs) | null (missing)
      this.currentAnim = null;
      this.currentFrames = null;
      this.currentFrameIndex = -1;
      this.onCompleteCallback = null;

      this.rafId = null;
      this.loopDelayTimerId = null;
      this.lastTimestamp = 0;
      this.accumulator = 0;
      this.isPlaying = false;
      this.isDestroyed = false;
      this.hasReadySprite = false;

      this.tick = this.tick.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    resolveUrl(relativePath) {
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id && chrome.runtime.getURL) {
          return chrome.runtime.getURL(relativePath);
        }
      } catch (_) {
        // Extension context invalidated after reload
      }
      return relativePath;
    }

    preloadAnimation(animDef) {
      const cacheKey = `${animDef.character || this.character}:${animDef.name}`;
      if (this.cache.has(cacheKey)) {
        return Promise.resolve(this.cache.get(cacheKey));
      }

      const urls = animDef.frames.map((p) => this.resolveUrl(p));
      const checks = urls.map((url) => new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
      }));

      return Promise.all(checks).then((results) => {
        const allLoaded = results.length > 0 && results.every(Boolean);
        const value = allLoaded ? urls : null;
        this.cache.set(cacheKey, value);
        return value;
      });
    }

    async setCharacter(character) {
      const next = ['white', 'black'].includes(character) ? character : 'orange';
      if (this.character === next) {
        return;
      }
      this.character = next;
      if (this.currentAnim && this.isPlaying) {
        await this.play(this.currentAnim.name, {
          force: true,
          loop: this.currentAnim.loop,
          fps: this.currentAnim.fps,
          onComplete: this.onCompleteCallback
        });
      }
    }

    async play(animationName, options = {}) {
      if (this.isDestroyed) {
        return false;
      }

      const animDef = Registry.getAnimation(animationName, this.character);
      if (!animDef) {
        if (options.fallbackOnMissing && !this.hasReadySprite && typeof this.onFallback === 'function') {
          this.onFallback();
        }
        return false;
      }

      // Respect priority unless force is set
      if (
        !options.force &&
        this.isPlaying &&
        this.currentAnim &&
        this.currentAnim.priority > animDef.priority
      ) {
        return false;
      }

      const urls = await this.preloadAnimation(animDef);
      if (this.isDestroyed) {
        return false;
      }

      if (!urls) {
        if (options.fallbackOnMissing && !this.hasReadySprite && typeof this.onFallback === 'function') {
          this.onFallback();
        }
        return false;
      }

      this.currentAnim = {
        ...animDef,
        fps: options.fps || animDef.fps,
        loop: typeof options.loop === 'boolean' ? options.loop : animDef.loop
      };
      this.currentFrames = urls;
      this.currentFrameIndex = -1;
      this.accumulator = 0;
      this.lastTimestamp = 0;
      this.onCompleteCallback = options.onComplete || animDef.onComplete || null;

      this.applyFrame(0);
      this.hasReadySprite = true;

      if (typeof this.onSpriteReady === 'function') {
        this.onSpriteReady();
      }

      this.isPlaying = true;
      this.stopLoop();
      this.startLoop();
      return true;
    }

    applyFrame(index) {
      if (!this.imgElement || !this.currentFrames || index === this.currentFrameIndex) {
        return;
      }
      this.currentFrameIndex = index;
      this.imgElement.src = this.currentFrames[index];
    }

    startLoop() {
      if (this.rafId !== null || this.loopDelayTimerId !== null || document.hidden || !this.isPlaying || this.isDestroyed) {
        return;
      }
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }

    stopLoop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.loopDelayTimerId !== null) {
        clearTimeout(this.loopDelayTimerId);
        this.loopDelayTimerId = null;
      }
    }

    tick(timestamp) {
      this.rafId = null;
      if (!this.isPlaying || this.isDestroyed || document.hidden || !this.currentAnim) {
        return;
      }

      const delta = Math.min(timestamp - this.lastTimestamp, 250);
      this.lastTimestamp = timestamp;
      this.accumulator += delta;

      const frameDuration = 1000 / this.currentAnim.fps;
      if (this.accumulator >= frameDuration) {
        const steps = Math.floor(this.accumulator / frameDuration);
        this.accumulator -= steps * frameDuration;

        const nextIndex = this.currentFrameIndex + steps;
        if (nextIndex >= this.currentFrames.length) {
          if (this.currentAnim.loop) {
            const loopDelayMs = this.currentAnim.loopDelayMs || 0;
            if (loopDelayMs > 0) {
              this.applyFrame(0);
              this.accumulator = 0;
              this.loopDelayTimerId = setTimeout(() => {
                this.loopDelayTimerId = null;
                if (this.isPlaying && !this.isDestroyed && !document.hidden) {
                  this.startLoop();
                }
              }, loopDelayMs);
              return;
            }
            this.applyFrame(nextIndex % this.currentFrames.length);
          } else {
            this.applyFrame(this.currentFrames.length - 1);
            this.isPlaying = false;
            const cb = this.onCompleteCallback;
            this.onCompleteCallback = null;
            if (typeof cb === 'function') {
              cb(this.currentAnim.name);
            }
            return;
          }
        } else {
          this.applyFrame(nextIndex);
        }
      }

      this.rafId = requestAnimationFrame(this.tick);
    }

    handleVisibilityChange() {
      if (document.hidden) {
        this.stopLoop();
      } else if (this.isPlaying && !this.isDestroyed) {
        this.startLoop();
      }
    }

    stop() {
      this.isPlaying = false;
      this.stopLoop();
      this.currentAnim = null;
      this.currentFrames = null;
      this.currentFrameIndex = -1;
      this.onCompleteCallback = null;
    }

    destroy() {
      this.isDestroyed = true;
      this.stop();
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.cache.clear();
      this.imgElement = null;
    }
  }

  globalThis.ChromeKittySpriteRenderer = SpriteRenderer;
})();
