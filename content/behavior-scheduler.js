(() => {
  'use strict';

  const MIN_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes
  const MAX_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes

  class BehaviorScheduler {
    constructor({ animationController, activities = [] }) {
      this.animationController = animationController;
      this.activities = Array.isArray(activities) ? activities : [];

      this.state = 'idle'; // 'idle' | 'active' | 'paused' | 'destroyed'
      this.activeActivity = null;
      this.timerId = null;
      this.running = false;
      this.isDragging = false;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    prefersReducedMotion() {
      return Boolean(
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }

    canRun() {
      return Boolean(
        this.running &&
        this.state !== 'destroyed' &&
        !document.hidden &&
        !this.prefersReducedMotion() &&
        this.animationController &&
        this.animationController.running &&
        !this.animationController.interacting &&
        !this.isDragging
      );
    }

    start() {
      if (this.running || this.state === 'destroyed') {
        return;
      }
      this.running = true;
      this.state = 'idle';
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      this.scheduleNext();
    }

    stop() {
      this.running = false;
      this.clearTimer();
      this.activeActivity = null;
      if (this.state !== 'destroyed') {
        this.state = 'paused';
      }
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }

    destroy() {
      this.stop();
      this.state = 'destroyed';
      this.activities = [];
      this.animationController = null;
    }

    clearTimer() {
      if (this.timerId !== null) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    }

    getNextDelayMs() {
      return MIN_INTERVAL_MS + Math.floor(Math.random() * (MAX_INTERVAL_MS - MIN_INTERVAL_MS + 1));
    }

    scheduleNext() {
      this.clearTimer();
      if (!this.running || this.state === 'destroyed' || document.hidden || this.isDragging) {
        return;
      }
      this.timerId = setTimeout(() => {
        this.timerId = null;
        this.tick();
      }, this.getNextDelayMs());
    }

    tick() {
      if (!this.canRun()) {
        this.state = 'idle';
        this.activeActivity = null;
        this.scheduleNext();
        return;
      }

      const available = this.activities.filter((act) => {
        if (!act || !act.name) {
          return false;
        }
        if (typeof act.isAvailable === 'function') {
          return act.isAvailable();
        }
        return false;
      });

      if (available.length === 0) {
        this.state = 'idle';
        this.activeActivity = null;
        this.scheduleNext();
        return;
      }

      const chosen = available[Math.floor(Math.random() * available.length)];
      this.state = 'active';
      this.activeActivity = chosen.name;

      if (typeof this.animationController.playAutonomous === 'function') {
        this.animationController.playAutonomous(chosen.name, {
          onComplete: () => {
            if (this.state === 'active' && this.activeActivity === chosen.name) {
              this.activeActivity = null;
              this.state = 'idle';
              this.scheduleNext();
            }
          }
        });
      } else {
        this.activeActivity = null;
        this.state = 'idle';
        this.scheduleNext();
      }
    }

    interrupt() {
      this.clearTimer();
      if (this.state === 'active') {
        this.activeActivity = null;
        this.state = 'idle';
        if (this.animationController && typeof this.animationController.cancelAutonomous === 'function') {
          this.animationController.cancelAutonomous();
        }
      }
    }

    onUserInteract() {
      this.interrupt();
      this.scheduleNext();
    }

    onDragStart() {
      this.isDragging = true;
      this.interrupt();
    }

    onDragEnd() {
      this.isDragging = false;
      this.scheduleNext();
    }

    handleVisibilityChange() {
      if (document.hidden) {
        this.interrupt();
      } else if (this.running) {
        this.scheduleNext();
      }
    }
  }

  globalThis.ChromeKittyBehaviorScheduler = BehaviorScheduler;
})();
