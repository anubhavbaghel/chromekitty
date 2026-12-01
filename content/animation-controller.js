(() => {
  'use strict';

  const SpriteRenderer = globalThis.ChromeKittySpriteRenderer;

  class AnimationController {
    constructor(petElement, options = {}) {
      this.petElement = petElement;
      this.onRenderModeChange = options.onRenderModeChange || null;
      this.blinkTimeoutId = null;
      this.blinkEndTimeoutId = null;
      this.interactTimeoutId = null;
      this.running = false;
      this.interacting = false;
      this.usingSprites = false;

      if (SpriteRenderer && options.spriteElement) {
        this.spriteRenderer = new SpriteRenderer({
          imgElement: options.spriteElement,
          onSpriteReady: () => {
            this.usingSprites = true;
            if (typeof this.onRenderModeChange === 'function') {
              this.onRenderModeChange('sprite');
            }
          },
          onFallback: () => {
            this.usingSprites = false;
            if (typeof this.onRenderModeChange === 'function') {
              this.onRenderModeChange('svg');
            }
          }
        });
      } else {
        this.spriteRenderer = null;
      }
    }

    start() {
      if (this.running) {
        return;
      }
      this.running = true;
      this.petElement.classList.add('state-idle');

      if (this.spriteRenderer) {
        this.spriteRenderer.play('idle', { fallbackOnMissing: true });
      }
      this.scheduleNextBlink();
    }

    stop() {
      this.running = false;
      this.interacting = false;
      this.petElement.classList.remove('state-idle', 'is-blinking', 'state-interact');
      if (this.spriteRenderer) {
        this.spriteRenderer.stop();
      }
      if (this.blinkTimeoutId !== null) {
        clearTimeout(this.blinkTimeoutId);
        this.blinkTimeoutId = null;
      }
      if (this.blinkEndTimeoutId !== null) {
        clearTimeout(this.blinkEndTimeoutId);
        this.blinkEndTimeoutId = null;
      }
      if (this.interactTimeoutId !== null) {
        clearTimeout(this.interactTimeoutId);
        this.interactTimeoutId = null;
      }
    }

    destroy() {
      this.stop();
      if (this.spriteRenderer) {
        this.spriteRenderer.destroy();
        this.spriteRenderer = null;
      }
    }

    scheduleNextBlink() {
      if (!this.running) {
        return;
      }
      const delay = 2400 + Math.floor(Math.random() * 2600);
      this.blinkTimeoutId = setTimeout(() => {
        this.triggerBlink();
      }, delay);
    }

    triggerBlink() {
      if (!this.running) {
        return;
      }
      if (!this.interacting) {
        if (this.usingSprites && this.spriteRenderer) {
          this.spriteRenderer.play('blink', {
            onComplete: () => {
              if (this.running && !this.interacting) {
                this.spriteRenderer.play('idle', { force: true });
              }
            }
          });
          this.scheduleNextBlink();
          return;
        }

        this.petElement.classList.add('is-blinking');
        this.blinkEndTimeoutId = setTimeout(() => {
          this.petElement.classList.remove('is-blinking');
          this.scheduleNextBlink();
        }, 160);
      } else {
        this.scheduleNextBlink();
      }
    }

    triggerInteract() {
      if (!this.running) {
        return;
      }
      this.interacting = true;

      this.petElement.classList.remove('is-blinking');
      this.petElement.classList.remove('state-interact');
      // Force reflow so rapid clicks replay the bounce animation
      void this.petElement.offsetWidth;
      this.petElement.classList.add('state-interact');

      if (this.interactTimeoutId !== null) {
        clearTimeout(this.interactTimeoutId);
      }
      this.interactTimeoutId = setTimeout(() => {
        this.petElement.classList.remove('state-interact');
        this.interacting = false;
        this.interactTimeoutId = null;
      }, 700);

      if (this.usingSprites && this.spriteRenderer) {
        this.spriteRenderer.play('paw', {
          force: true,
          onComplete: () => {
            if (this.running) {
              this.spriteRenderer.play('idle', { force: true });
            }
          }
        });
      }
    }

    async playAutonomous(name, options = {}) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer) {
        if (typeof options.onComplete === 'function') {
          options.onComplete();
        }
        return false;
      }

      const played = await this.spriteRenderer.play(name, {
        onComplete: () => {
          if (this.running && !this.interacting) {
            this.spriteRenderer.play('idle', { force: true });
          }
          if (typeof options.onComplete === 'function') {
            options.onComplete();
          }
        }
      });

      if (!played && typeof options.onComplete === 'function') {
        options.onComplete();
      }
      return played;
    }

    cancelAutonomous() {
      if (this.running && this.usingSprites && this.spriteRenderer) {
        this.spriteRenderer.play('idle', { force: true });
      }
    }
  }

  globalThis.ChromeKittyAnimationController = AnimationController;
})();
