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
      const rigs = this.getRigs();
      if (Array.isArray(rigs) && rigs.length > 0) {
        if (rigs[0] && rigs[0].renderer && typeof rigs[0].renderer.hideFightCloud === 'function') {
          rigs[0].renderer.hideFightCloud(true);
        }
        rigs.forEach((rig) => {
          if (rig && rig.renderer && typeof rig.renderer.setVisible === 'function') {
            rig.renderer.setVisible(true);
          }
        });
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
      if (roll < 0.16) {
        void this.sleepTogether(rigA, rigB);
      } else if (roll < 0.30) {
        void this.eatTogether(rigA, rigB);
      } else if (roll < 0.48) {
        void this.noseToNose(rigA, rigB);
      } else if (roll < 0.66) {
        void this.playTogether(rigA, rigB);
      } else if (roll < 0.80) {
        void this.playFight(rigA, rigB);
      } else if (roll < 0.90) {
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

    moveCatToX(rig, targetX, animName = 'run', options = {}) {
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
        const curX = rig.renderer ? rig.renderer.getPosition().x : 0;
        const dist = Math.abs(clampX(targetX) - curX);
        const speed = typeof options.speedPxPerSec === 'number'
          ? options.speedPxPerSec
          : (animName === 'walk' ? 115 : 175);
        const computedMs = Math.max(2500, Math.ceil((dist / Math.max(60, speed)) * 1000) + 1600);
        const safetyMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : computedMs;
        const safetyId = setTimeout(done, safetyMs);
        this.actionTimers.push(safetyId);
        void ac.chaseToX(clampX(targetX), () => {
          clearTimeout(safetyId);
          done();
        }, { animName, ...options, timeoutMs: safetyMs }).then((started) => {
          if (!started) {
            clearTimeout(safetyId);
            done();
          }
        });
      });
    }

    assignLeftRight(rigA, rigB) {
      const xA = rigA && rigA.renderer ? rigA.renderer.getPosition().x : 0;
      const xB = rigB && rigB.renderer ? rigB.renderer.getPosition().x : 0;
      return xA <= xB ? [rigA, rigB] : [rigB, rigA];
    }

    async sleepTogether(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const [leftRig, rightRig] = this.assignLeftRight(rigA, rigB);
      const minMeet = 90;
      const maxMeet = Math.max(minMeet, window.innerWidth - 210);
      const meetX = rand(minMeet, maxMeet);

      await Promise.all([
        this.moveCatToX(leftRig, meetX - 42, 'walk'),
        this.moveCatToX(rightRig, meetX + 42, 'walk')
      ]);
      if (!this.running || !this.active) return;

      leftRig.renderer.showBubble('zZ 🐟', 1600);
      rightRig.renderer.showBubble('zZ ♥', 1600);

      const sleepMs = rand(10000, 14000);
      void leftRig.animationController.playAutonomous('sleep', { durationMs: sleepMs, facing: 'right' });
      void rightRig.animationController.playAutonomous('sleep', { durationMs: sleepMs, facing: 'left' });

      const endId = setTimeout(() => {
        if (leftRig.behaviorScheduler) leftRig.behaviorScheduler.updateEnergy(100);
        if (rightRig.behaviorScheduler) rightRig.behaviorScheduler.updateEnergy(100);
        this.resumeBoth(leftRig, rightRig);
      }, sleepMs + 200);
      this.actionTimers.push(endId);
    }

    async eatTogether(rigA, rigB, forcedAction = null) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const [leftRig, rightRig] = this.assignLeftRight(rigA, rigB);
      const minMeet = 95;
      const maxMeet = Math.max(minMeet, window.innerWidth - 215);
      const meetX = rand(minMeet, maxMeet);

      await Promise.all([
        this.moveCatToX(leftRig, meetX - 48, 'walk'),
        this.moveCatToX(rightRig, meetX + 48, 'walk')
      ]);
      if (!this.running || !this.active) return;

      const action = forcedAction || (Math.random() < 0.4 ? 'drink' : 'eat');
      leftRig.animationController.playSound(action === 'eat' ? 'crunch' : 'lap');
      void leftRig.animationController.playAutonomous(action, { durationMs: 5000, facing: 'right' });
      void rightRig.animationController.playAutonomous(action, { durationMs: 5000, facing: 'left' });

      const endId = setTimeout(() => {
        [leftRig, rightRig].forEach((rig) => {
          if (rig.behaviorScheduler) {
            rig.behaviorScheduler.fullness = 100;
            rig.behaviorScheduler.happiness = Math.min(100, rig.behaviorScheduler.happiness + 8);
            rig.behaviorScheduler.syncStats();
          }
        });
        this.resumeBoth(leftRig, rightRig);
      }, 5200);
      this.actionTimers.push(endId);
    }

    async noseToNose(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      // Direction-aware: whichever cat is currently on the left faces right; right cat faces left
      const [leftRig, rightRig] = this.assignLeftRight(rigA, rigB);
      const minMeet = 100;
      const maxMeet = Math.max(minMeet, window.innerWidth - 220);
      const meetX = rand(minMeet, maxMeet);

      // Tight greeting distance so noses gently touch on the forward lean frame
      await Promise.all([
        this.moveCatToX(leftRig, meetX - 34, 'walk'),
        this.moveCatToX(rightRig, meetX + 34, 'walk')
      ]);
      if (!this.running || !this.active) return;

      leftRig.renderer.showBubble('♥', 1500);
      rightRig.renderer.showBubble('♥', 1500);
      leftRig.animationController.playSound('chirp');

      void leftRig.animationController.playAutonomous('duo_nose_lean', { durationMs: 1450, facing: 'right' });
      void rightRig.animationController.playAutonomous('duo_nose_lean', { durationMs: 1450, facing: 'left' });

      const endId = setTimeout(() => {
        if (this.running && this.active) {
          [leftRig, rightRig].forEach((rig) => {
            if (rig.behaviorScheduler) {
              rig.behaviorScheduler.happiness = Math.min(100, rig.behaviorScheduler.happiness + 8);
              rig.behaviorScheduler.syncStats();
            }
          });
        }
        this.resumeBoth(leftRig, rightRig);
      }, 1600);
      this.actionTimers.push(endId);
    }

    async playTogether(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const [leftRig, rightRig] = this.assignLeftRight(rigA, rigB);
      const leftX = leftRig.renderer ? leftRig.renderer.getPosition().x : 120;
      const rightX = rightRig.renderer ? rightRig.renderer.getPosition().x : 260;
      const minMeet = 110;
      const maxMeet = Math.max(minMeet, window.innerWidth - 230);
      const meetX = Math.min(Math.max(minMeet, Math.round((leftX + rightX) / 2)), maxMeet);

      await Promise.all([
        this.moveCatToX(leftRig, meetX - 44, 'run', { speedPxPerSec: 230, stopDistance: 12, skipCatch: true, silent: true }),
        this.moveCatToX(rightRig, meetX + 44, 'run', { speedPxPerSec: 230, stopDistance: 12, skipCatch: true, silent: true })
      ]);
      if (!this.running || !this.active) return;

      leftRig.renderer.showBubble('♪', 1400);
      rightRig.renderer.showBubble('♥', 1400);
      void leftRig.animationController.playAutonomous('duo_play_fight', { durationMs: 1100, facing: 'right' });
      void rightRig.animationController.playAutonomous('duo_play_fight', { durationMs: 1100, facing: 'left' });

      const endId = setTimeout(() => {
        if (this.running && this.active) {
          [leftRig, rightRig].forEach((rig) => {
            if (rig.behaviorScheduler && typeof rig.behaviorScheduler.onPlayActivity === 'function') {
              rig.behaviorScheduler.onPlayActivity(10);
            }
          });
        }
        this.resumeBoth(leftRig, rightRig);
      }, 1250);
      this.actionTimers.push(endId);
    }

    async playFight(rigA, rigB) {
      this.active = true;
      this.interruptBoth(rigA, rigB);

      const [leftRig, rightRig] = this.assignLeftRight(rigA, rigB);
      const leftX = leftRig.renderer ? leftRig.renderer.getPosition().x : 120;
      const rightX = rightRig.renderer ? rightRig.renderer.getPosition().x : 260;
      const minMeet = 110;
      const maxMeet = Math.max(minMeet, window.innerWidth - 230);
      // Meet right between the two cats so both run close to each other immediately
      const meetX = Math.min(Math.max(minMeet, Math.round((leftX + rightX) / 2)), maxMeet);

      // Stage 0: Sprint straight toward each other (no premature heart/paw_tap)
      await Promise.all([
        this.moveCatToX(leftRig, meetX - 44, 'run', { speedPxPerSec: 290, stopDistance: 10, skipCatch: true, silent: true }),
        this.moveCatToX(rightRig, meetX + 44, 'run', { speedPxPerSec: 290, stopDistance: 10, skipCatch: true, silent: true })
      ]);
      if (!this.running || !this.active) return;

      // Snap to crisp standoff distance facing each other
      const floorY = leftRig.renderer.getFloorY();
      leftRig.renderer.setPosition({ x: clampX(meetX - 44), y: floorY });
      rightRig.renderer.setPosition({ x: clampX(meetX + 44), y: floorY });

      // Stage 1: Dedicated fierce-cute standoff (glare → crouch → arched back → hiss → coil → lunge!)
      leftRig.renderer.showBubble('!', 1000);
      rightRig.renderer.showBubble('💢', 1000);
      rightRig.animationController.playSound('hiss');
      void leftRig.animationController.playAutonomous('duo_fight_standoff', { durationMs: 1180, facing: 'right' });
      void rightRig.animationController.playAutonomous('duo_fight_standoff', { durationMs: 1180, facing: 'left' });

      // Stage 2: Collide straight into classic cartoon fight cloud!
      const cloudStartId = setTimeout(() => {
        if (!this.running || !this.active) return;
        const curFloorY = leftRig.renderer.getFloorY();
        leftRig.renderer.setPosition({ x: clampX(meetX - 6), y: curFloorY });
        rightRig.renderer.setPosition({ x: clampX(meetX + 6), y: curFloorY });
        leftRig.renderer.setVisible(false);
        rightRig.renderer.setVisible(false);

        const cloudCenterX = clampX(meetX) + 60;
        const cloudCenterY = curFloorY + 62;
        if (typeof leftRig.renderer.showFightCloud === 'function') {
          leftRig.renderer.showFightCloud(cloudCenterX, cloudCenterY, 1950);
          leftRig.animationController.playSound('bell');
        }
      }, 1180);
      this.actionTimers.push(cloudStartId);

      // Stage 3: Cloud pops away — cats bounce apart & shake off dust!
      const endId = setTimeout(() => {
        if (typeof leftRig.renderer.hideFightCloud === 'function') {
          leftRig.renderer.hideFightCloud(true);
        }
        const curFloorY = leftRig.renderer.getFloorY();
        leftRig.renderer.setVisible(true);
        rightRig.renderer.setVisible(true);
        leftRig.renderer.setPosition({ x: clampX(meetX - 64), y: curFloorY });
        rightRig.renderer.setPosition({ x: clampX(meetX + 64), y: curFloorY });

        if (this.running && this.active) {
          leftRig.renderer.showBubble('✨', 1100);
          rightRig.renderer.showBubble('♪', 1100);
          void leftRig.animationController.playAutonomous('shake', { facing: 'right' });
          void rightRig.animationController.playAutonomous('shake', { facing: 'left' });
          [leftRig, rightRig].forEach((rig) => {
            if (rig.behaviorScheduler && typeof rig.behaviorScheduler.onPlayActivity === 'function') {
              rig.behaviorScheduler.onPlayActivity(10);
            }
          });
        }

        const resumeId = setTimeout(() => {
          this.resumeBoth(leftRig, rightRig);
        }, 900);
        this.actionTimers.push(resumeId);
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
        this.moveCatToX(rigA, startA, 'walk'),
        this.moveCatToX(rigB, startB, 'walk')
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
        this.moveCatToX(rigA, startA, 'walk'),
        this.moveCatToX(rigB, startB, 'walk')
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
