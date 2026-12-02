(() => {
  'use strict';

  const MIN_INTERVAL_MS = 2500; // 2.5 seconds (very active)
  const MAX_INTERVAL_MS = 5500; // 5.5 seconds (very active)

  class BehaviorScheduler {
    constructor({ animationController, activities = [], initialEnergy = 100, onEnergyChange = null }) {
      this.animationController = animationController;
      this.activities = Array.isArray(activities) ? activities : [];
      this.onEnergyChange = typeof onEnergyChange === 'function' ? onEnergyChange : null;

      this.state = 'idle'; // 'idle' | 'active' | 'paused' | 'destroyed'
      this.activeActivity = null;
      this.timerId = null;
      this.running = false;
      this.isDragging = false;
      this.energy = typeof initialEnergy === 'number' ? Math.max(0, Math.min(100, initialEnergy)) : 100;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    setEnergy(val) {
      if (typeof val === 'number') {
        this.energy = Math.max(0, Math.min(100, val));
      }
    }

    updateEnergy(nextVal) {
      this.energy = Math.max(0, Math.min(100, nextVal));
      if (this.onEnergyChange) {
        this.onEnergyChange(this.energy);
      }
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

      const sleepAct = available.find((a) => a.name === 'sleep');
      const stretchAct = available.find((a) => a.name === 'stretch') || available.find((a) => a.name === 'sit');

      // When tired, stretch first then take a nap
      if (this.energy <= 25 && sleepAct) {
        const runNap = () => {
          if (!this.canRun()) {
            this.state = 'idle';
            this.activeActivity = null;
            this.scheduleNext();
            return;
          }
          this.state = 'active';
          this.activeActivity = 'sleep';
          this.animationController.playAutonomous('sleep', {
            onComplete: () => {
              if (this.state === 'active' && this.activeActivity === 'sleep') {
                this.updateEnergy(100);
                this.activeActivity = null;
                this.state = 'idle';
                this.scheduleNext();
              }
            }
          });
        };

        if (stretchAct && typeof this.animationController.playAutonomous === 'function') {
          this.state = 'active';
          this.activeActivity = stretchAct.name;
          this.animationController.playAutonomous(stretchAct.name, {
            onComplete: () => {
              if (this.state === 'active' && this.activeActivity === stretchAct.name) {
                runNap();
              }
            }
          });
          return;
        }
        runNap();
        return;
      }

      // Otherwise stay playful & active (weighted heavily toward walking)
      const playfulPool = available.filter((a) => a.name !== 'sleep' && a.name !== 'sit' && a.name !== 'stretch');
      const pool = playfulPool.length > 0 ? playfulPool : available;
      const walkAct = pool.find((a) => a.name === 'walk');
      const chosen = (walkAct && Math.random() < 0.45)
        ? walkAct
        : pool[Math.floor(Math.random() * pool.length)];
      this.updateEnergy(this.energy - (chosen.name === 'run' || chosen.name === 'jump' ? 25 : 15));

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

    interrupt(clearActivity = true) {
      this.clearTimer();
      if (this.state === 'active') {
        this.activeActivity = null;
        this.state = 'idle';
        if (this.animationController && typeof this.animationController.cancelAutonomous === 'function') {
          this.animationController.cancelAutonomous(clearActivity);
        }
      }
    }

    triggerNow() {
      this.clearTimer();
      if (!this.running || this.state === 'destroyed' || document.hidden || this.isDragging) {
        return;
      }
      this.timerId = setTimeout(() => {
        this.timerId = null;
        this.tick();
      }, 200);
    }

    resumeActivity(activity) {
      if (!this.canRun() || this.state === 'active') {
        return;
      }
      if (!activity || !activity.name) {
        this.triggerNow();
        return;
      }
      const elapsed = Date.now() - (activity.startedAt || 0);
      const remainingMs = (activity.durationMs || 0) - elapsed;
      if (remainingMs < 450) {
        this.triggerNow();
        return;
      }
      const match = this.activities.find((a) => a.name === activity.name && (typeof a.isAvailable !== 'function' || a.isAvailable()));
      if (!match) {
        this.triggerNow();
        return;
      }
      this.clearTimer();
      this.state = 'active';
      this.activeActivity = activity.name;
      this.animationController.playAutonomous(activity.name, {
        isResume: true,
        durationMs: remainingMs,
        dir: activity.dir,
        onComplete: () => {
          if (this.state === 'active' && this.activeActivity === activity.name) {
            if (activity.name === 'sleep') {
              this.updateEnergy(100);
            }
            this.activeActivity = null;
            this.state = 'idle';
            this.scheduleNext();
          }
        }
      });
    }

    onUserInteract() {
      this.interrupt(true);
      this.scheduleNext();
    }

    onDragStart() {
      this.isDragging = true;
      this.interrupt(true);
    }

    onDragEnd() {
      this.isDragging = false;
      this.scheduleNext();
    }

    handleVisibilityChange() {
      if (document.hidden) {
        this.interrupt(false);
      } else if (this.running) {
        this.scheduleNext();
      }
    }
  }

  globalThis.ChromeKittyBehaviorScheduler = BehaviorScheduler;
})();
