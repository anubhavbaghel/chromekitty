(() => {
  'use strict';

  const SpriteRenderer = globalThis.ChromeKittySpriteRenderer;
  const KittyAudio = globalThis.ChromeKittyAudio;
  const isModernCat = (c) => c === 'white' || c === 'black';

  class AnimationController {
    constructor(petElement, options = {}) {
      this.petElement = petElement;
      this.renderer = options.renderer || null;
      this.onRenderModeChange = options.onRenderModeChange || null;
      this.onPositionSync = typeof options.onPositionSync === 'function' ? options.onPositionSync : null;
      this.onActivityChange = typeof options.onActivityChange === 'function' ? options.onActivityChange : null;
      this.audio = options.audio || KittyAudio || null;
      this.currentFacing = 'right';
      this.blinkTimeoutId = null;
      this.blinkEndTimeoutId = null;
      this.interactTimeoutId = null;
      this.autonomousTimerId = null;
      this.moveRafId = null;
      this.running = false;
      this.interacting = false;
      this.isTestLoop = false;
      this.usingSprites = false;
      this.isChasing = false;
      this.chaseTargetX = 0;
      this.character = ['white', 'black'].includes(options.character) ? options.character : 'orange';

      if (SpriteRenderer && options.spriteElement) {
        this.spriteRenderer = new SpriteRenderer({
          imgElement: options.spriteElement,
          character: this.character,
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
        if (globalThis.ChromeKittyAnimationRegistry) {
          const walkDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('walk', this.character);
          const runDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('run', this.character);
          const stalkDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('stalk', this.character);
          if (walkDef) this.spriteRenderer.preloadAnimation(walkDef);
          if (runDef) this.spriteRenderer.preloadAnimation(runDef);
          if (stalkDef) this.spriteRenderer.preloadAnimation(stalkDef);
        }
      }
      this.scheduleNextBlink();
    }

    async setCharacter(character) {
      const next = ['white', 'black'].includes(character) ? character : 'orange';
      if (this.character === next) {
        return;
      }
      this.character = next;
      if (this.spriteRenderer) {
        await this.spriteRenderer.setCharacter(next);
        if (globalThis.ChromeKittyAnimationRegistry) {
          const walkDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('walk', next);
          const runDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('run', next);
          const stalkDef = globalThis.ChromeKittyAnimationRegistry.getAnimation('stalk', next);
          if (walkDef) this.spriteRenderer.preloadAnimation(walkDef);
          if (runDef) this.spriteRenderer.preloadAnimation(runDef);
          if (stalkDef) this.spriteRenderer.preloadAnimation(stalkDef);
        }
      }
    }

    stop() {
      this.running = false;
      this.interacting = false;
      this.isTestLoop = false;
      this.clearAutonomousHandles();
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
      if (!this.interacting && !this.isTestLoop) {
        if (this.usingSprites && this.spriteRenderer) {
          const currentName = this.spriteRenderer.currentAnim && this.spriteRenderer.currentAnim.name;
          if (currentName !== 'idle' || isModernCat(this.character)) {
            this.scheduleNextBlink();
            return;
          }
          this.spriteRenderer.play('blink', {
            onComplete: () => {
              if (this.running && !this.interacting) {
                const afterName = this.spriteRenderer.currentAnim && this.spriteRenderer.currentAnim.name;
                if (afterName === 'blink') {
                  this.spriteRenderer.play('idle', { force: true });
                }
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

  triggerInteract(petIndex = 0) {
      if (!this.running) {
        return;
      }
      const now = performance.now();
      const isRapid = this.lastClickTime && (now - this.lastClickTime < 450);
      this.lastClickTime = now;

      this.clearAutonomousHandles();
      this.interacting = true;

      if (this.renderer && typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble(isRapid ? '✨' : '♥', 1300);
      }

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
        if (petIndex >= 1) {
          // Petting combo: 2nd+ consecutive pet within the window → knead ("making biscuits")
          this.playSound('purr');
          this.spriteRenderer.play('knead', {
            loop: false,
            force: true,
            onComplete: () => {
              if (this.running) {
                this.spriteRenderer.play('idle', { force: true });
              }
            }
          });
        } else {
          if (isRapid) {
            this.playSound('chime');
          } else {
            this.playSound('meow');
          }
          const rapidAnim = isModernCat(this.character) ? 'idle' : 'jump';
          this.spriteRenderer.play(isRapid ? rapidAnim : 'paw', {
            force: true,
            onComplete: () => {
              if (this.running) {
                this.spriteRenderer.play('idle', { force: true });
              }
            }
          });
        }
      }
    }

    showMoodBubble(symbol, durationMs = 1800) {
      if (!this.renderer || typeof this.renderer.showBubble !== 'function') {
        return;
      }
      this.renderer.showBubble(symbol, durationMs);
    }

    playSound(event) {
      const audio = this.audio;
      if (!audio || !audio.enabled) {
        return;
      }
      if (typeof audio.playPurr === 'function') {
        if (event === 'purr') { audio.playPurr(); return; }
        if (event === 'chime') { audio.playChime(); return; }
        if (event === 'crunch') { audio.playCrunch(); return; }
        if (event === 'meow') { audio.playMeow(); return; }
      }
    }

    clearAutonomousHandles(clearActivity = true) {
      const wasMoving = this.moveRafId !== null;
      const savedFacing = this.currentFacing;
      this.isChasing = false;
      if (this.moveRafId !== null) {
        cancelAnimationFrame(this.moveRafId);
        this.moveRafId = null;
      }
      if (this.autonomousTimerId !== null) {
        clearTimeout(this.autonomousTimerId);
        this.autonomousTimerId = null;
      }
      if (wasMoving && this.renderer) {
        const curPos = this.renderer.getPosition();
        const floorY = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : curPos.y;
        const grounded = { x: curPos.x, y: floorY };
        this.renderer.setPosition(grounded);
        if (this.onPositionSync) {
          this.onPositionSync(grounded, savedFacing);
        }
      }
      this.currentFacing = 'right';
      if (this.renderer && typeof this.renderer.setFacing === 'function') {
        this.renderer.setFacing('right');
      }
      if (this.renderer && typeof this.renderer.setAngry === 'function') {
        this.renderer.setAngry(false);
      }
      if (clearActivity && this.onActivityChange) {
        this.onActivityChange(null);
      }
    }

    async playAutonomous(name, options = {}) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer) {
        if (typeof options.onComplete === 'function') {
          options.onComplete();
        }
        return false;
      }

      this.clearAutonomousHandles(false);

      const moodBubbles = {
        play: '♪',
        scratch: '✨',
        look: '?',
        jump: '!',
        sleep: 'zZ',
        eat: '♥',
        drink: '💧'
      };
      if (!options.isResume && moodBubbles[name] && this.renderer && typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble(moodBubbles[name], 1300);
      }

      const finish = () => {
        this.clearAutonomousHandles(true);
        if (this.running && !this.interacting) {
          this.spriteRenderer.play('idle', { force: true });
        }
        if (typeof options.onComplete === 'function') {
          options.onComplete();
        }
      };

      if ((name === 'walk' || name === 'run' || name === 'stalk' || name === 'hop') && this.renderer) {
        const walkVariations = ['stroll', 'prance', 'prowl', 'patrol'];
        const variation = name === 'walk'
          ? (options.exactFps ? 'patrol' : walkVariations[Math.floor(Math.random() * walkVariations.length)])
          : name;

        const varConfig = {
          stroll: { fps: 10, speed: 54, bubble: null, anim: 'walk' },
          prance: { fps: 14, speed: 82, bubble: '♪', anim: 'walk' },
          prowl: { fps: 8, speed: 36, bubble: '?', anim: 'walk' },
          patrol: { fps: 12, speed: 68, bubble: null, anim: 'walk' },
          run: { fps: this.character === 'black' ? 16 : (this.character === 'white' ? 20 : 12), speed: 145, bubble: null, anim: 'run' },
          stalk: { fps: isModernCat(this.character) ? 12 : 8, speed: 34, bubble: '?', anim: 'stalk' },
          hop: { fps: isModernCat(this.character) ? 16 : 10, speed: 115, bubble: '♪', anim: isModernCat(this.character) ? 'hop' : 'jump' }
        }[variation];

        if (!options.isResume && varConfig.bubble && typeof this.renderer.showBubble === 'function') {
          this.renderer.showBubble(varConfig.bubble, 1100);
        }

        const played = await this.spriteRenderer.play(varConfig.anim, { loop: true, force: true, fps: varConfig.fps });
        if (!played) {
          finish();
          return false;
        }

        const startPos = this.renderer.getPosition();
        const margin = 24;
        const maxX = Math.max(margin, window.innerWidth - 120 - margin);
        let dir = typeof options.dir === 'number'
          ? (options.dir < 0 ? -1 : 1)
          : (startPos.x > window.innerWidth * 0.55
            ? -1
            : (startPos.x < window.innerWidth * 0.45 ? 1 : (Math.random() < 0.5 ? -1 : 1)));
        this.currentFacing = dir < 0 ? 'left' : 'right';
        this.renderer.setFacing(this.currentFacing);

        let speedPxPerSec = varConfig.speed;
        const durationMs = typeof options.durationMs === 'number'
          ? options.durationMs
          : (name === 'hop'
            ? 1800 + Math.floor(Math.random() * 900)
            : (name === 'stalk'
              ? 3600 + Math.floor(Math.random() * 1200)
              : (name === 'run'
                ? 2500 + Math.floor(Math.random() * 1500)
                : 5200 + Math.floor(Math.random() * 3800))));

        if (!options.isResume && this.onActivityChange) {
          this.onActivityChange({ name, startedAt: Date.now(), durationMs, dir });
        }

        let x = startPos.x;
        const floorY = typeof this.renderer.getFloorY === 'function'
          ? this.renderer.getFloorY()
          : startPos.y;
        const startTs = performance.now();
        let lastTs = startTs;
        let lastSyncTs = startTs;
        let midBeatDone = false;
        let isPausedForSniff = false;

        const stepMove = (now) => {
          this.moveRafId = null;
          if (!this.running || this.interacting) {
            return;
          }
          const elapsed = now - startTs;
          const dt = Math.min(now - lastTs, 100) / 1000;
          lastTs = now;

          // Mid-walk/stalk variation beat
          if (!midBeatDone && !options.isResume && elapsed >= durationMs * 0.48) {
            midBeatDone = true;
            if (variation === 'stroll') {
              isPausedForSniff = true;
              this.spriteRenderer.play('look', { loop: false, force: true });
              this.autonomousTimerId = setTimeout(() => {
                isPausedForSniff = false;
                if (this.running && !this.interacting) {
                  this.spriteRenderer.play('walk', { loop: true, force: true, fps: varConfig.fps });
                  lastTs = performance.now();
                  this.moveRafId = requestAnimationFrame(stepMove);
                }
              }, 650);
              return;
            } else if (variation === 'prance') {
              const pranceAnim = isModernCat(this.character) ? 'run' : 'jump';
              this.spriteRenderer.play(pranceAnim, {
                loop: false,
                force: true,
                onComplete: () => {
                  if (this.running && !this.interacting && this.moveRafId !== null) {
                    this.spriteRenderer.play('walk', { loop: true, force: true, fps: varConfig.fps });
                  }
                }
              });
            } else if (variation === 'prowl' || variation === 'stalk') {
              speedPxPerSec = 155;
              if (typeof this.renderer.showBubble === 'function') {
                this.renderer.showBubble('!', 900);
              }
              this.spriteRenderer.play('run', { loop: true, force: true });
            }
          }

          if (!isPausedForSniff) {
            const easeIn = Math.min(1, elapsed / 350);
            const easeOut = Math.min(1, Math.max(0.18, (durationMs - elapsed) / 350));
            const strideMod = name === 'walk' ? (1.0 + 0.18 * Math.sin(elapsed * 0.012)) : 1.0;
            x += dir * speedPxPerSec * strideMod * Math.min(easeIn, easeOut) * dt;

            if (dir < 0 && x <= margin) {
              x = margin;
              dir = 1;
              this.currentFacing = 'right';
              this.renderer.setFacing('right');
            } else if (dir > 0 && x >= maxX) {
              x = maxX;
              dir = -1;
              this.currentFacing = 'left';
              this.renderer.setFacing('left');
            }

            // Parabolic hop arc when hopping from one place to another
            let y = floorY;
            if (name === 'hop') {
              const hopPeriod = 600;
              const hopPhase = (elapsed % hopPeriod) / hopPeriod;
              const arc = Math.sin(hopPhase * Math.PI);
              y = floorY - Math.round(arc * 34);
            }

            this.renderer.setPosition({ x, y });

            if (now - lastSyncTs >= 200 && this.onPositionSync) {
              lastSyncTs = now;
              this.onPositionSync({ x, y: floorY }, this.currentFacing);
            }
          }

          if (elapsed >= durationMs) {
            this.renderer.setPosition({ x, y: floorY });
            finish();
            return;
          }
          this.moveRafId = requestAnimationFrame(stepMove);
        };

        this.moveRafId = requestAnimationFrame(stepMove);
        return true;
      }

      const timedDurations = {
        sleep: 4500,
        play: 3400,
        scratch: 3000,
        sit: 2800,
        eat: 5000,
        lay: 3800,
        knead: 4600,
        loaf: 5800,
        drink: 5000
      };

      if (timedDurations[name]) {
        const played = await this.spriteRenderer.play(name, { loop: true, force: true });
        if (!played) {
          finish();
          return false;
        }
        const durationMs = typeof options.durationMs === 'number' ? options.durationMs : timedDurations[name];
        if (!options.isResume && this.onActivityChange) {
          this.onActivityChange({ name, startedAt: Date.now(), durationMs, dir: 1 });
        }
        if (durationMs > 0) {
          this.autonomousTimerId = setTimeout(finish, durationMs);
        }
        return true;
      }

      if (!options.isResume && this.onActivityChange) {
        this.onActivityChange({ name, startedAt: Date.now(), durationMs: 1200, dir: 1 });
      }
      if (name === 'jump' && this.renderer) {
        const pos = this.renderer.getPosition();
        const dir = typeof options.dir === 'number'
          ? (options.dir < 0 ? -1 : 1)
          : (pos.x > window.innerWidth * 0.55
            ? -1
            : (pos.x < window.innerWidth * 0.45 ? 1 : (Math.random() < 0.5 ? -1 : 1)));
        this.currentFacing = dir < 0 ? 'left' : 'right';
        this.renderer.setFacing(this.currentFacing);
      }
      const played = await this.spriteRenderer.play(name, {
        loop: false,
        force: true,
        onComplete: finish
      });

      if (!played) {
        finish();
      }
      return played;
    }

    async spawnBowl(action) {
      if (!this.renderer || typeof this.renderer.spawnBowl !== 'function') {
        return null;
      }
      const pos = this.renderer.getPosition();
      const floorY = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : pos.y;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const dist = 120 + Math.random() * 120;
      const targetCenterX = pos.x + 60 + dir * dist;
      const centerX = this.renderer.spawnBowl(targetCenterX, floorY, action);
      return centerX;
    }

    async chaseToBowl(action, onDone) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer || !this.renderer) {
        if (typeof onDone === 'function') onDone();
        return false;
      }

      const centerX = await this.spawnBowl(action);
      if (centerX === null) {
        if (typeof onDone === 'function') onDone();
        return false;
      }

      if (typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble(action === 'drink' ? '💧' : '🐟', 1200);
      }

      const moveAnim = isModernCat(this.character) ? 'run' : 'walk';
      const startedChase = await this.chaseToX(centerX, () => {
        if (typeof this.renderer.hideBowl === 'function') {
          this.renderer.hideBowl();
        }
        this.playSound(action === 'eat' ? 'crunch' : 'chime');
        this.playAutonomous(action, {
          onComplete: () => {
            if (typeof onDone === 'function') {
              onDone();
            }
          }
        });
      }, { animName: moveAnim });

      if (!startedChase) {
        if (typeof this.renderer.hideBowl === 'function') {
          this.renderer.hideBowl();
        }
        return this.playAutonomous(action, { onComplete: onDone });
      }

      return true;
    }

    async chaseToLaser(targetX, onLanded) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer || !this.renderer) {
        if (typeof onLanded === 'function') {
          onLanded();
        }
        return false;
      }

      const margin = 24;
      const maxX = Math.max(margin, window.innerWidth - 120 - margin);
      const clampedTarget = Math.min(Math.max(margin, targetX), maxX);

      if (this.isChasing) {
        this.chaseTargetX = clampedTarget;
        this.chaseUpdatedTs = performance.now();
        return true;
      }

      this.clearAutonomousHandles(true);
      this.isChasing = true;
      this.chaseTargetX = clampedTarget;
      this.chaseUpdatedTs = performance.now();

      if (typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble('!', 900);
      }

      const played = await this.spriteRenderer.play('stalk', { loop: true, force: true });
      if (!played || !this.isChasing) {
        this.isChasing = false;
        if (typeof onLanded === 'function') {
          onLanded();
        }
        return false;
      }

      const startPos = this.renderer.getPosition();
      let x = startPos.x;
      const floorY = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : startPos.y;
      const stalkSpeedPxPerSec = 34;
      const startTs = performance.now();
      let lastTs = startTs;

      const stepLaser = (now) => {
        this.moveRafId = null;
        if (!this.running || this.interacting || !this.isChasing) {
          return;
        }
        const dt = Math.min(now - lastTs, 100) / 1000;
        lastTs = now;
        const diff = this.chaseTargetX - x;
        const elapsed = now - (this.chaseUpdatedTs || startTs);

        if (Math.abs(diff) <= 28 || elapsed >= 10000) {
          const jumpDir = diff === 0 ? (this.currentFacing === 'left' ? -1 : 1) : (diff < 0 ? -1 : 1);
          this.isChasing = false;
          this.clearAutonomousHandles(true);
          if (typeof this.renderer.showBubble === 'function') {
            this.renderer.showBubble('!', 900);
          }
          void this.playAutonomous(isModernCat(this.character) ? 'idle' : 'jump', { dir: jumpDir });
          if (typeof onLanded === 'function') {
            onLanded();
          }
          return;
        }

        const dir = diff > 0 ? 1 : -1;
        this.currentFacing = dir < 0 ? 'left' : 'right';
        this.renderer.setFacing(this.currentFacing);
        x = Math.min(Math.max(margin, x + dir * stalkSpeedPxPerSec * dt), maxX);
        this.renderer.setPosition({ x, y: floorY });
        this.moveRafId = requestAnimationFrame(stepLaser);
      };

      this.moveRafId = requestAnimationFrame(stepLaser);
      return true;
    }

    async chaseToX(targetX, onCaught, options = {}) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer || !this.renderer) {
        return false;
      }

      const margin = 24;
      const maxX = Math.max(margin, window.innerWidth - 120 - margin);
      const clampedTarget = Math.min(Math.max(margin, targetX), maxX);

      if (this.isChasing) {
        this.chaseTargetX = clampedTarget;
        this.chaseUpdatedTs = performance.now();
        return true;
      }

      this.clearAutonomousHandles(true);
      this.isChasing = true;
      this.chaseTargetX = clampedTarget;
      this.chaseUpdatedTs = performance.now();

      if (typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble('!', 900);
      }

      const played = await this.spriteRenderer.play(options.animName || 'run', { loop: true, force: true });
      if (!played || !this.isChasing) {
        this.isChasing = false;
        return false;
      }

      const startPos = this.renderer.getPosition();
      let x = startPos.x;
      const y = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : startPos.y;
      const speedPxPerSec = 155;
      const startTs = performance.now();
      let lastTs = startTs;

      const stepChase = (now) => {
        this.moveRafId = null;
        if (!this.running || this.interacting || !this.isChasing) {
          return;
        }
        const dt = Math.min(now - lastTs, 100) / 1000;
        lastTs = now;

        const diff = this.chaseTargetX - x;
        if (Math.abs(diff) <= 28 || now - (this.chaseUpdatedTs || startTs) >= 8000) {
          const catchFacing = this.currentFacing;
          this.clearAutonomousHandles(true);
          this.currentFacing = catchFacing;
          if (this.renderer && typeof this.renderer.setFacing === 'function') {
            this.renderer.setFacing(catchFacing);
          }
          if (this.onPositionSync) {
            this.onPositionSync({ x, y }, catchFacing);
          }
          if (typeof this.renderer.showBubble === 'function') {
            this.renderer.showBubble('♥', 1100);
          }
          const finishCatch = () => {
            if (this.running && !this.interacting) {
              this.spriteRenderer.play('idle', { force: true });
            }
            if (typeof onCaught === 'function') {
              onCaught();
            }
          };
          if (isModernCat(this.character)) {
            finishCatch();
          } else {
            void this.spriteRenderer.play('paw', {
              loop: false,
              force: true,
              onComplete: finishCatch
            }).then((playedCatch) => {
              if (!playedCatch) {
                finishCatch();
              }
            });
          }
          return;
        }

        const dir = diff > 0 ? 1 : -1;
        this.currentFacing = dir < 0 ? 'left' : 'right';
        this.renderer.setFacing(this.currentFacing);

        x = Math.min(Math.max(margin, x + dir * speedPxPerSec * dt), maxX);
        this.renderer.setPosition({ x, y });
        this.moveRafId = requestAnimationFrame(stepChase);
      };

      this.moveRafId = requestAnimationFrame(stepChase);
      return true;
    }

    async triggerAngryAtCursor(targetX, onDone) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer || !this.renderer) {
        return false;
      }

      this.clearAutonomousHandles(true);
      this.isChasing = true;

      const margin = 24;
      const maxX = Math.max(margin, window.innerWidth - 120 - margin);
      this.chaseTargetX = Math.min(Math.max(margin, targetX), maxX);

      if (typeof this.renderer.setAngry === 'function') {
        this.renderer.setAngry(true);
      }
      if (typeof this.renderer.showBubble === 'function') {
        this.renderer.showBubble('💢', 1200);
      }

      const played = await this.spriteRenderer.play('run', { loop: true, force: true });
      if (!played || !this.isChasing) {
        this.clearAutonomousHandles(true);
        return false;
      }

      const startPos = this.renderer.getPosition();
      let x = startPos.x;
      const y = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : startPos.y;
      const speedPxPerSec = 195;
      const startTs = performance.now();
      let lastTs = startTs;

      const finishRage = () => {
        this.clearAutonomousHandles(true);
        if (this.running && !this.interacting) {
          this.spriteRenderer.play('idle', { force: true });
        }
        if (typeof onDone === 'function') {
          onDone();
        }
      };

      const stepRage = (now) => {
        this.moveRafId = null;
        if (!this.running || this.interacting || !this.isChasing) {
          return;
        }
        const dt = Math.min(now - lastTs, 100) / 1000;
        lastTs = now;

        const diff = this.chaseTargetX - x;
        if (Math.abs(diff) <= 30 || now - startTs >= 1800) {
          this.isChasing = false;
          if (typeof this.renderer.showBubble === 'function') {
            this.renderer.showBubble('HISSS!', 1200);
          }
          this.spriteRenderer.play('scratch', { loop: true, force: true });
          this.autonomousTimerId = setTimeout(finishRage, 1200);
          return;
        }

        const dir = diff > 0 ? 1 : -1;
        this.currentFacing = dir < 0 ? 'left' : 'right';
        this.renderer.setFacing(this.currentFacing);

        x = Math.min(Math.max(margin, x + dir * speedPxPerSec * dt), maxX);
        this.renderer.setPosition({ x, y });
        this.moveRafId = requestAnimationFrame(stepRage);
      };

      this.moveRafId = requestAnimationFrame(stepRage);
      return true;
    }

    async jumpToLedge(ledge, onLanded) {
      if (!this.running || this.interacting || !this.usingSprites || !this.spriteRenderer || !this.renderer) {
        if (typeof onLanded === 'function') {
          onLanded(null);
        }
        return false;
      }

      const pos = this.renderer.getPosition();
      const floorY = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : pos.y;
      this.renderer.setPosition({ x: pos.x, y: floorY - 80 });

      const played = await this.spriteRenderer.play(isModernCat(this.character) ? 'run' : 'jump', {
        loop: false,
        force: true,
        onComplete: () => {
          const landedPos = ledge
            ? { x: ledge.x + ledge.width / 2 - 60, y: ledge.y - 120 }
            : { x: pos.x, y: floorY };
          this.renderer.setPosition(landedPos);
          if (typeof onLanded === 'function') {
            onLanded(landedPos);
          }
        }
      });

      if (!played) {
        this.renderer.setPosition({ x: pos.x, y: floorY });
        if (typeof onLanded === 'function') {
          onLanded(null);
        }
        return false;
      }

      return true;
    }

    dropToFloor(onLanded) {
      if (!this.renderer || typeof this.renderer.getFloorY !== 'function') {
        if (typeof onLanded === 'function') {
          onLanded(this.renderer ? this.renderer.getPosition() : null);
        }
        return;
      }

      this.clearAutonomousHandles();
      const pos = this.renderer.getPosition();
      const floorY = this.renderer.getFloorY();
      if (Math.abs(pos.y - floorY) <= 2) {
        this.renderer.setPosition({ x: pos.x, y: floorY });
        if (typeof onLanded === 'function') {
          onLanded({ x: pos.x, y: floorY });
        }
        return;
      }

      if (this.usingSprites && this.spriteRenderer) {
        this.spriteRenderer.play(isModernCat(this.character) ? 'idle' : 'jump', { loop: false, force: true });
      }

      let y = pos.y;
      let vy = 0;
      const gravity = 1900; // px/s^2
      let lastTs = performance.now();

      const stepDrop = (now) => {
        this.moveRafId = null;
        if (!this.running) {
          return;
        }
        const dt = Math.min(now - lastTs, 50) / 1000;
        lastTs = now;
        vy += gravity * dt;
        y += vy * dt;

        if (y >= floorY) {
          y = floorY;
          this.renderer.setPosition({ x: pos.x, y });
          if (this.usingSprites && this.spriteRenderer) {
            this.spriteRenderer.play('idle', { force: true });
          }
          if (typeof onLanded === 'function') {
            onLanded({ x: pos.x, y });
          }
          return;
        }

        this.renderer.setPosition({ x: pos.x, y });
        this.moveRafId = requestAnimationFrame(stepDrop);
      };

      this.moveRafId = requestAnimationFrame(stepDrop);
    }

    cancelAutonomous(clearActivity = true) {
      this.clearAutonomousHandles(clearActivity);
      if (this.running && this.usingSprites && this.spriteRenderer) {
        this.spriteRenderer.play('idle', { force: true });
      }
    }
  }

  globalThis.ChromeKittyAnimationController = AnimationController;
})();
