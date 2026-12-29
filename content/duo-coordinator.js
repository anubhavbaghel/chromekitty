(() => {
  'use strict';

  const DUO_MIN_INTERVAL_MS = 24000;
  const DUO_MAX_INTERVAL_MS = 42000;

  function rand(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function clampX(x) {
    const margin = 24;
    const maxX = Math.max(margin, window.innerWidth - 120 - margin);
    return Math.min(Math.max(margin, x), maxX);
  }

  class DuoCoordinator {
    constructor({ getRigs }) {
      this.getRigs = typeof getRigs === 'function' ? getRigs : () => [];
      this.running = false;
      this.active = false;
      this.timerId = null;
      this.actionTimers = [];
    }

    start() {
      if (this.running) {
        return;
      }
      this.running = true;
      this.scheduleNext();
    }

    stop() {
      this.running = false;
      this.clearTimers();
      this.active = false;
    }

    clearTimers() {
      if (this.timerId !== null) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      while (this.actionTimers.length > 0) {
        clearTimeout(this.actionTimers.pop());
      }
    }

    scheduleNext() {
      if (!this.running || this.active) {
        return;
      }
      if (this.timerId !== null) {
        clearTimeout(this.timerId);
      }
      const delay = rand(DUO_MIN_INTERVAL_MS, DUO_MAX_INTERVAL_MS);
      this.timerId = setTimeout(() => {
        this.timerId = null;
        this.tick();
      }, delay);
    }

    canTrigger(rigs) {
      if (!this.running || this.active || document.hidden || !Array.isArray(rigs) || rigs.length < 2) {
        return false;
      }
      return rigs.every((rig) => {
        const ac = rig && rig.animationController;
        const bs = rig && rig.behaviorScheduler;
        const ic = rig && rig.interactionController;
        if (!ac || !ac.running || ac.interacting || ac.isChasing || ac.isTestLoop) {
          return false;
        }
        if (ic && ic.isDragging) {
          return false;
        }
        if (bs && (bs.isDeepSleeping || bs.laserEnabled)) {
          return false;
        }
        return true;
      });
    }

    tick() {
      const rigs = this.getRigs();
      if (!this.canTrigger(rigs)) {
        this.scheduleNext();
        return;
      }
      const [rigA, rigB] = rigs;
      const roll = Math.random();
      if (roll < 0.22) {
        void this.sleepTogether(rigA, rigB);
      } else if (roll < 0.42) {
        void this.eatTogether(rigA, rigB);
      } else if (roll < 0.68) {
        void this.playFight(rigA, rigB);
      } else if (roll < 0.85) {
        void this.walkTogether(rigA, rigB);
      } else {
        void this.runTogether(rigA, rigB);
      }
    }

    interruptBoth(rigA, rigB) {
      [rigA, rigB].forEach((rig) => {
        if (rig.behaviorScheduler) {
          rig.behaviorScheduler.interrupt(true);
        }
        if (rig.animationController) {
          rig.animationController.cancelAutonomous(true);
        }
      });
    }

    resumeBoth(rigA, rigB) {
      this.active = false;
      [rigA, rigB].forEach((rig) => {
        if (rig.animationController && rig.animationController.running && !rig.animationController.interacting) {
          rig.animationController.playAutonomous('idle');
        }
        if (rig.behaviorScheduler && rig.behaviorScheduler.running) {
          rig.behaviorScheduler.scheduleNext();
        }
      });
      this.scheduleNext();
    }

    moveCatToX(rig, targetX) {
      return new Promise((resolve) => {
        const ac = rig.animationController;
        if (!ac || !ac.running || ac.interacting) {
          resolve(false);
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve(true);
        };
        const safetyId = setTimeout(done, 3200);
        this.actionTimers.push(safetyId);
        void ac.chaseToX(clampX(targetX), () => {
          clearTimeout(safetyId);
          done();
        }, { animName: 'run' }).then((started) => {
          if (!started) {
            clearTimeout(safetyId);
            done();
          }
        });
      });
    }

    async sleepTogether(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const minMeet = 90;
      const maxMeet = Math.max(minMeet, window.innerWidth - 210);
      const meetX = rand(minMeet, maxMeet);

      await Promise.all([
        this.moveCatToX(rigA, meetX - 42),
        this.moveCatToX(rigB, meetX + 42)
      ]);
      if (!this.running || !this.active) return;

      rigA.animationController.currentFacing = 'right';
      rigA.renderer.setFacing('right');
      rigB.animationController.currentFacing = 'left';
      rigB.renderer.setFacing('left');
      rigA.renderer.showBubble('♥', 1400);
      rigB.renderer.showBubble('zZ', 1400);

      const sleepMs = rand(10000, 14000);
      void rigA.animationController.playAutonomous('sleep', { durationMs: sleepMs });
      void rigB.animationController.playAutonomous('sleep', { durationMs: sleepMs });

      const endId = setTimeout(() => {
        if (rigA.behaviorScheduler) rigA.behaviorScheduler.updateEnergy(100);
        if (rigB.behaviorScheduler) rigB.behaviorScheduler.updateEnergy(100);
        this.resumeBoth(rigA, rigB);
      }, sleepMs + 200);
      this.actionTimers.push(endId);
    }

    async eatTogether(rigA, rigB, forcedAction = null) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const minMeet = 95;
      const maxMeet = Math.max(minMeet, window.innerWidth - 215);
      const meetX = rand(minMeet, maxMeet);

      await Promise.all([
        this.moveCatToX(rigA, meetX - 48),
        this.moveCatToX(rigB, meetX + 48)
      ]);
      if (!this.running || !this.active) return;

      const action = forcedAction || (Math.random() < 0.4 ? 'drink' : 'eat');
      rigA.animationController.currentFacing = 'right';
      rigA.renderer.setFacing('right');
      rigB.animationController.currentFacing = 'left';
      rigB.renderer.setFacing('left');

      rigA.animationController.playSound(action === 'eat' ? 'crunch' : 'chime');
      void rigA.animationController.playAutonomous(action, { durationMs: 5000 });
      void rigB.animationController.playAutonomous(action, { durationMs: 5000 });

      const endId = setTimeout(() => {
        [rigA, rigB].forEach((rig) => {
          if (rig.behaviorScheduler) {
            rig.behaviorScheduler.fullness = 100;
            rig.behaviorScheduler.happiness = Math.min(100, rig.behaviorScheduler.happiness + 8);
            rig.behaviorScheduler.syncStats();
          }
        });
        this.resumeBoth(rigA, rigB);
      }, 5200);
      this.actionTimers.push(endId);
    }

    async playFight(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const minMeet = 100;
      const maxMeet = Math.max(minMeet, window.innerWidth - 220);
      const meetX = rand(minMeet, maxMeet);

      // Safe separation so characters never merge during rolls/taps
      await Promise.all([
        this.moveCatToX(rigA, meetX - 46),
        this.moveCatToX(rigB, meetX + 46)
      ]);
      if (!this.running || !this.active) return;

      rigA.animationController.currentFacing = 'right';
      rigA.renderer.setFacing('right');
      rigB.animationController.currentFacing = 'left';
      rigB.renderer.setFacing('left');
      rigA.renderer.showBubble('!', 1100);
      rigB.renderer.showBubble('♪', 1100);

      // Coordinated 8-frame friendly wrestling sequence (1.33s per pass @ 6 FPS)
      void rigA.animationController.playAutonomous('duo_play_fight', { durationMs: 1450 });
      void rigB.animationController.playAutonomous('duo_play_fight', { durationMs: 1450 });

      const round2Id = setTimeout(() => {
        if (!this.running || !this.active) return;
        rigA.renderer.showBubble('♥', 1100);
        rigB.renderer.showBubble('✨', 1100);
        void rigA.animationController.playAutonomous('duo_play_fight', { durationMs: 1450 });
        void rigB.animationController.playAutonomous('duo_play_fight', { durationMs: 1450 });
      }, 1550);
      this.actionTimers.push(round2Id);

      const endId = setTimeout(() => {
        if (this.running && this.active) {
          rigA.renderer.showBubble('✨', 1100);
          rigB.renderer.showBubble('✨', 1100);
          [rigA, rigB].forEach((rig) => {
            if (rig.behaviorScheduler && typeof rig.behaviorScheduler.onPlayActivity === 'function') {
              rig.behaviorScheduler.onPlayActivity(8);
            }
          });
        }
        this.resumeBoth(rigA, rigB);
      }, 3150);
      this.actionTimers.push(endId);
    }

    async walkTogether(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const goRight = Math.random() < 0.5;
      const startA = goRight ? 40 : Math.max(140, window.innerWidth - 180);
      const startB = goRight ? 128 : Math.max(228, window.innerWidth - 268);

      await Promise.all([
        this.moveCatToX(rigA, startA),
        this.moveCatToX(rigB, startB)
      ]);
      if (!this.running || !this.active) return;

      const facing = goRight ? 'right' : 'left';
      rigA.animationController.currentFacing = facing;
      rigA.renderer.setFacing(facing);
      rigB.animationController.currentFacing = facing;
      rigB.renderer.setFacing(facing);
      rigA.renderer.showBubble('♪', 1200);

      // Walk calmly together with a natural slight phase stagger
      const walkMs = rand(3600, 5200);
      const dir = goRight ? 1 : -1;
      void rigA.animationController.playAutonomous('walk', { durationMs: walkMs, dir });
      const staggerId = setTimeout(() => {
        if (!this.running || !this.active) return;
        void rigB.animationController.playAutonomous('walk', { durationMs: Math.max(1200, walkMs - 320), dir });
      }, 320);
      this.actionTimers.push(staggerId);

      const endId = setTimeout(() => {
        this.resumeBoth(rigA, rigB);
      }, walkMs + 200);
      this.actionTimers.push(endId);
    }

    async runTogether(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const goRight = Math.random() < 0.5;
      const startA = goRight ? 40 : Math.max(140, window.innerWidth - 180);
      const startB = goRight ? 120 : Math.max(220, window.innerWidth - 260);

      await Promise.all([
        this.moveCatToX(rigA, startA),
        this.moveCatToX(rigB, startB)
      ]);
      if (!this.running || !this.active) return;

      const destA = goRight ? Math.max(180, window.innerWidth - 170) : 40;
      const destB = goRight ? Math.max(90, destA - 90) : destA + 90;

      rigA.renderer.showBubble('♪', 1200);
      rigB.renderer.showBubble('♥', 1200);

      await Promise.all([
        this.moveCatToX(rigA, destA),
        this.moveCatToX(rigB, destB)
      ]);
      if (!this.running || !this.active) return;

      [rigA, rigB].forEach((rig) => {
        if (rig.behaviorScheduler && typeof rig.behaviorScheduler.onPlayActivity === 'function') {
          rig.behaviorScheduler.onPlayActivity(10);
        }
      });
      this.resumeBoth(rigA, rigB);
    }
  }

  globalThis.ChromeKittyDuoCoordinator = DuoCoordinator;
})();
