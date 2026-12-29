(() => {
  'use strict';

  const DRAG_THRESHOLD_PX = 5;
  const PET_STREAK_WINDOW_MS = 4000;
  const PET_STREAK_MAX = 3;

  class InteractionController {
    constructor(renderer, animationController, onPositionChange, behaviorScheduler = null, options = {}) {
      this.renderer = renderer;
      this.animationController = animationController;
      this.onPositionChange = onPositionChange;
      this.behaviorScheduler = behaviorScheduler;
      this.chaseOffsetX = typeof options.chaseOffsetX === 'number' ? options.chaseOffsetX : 0;
      this.showLaserDot = options.showLaserDot !== false;

      this.isPointerDown = false;
      this.isDragging = false;
      this.startClientX = 0;
      this.startClientY = 0;
      this.startPetX = 0;
      this.startPetY = 0;
      this.activePointerId = null;

      this.handlePointerDown = this.handlePointerDown.bind(this);
      this.handlePointerMove = this.handlePointerMove.bind(this);
      this.handlePointerUp = this.handlePointerUp.bind(this);
      this.handleSelectStart = this.handleSelectStart.bind(this);
      this.handleResize = this.handleResize.bind(this);
      this.handleCursorProximity = this.handleCursorProximity.bind(this);
      this.handleScroll = this.handleScroll.bind(this);
      this.handleUserActivity = this.handleUserActivity.bind(this);
      this.lastProximityCheck = 0;
      this.lastCuriosityTrigger = 0;
      this.lastScrollReaction = 0;
      this.lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
      this.petStreak = 0;
      this.lastPetTs = 0;
    }

    attach() {
      const el = this.renderer.getPetElement();
      if (!el) {
        return;
      }
      el.addEventListener('pointerdown', this.handlePointerDown);
      window.addEventListener('resize', this.handleResize);
      window.addEventListener('mousemove', this.handleCursorProximity, { passive: true });
      window.addEventListener('scroll', this.handleScroll, { passive: true });
      window.addEventListener('keydown', this.handleUserActivity, { passive: true });
    }

    detach() {
      const el = this.renderer.getPetElement();
      if (el) {
        el.removeEventListener('pointerdown', this.handlePointerDown);
      }
      this.cleanupDragListeners();
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('mousemove', this.handleCursorProximity);
      window.removeEventListener('scroll', this.handleScroll);
      window.removeEventListener('keydown', this.handleUserActivity);
    }

    cleanupDragListeners() {
      window.removeEventListener('pointermove', this.handlePointerMove);
      window.removeEventListener('pointerup', this.handlePointerUp);
      window.removeEventListener('pointercancel', this.handlePointerUp);
      document.removeEventListener('selectstart', this.handleSelectStart);
    }

    handleSelectStart(e) {
      e.preventDefault();
    }

    notePet() {
      const now = Date.now();
      if (now - this.lastPetTs > PET_STREAK_WINDOW_MS) {
        this.petStreak = 0;
      }
      const petIndex = this.petStreak;
      this.petStreak = petIndex >= PET_STREAK_MAX - 1 ? 0 : petIndex + 1;
      this.lastPetTs = now;
      return petIndex;
    }

    handlePointerDown(e) {
      if (e.button !== 0) {
        return;
      }
      e.preventDefault();

      const el = this.renderer.getPetElement();
      if (!el) {
        return;
      }

      const currentPos = this.renderer.getPosition();
      this.isPointerDown = true;
      this.isDragging = false;
      this.activePointerId = e.pointerId;
      this.startClientX = e.clientX;
      this.startClientY = e.clientY;
      this.startPetX = currentPos.x;
      this.startPetY = currentPos.y;

      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore if pointer capture is unavailable
        }
      }

      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.handlePointerUp);
      window.addEventListener('pointercancel', this.handlePointerUp);
      document.addEventListener('selectstart', this.handleSelectStart);
    }

    handlePointerMove(e) {
      if (!this.isPointerDown || e.pointerId !== this.activePointerId) {
        return;
      }

      const dx = e.clientX - this.startClientX;
      const dy = e.clientY - this.startClientY;

      if (!this.isDragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
        this.isDragging = true;
        const el = this.renderer.getPetElement();
        if (el) {
          el.classList.add('is-dragging');
        }
        if (this.behaviorScheduler && typeof this.behaviorScheduler.onDragStart === 'function') {
          this.behaviorScheduler.onDragStart();
        }
      }

      if (this.isDragging) {
        e.preventDefault();
        this.renderer.setPosition({
          x: this.startPetX + dx,
          y: this.startPetY + dy
        });
      }
    }

    handlePointerUp(e) {
      if (!this.isPointerDown || e.pointerId !== this.activePointerId) {
        return;
      }

      const el = this.renderer.getPetElement();
      if (el) {
        el.classList.remove('is-dragging');
        if (el.releasePointerCapture) {
          try {
            el.releasePointerCapture(e.pointerId);
          } catch (_) {
            // Ignore
          }
        }
      }

      this.cleanupDragListeners();

      if (this.isDragging) {
        if (this.behaviorScheduler && typeof this.behaviorScheduler.onDragEnd === 'function') {
          this.behaviorScheduler.onDragEnd();
        }
        if (typeof this.animationController.dropToFloor === 'function') {
          this.animationController.dropToFloor((landedPos) => {
            if (typeof this.onPositionChange === 'function' && landedPos) {
              this.onPositionChange(landedPos);
            }
          });
        } else {
          const finalPos = this.renderer.getPosition();
          if (typeof this.onPositionChange === 'function') {
            this.onPositionChange(finalPos);
          }
        }
      } else {
        if (this.behaviorScheduler) {
          if (typeof this.behaviorScheduler.onPet === 'function') {
            this.behaviorScheduler.onPet();
          }
          if (typeof this.behaviorScheduler.onUserInteract === 'function') {
            this.behaviorScheduler.onUserInteract();
          }
        }
        this.animationController.triggerInteract(this.notePet());
      }

      this.isPointerDown = false;
      this.isDragging = false;
      this.activePointerId = null;
    }

    handleResize() {
      const current = this.renderer.getPosition();
      const y = typeof this.renderer.getFloorY === 'function'
        ? this.renderer.getFloorY()
        : current.y;
      this.renderer.setPosition({ x: current.x, y });
    }

    handleUserActivity(weight = 1) {
      if (this.behaviorScheduler && typeof this.behaviorScheduler.noteUserActivity === 'function') {
        this.behaviorScheduler.noteUserActivity(weight);
      }
    }

    handleScroll() {
      this.handleUserActivity();
      if (this.isPointerDown || this.isDragging || document.hidden) {
        return;
      }
      if (!this.animationController || !this.animationController.running || this.animationController.interacting || this.animationController.isTestLoop) {
        return;
      }
      const now = performance.now();
      const dy = Math.abs((window.scrollY || 0) - this.lastScrollY);
      this.lastScrollY = window.scrollY || 0;
      if (dy < 420 || now - this.lastScrollReaction < 12000) {
        return;
      }
      if (this.behaviorScheduler && this.behaviorScheduler.state === 'active') {
        return;
      }
      this.lastScrollReaction = now;
      if (typeof this.animationController.playAutonomous === 'function') {
        const char = this.animationController.character;
        if (char === 'black') {
          this.animationController.playAutonomous(Math.random() < 0.6 ? 'curious' : 'vertical_jump');
        } else if (char === 'white') {
          this.animationController.playAutonomous(Math.random() < 0.7 ? 'curious' : 'small_hop');
        } else {
          this.animationController.playAutonomous(dy >= 320 && Math.random() < 0.3 ? 'startle' : 'look');
        }
      }
    }

    getLaserY(clientY = null) {
      const floorY = typeof this.renderer.getFloorY === 'function'
        ? this.renderer.getFloorY()
        : this.renderer.getPosition().y;
      const floorDotY = floorY + 104;
      const minDotY = 16;
      if (typeof clientY !== 'number' || Number.isNaN(clientY)) {
        return floorDotY;
      }
      return Math.min(Math.max(minDotY, clientY), floorDotY);
    }

    handleCursorProximity(e) {
      this.handleUserActivity();
      if (this.isPointerDown || this.isDragging || document.hidden) {
        return;
      }
      if (!this.animationController || !this.animationController.running || this.animationController.interacting || this.animationController.isTestLoop) {
        return;
      }

      const now = performance.now();
      const isLaserOn = Boolean(this.behaviorScheduler && this.behaviorScheduler.laserEnabled);
      const isPlayModeOn = Boolean(this.behaviorScheduler && this.behaviorScheduler.playModeEnabled);
      const laserY = isLaserOn ? this.getLaserY(e.clientY) : null;

      if (isLaserOn && this.showLaserDot && typeof this.renderer.showLaserDot === 'function') {
        this.renderer.showLaserDot(e.clientX, laserY);
      }

      if (this.animationController.isChasing) {
        if (now - this.lastProximityCheck >= 100 && (isLaserOn || (isPlayModeOn && e.clientY >= window.innerHeight - 380))) {
          this.lastProximityCheck = now;
          if (isLaserOn) {
            this.animationController.chaseToLaser(e.clientX - 60 + this.chaseOffsetX, undefined, laserY);
          } else {
            this.animationController.chaseToX(e.clientX - 60 + this.chaseOffsetX);
          }
        }
        return;
      }

      if (isLaserOn) {
        if (now - this.lastProximityCheck < 150 || now - this.lastCuriosityTrigger < 1200) {
          return;
        }
        this.lastProximityCheck = now;
        const pos = this.renderer.getPosition();
        const floorY = typeof this.renderer.getFloorY === 'function' ? this.renderer.getFloorY() : pos.y;
        const isHighLaser = laserY < floorY + 72;
        const dx = Math.abs(e.clientX - (pos.x + 60));
        if ((dx > 36 || isHighLaser) && typeof this.animationController.chaseToLaser === 'function') {
          this.behaviorScheduler.interrupt(true);
          this.lastCuriosityTrigger = now;
          void this.animationController.chaseToLaser(e.clientX - 60 + this.chaseOffsetX, () => {
            this.lastCuriosityTrigger = performance.now();
            if (this.behaviorScheduler) {
              if (typeof this.behaviorScheduler.onPlayActivity === 'function') {
                this.behaviorScheduler.onPlayActivity(8);
              }
              this.behaviorScheduler.scheduleNext();
            }
          }, laserY);
        }
        return;
      }

      const triggerCooldownMs = isPlayModeOn ? 400 : 2500;
      if (now - this.lastProximityCheck < 120 || now - this.lastCuriosityTrigger < triggerCooldownMs) {
        return;
      }
      this.lastProximityCheck = now;

      if (typeof this.renderer.hideLaserDot === 'function') {
        this.renderer.hideLaserDot();
      }

      if (!isPlayModeOn && this.behaviorScheduler && ['sleep', 'lay', 'loaf'].includes(this.behaviorScheduler.activeActivity)) {
        const pos = this.renderer.getPosition();
        const dist = Math.hypot(e.clientX - (pos.x + 60), e.clientY - (pos.y + 60));
        if (this.behaviorScheduler.activeActivity === 'sleep' && dist <= 110) {
          if (this.behaviorScheduler.isDeepSleeping) {
            this.handleUserActivity(2);
            return;
          }
          this.lastCuriosityTrigger = now;
          const isBlack = this.animationController.character === 'black';
          const angryChance = isBlack ? 0.40 : 0.10;
          if (Math.random() < angryChance && typeof this.animationController.triggerAngryAtCursor === 'function') {
            this.behaviorScheduler.interrupt(true);
            this.animationController.triggerAngryAtCursor(e.clientX - 60, () => {
              this.lastCuriosityTrigger = performance.now();
              if (this.behaviorScheduler) {
                this.behaviorScheduler.scheduleNext();
              }
            });
          } else if (!isBlack && Math.random() < 0.35 && typeof this.behaviorScheduler.wakeFromSleep === 'function') {
            // White Kitty usually wakes up gently instead of getting angry
            this.behaviorScheduler.wakeFromSleep();
          }
        }
        return;
      }

      const pos = this.renderer.getPosition();
      const cx = pos.x + 60;
      const cy = pos.y + 60;
      const dx = Math.abs(e.clientX - cx);
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

      if (isPlayModeOn && e.clientY >= window.innerHeight - 360 && dx >= 60 && dx <= 800 && typeof this.animationController.chaseToX === 'function') {
        this.lastCuriosityTrigger = now;
        if (this.behaviorScheduler) {
          this.behaviorScheduler.interrupt(true);
        }
        this.animationController.chaseToX(e.clientX - 60 + this.chaseOffsetX, () => {
          this.lastCuriosityTrigger = performance.now();
          if (this.behaviorScheduler) {
            if (typeof this.behaviorScheduler.onPlayActivity === 'function') {
              this.behaviorScheduler.onPlayActivity(8);
            }
            this.behaviorScheduler.scheduleNext();
          }
        });
      } else if (dist <= 95 && dist >= 30 && this.animationController.character === 'orange' && (!this.behaviorScheduler || this.behaviorScheduler.state !== 'active')) {
        this.lastCuriosityTrigger = now;
        const reaction = Math.random() < 0.65 ? 'look' : 'paw';
        if (typeof this.animationController.playAutonomous === 'function') {
          this.animationController.playAutonomous(Math.random() < 0.5 ? 'slow_blink' : 'double_blink');
        }
      }
    }
  }

  globalThis.ChromeKittyInteractionController = InteractionController;
})();
