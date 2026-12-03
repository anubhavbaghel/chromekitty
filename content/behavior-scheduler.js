(() => {
  'use strict';

  const MIN_INTERVAL_MS = 8000;
  const MAX_INTERVAL_MS = 16000;
  const ROUTINE_STEP_GAP_MS = 950;
  const USER_IDLE_THRESHOLD_MS = 22000;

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
      this.fullness = 80;
      this.playfulness = 55;
      this.routineQueue = [];
      this.currentPosture = 'sit'; // 'sit' | 'stand' | 'loaf' | 'lay' | 'sleep'
      this.lastUserActivityTs = Date.now();
      this.lastRoutineType = null;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    noteUserActivity() {
      this.lastUserActivityTs = Date.now();
    }

    isUserIdle() {
      return Date.now() - this.lastUserActivityTs >= USER_IDLE_THRESHOLD_MS;
    }

    onFeed() {
      this.fullness = 100;
      this.updateEnergy(this.energy + 35);
      this.playfulness = Math.max(20, this.playfulness - 15);
    }

    onPet() {
      this.noteUserActivity();
      this.playfulness = Math.max(15, this.playfulness - 10);
      this.updateEnergy(this.energy + 5);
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

      const has = (name) => available.some((a) => a.name === name);

      // If we have queued steps from an active routine, execute the next step
      if (this.routineQueue.length > 0) {
        const nextStep = this.routineQueue.shift();
        if (nextStep.isTransition || has(nextStep.name)) {
          this.runStep(nextStep, available);
          return;
        }
        this.routineQueue = [];
      }

      // Natural decay between routines
      this.fullness = Math.max(0, this.fullness - 6);
      this.playfulness = Math.min(100, this.playfulness + 8);

      // Build a coherent cat routine based on needs & browser context
      const routine = this.pickRoutine(has);
      if (routine.length === 0) {
        const fallback = available[Math.floor(Math.random() * available.length)];
        routine.push({ name: fallback.name });
      }

      const firstStep = routine.shift();
      this.routineQueue = routine;
      this.runStep(firstStep, available);
    }

    pickRoutine(has) {
      const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

      // 1. Tired: stretch & yawn, loaf, then take a cozy nap, then wake up & groom
      if (this.energy <= 28 && has('sleep')) {
        this.lastRoutineType = 'nap';
        const steps = [];
        if (has('yawn')) steps.push({ name: 'yawn' });
        if (has('loaf')) steps.push({ name: 'loaf', durationMs: 3200 });
        else if (has('stretch')) steps.push({ name: 'stretch' });
        steps.push({ name: 'sleep', durationMs: rand(9000, 14000) });
        if (has('yawn')) steps.push({ name: 'yawn' });
        if (has('stretch')) steps.push({ name: 'stretch' });
        if (has('groom')) steps.push({ name: 'groom', durationMs: 3600 });
        else if (has('look')) steps.push({ name: 'look' });
        return steps;
      }

      // 2. Hungry / Thirsty: look around, walk over, eat or drink, then groom & sit
      if (this.fullness <= 35 && (has('eat') || has('drink'))) {
        this.lastRoutineType = 'meal';
        const steps = [];
        if (has('look')) steps.push({ name: 'look' });
        if (has('walk')) steps.push({ name: 'walk', durationMs: rand(1600, 2400) });
        if (has('drink') && Math.random() < 0.38) {
          steps.push({ name: 'drink', durationMs: rand(3600, 4600) });
        } else if (has('eat')) {
          steps.push({ name: 'eat', durationMs: rand(3800, 4800) });
        }
        if (has('groom')) steps.push({ name: 'groom', durationMs: 3400 });
        else if (has('sit')) steps.push({ name: 'sit', durationMs: 2200 });
        return steps;
      }

      // 3. User is idle / reading: settle down cozily (knead -> loaf / lay / sleep)
      if (this.isUserIdle() && this.lastRoutineType !== 'cozy' && (has('loaf') || has('lay') || has('sleep'))) {
        this.lastRoutineType = 'cozy';
        const steps = [];
        if (has('knead') && Math.random() < 0.5) steps.push({ name: 'knead', durationMs: 3800 });
        else if (has('sit')) steps.push({ name: 'sit', durationMs: 2400 });
        if (has('loaf') && Math.random() < 0.45) {
          steps.push({ name: 'loaf', durationMs: rand(6500, 9500) });
        } else if (has('lay') && Math.random() < 0.6) {
          steps.push({ name: 'lay', durationMs: rand(6000, 9000) });
        } else if (has('sleep')) {
          steps.push({ name: 'sleep', durationMs: rand(8000, 12000) });
        }
        return steps;
      }

      // 4. Playful / bored: hunt & pounce routine (look -> stalk -> jump/play -> sit)
      if (this.playfulness >= 68 && this.energy >= 45 && (has('stalk') || has('play'))) {
        this.lastRoutineType = 'hunt';
        const steps = [];
        if (has('look')) steps.push({ name: 'look' });
        if (has('stalk')) steps.push({ name: 'stalk', durationMs: rand(2000, 3000) });
        if (has('jump') && Math.random() < 0.6) {
          steps.push({ name: 'jump' });
        } else if (has('play')) {
          steps.push({ name: 'play', durationMs: rand(2600, 3600) });
        }
        if (has('sit')) steps.push({ name: 'sit', durationMs: 1800 });
        return steps;
      }

      // 5. Soothing everyday cat routines (loaf/lay/knead, groom, gentle roam, calm sit, rare play/zoomies)
      const roll = Math.random();
      if (roll < 0.25 && (has('loaf') || has('lay'))) {
        this.lastRoutineType = 'lounge';
        const steps = [];
        if (has('knead') && Math.random() < 0.45) steps.push({ name: 'knead', durationMs: 3800 });
        if (has('loaf') && Math.random() < 0.5) {
          steps.push({ name: 'loaf', durationMs: rand(6500, 9500) });
        } else if (has('lay')) {
          steps.push({ name: 'lay', durationMs: rand(6500, 10000) });
        }
        return steps;
      }
      if (roll < 0.42 && has('groom')) {
        this.lastRoutineType = 'groom';
        return [
          { name: 'groom', durationMs: rand(3800, 5000) },
          ...(has('sit') ? [{ name: 'sit', durationMs: rand(3000, 4500) }] : [])
        ];
      }
      if (roll < 0.66 && has('walk')) {
        this.lastRoutineType = 'roam';
        const steps = [{ name: 'walk', durationMs: rand(2200, 3400) }];
        if (has('look')) steps.push({ name: 'look' });
        if (has('sit')) steps.push({ name: 'sit', durationMs: rand(3500, 5500) });
        return steps;
      }
      if (roll < 0.78 && has('sit')) {
        this.lastRoutineType = 'sit';
        const steps = [{ name: 'sit', durationMs: rand(4000, 6500) }];
        if (has('yawn') && Math.random() < 0.35) steps.push({ name: 'yawn' });
        return steps;
      }
      if (roll < 0.90 && (has('scratch') || has('play'))) {
        this.lastRoutineType = 'playtime';
        const steps = [];
        if (has('scratch')) steps.push({ name: 'scratch', durationMs: rand(2400, 3200) });
        if (has('play')) steps.push({ name: 'play', durationMs: rand(2400, 3200) });
        return steps;
      }
      if (roll < 0.96 && has('hop')) {
        this.lastRoutineType = 'hop';
        const steps = [{ name: 'hop', durationMs: rand(1400, 2000) }];
        if (has('look')) steps.push({ name: 'look' });
        return steps;
      }
      if (this.energy >= 80 && has('run')) {
        this.lastRoutineType = 'zoomies';
        const steps = [{ name: 'run', durationMs: rand(1800, 2400) }];
        if (has('lay')) steps.push({ name: 'lay', durationMs: 5500 });
        return steps;
      }

      this.lastRoutineType = 'sit';
      return has('sit') ? [{ name: 'sit', durationMs: rand(3500, 5500) }] : [];
    }

    getPostureForActivity(name) {
      if (['walk', 'run', 'stalk', 'hop', 'jump', 'scratch', 'stretch', 'eat', 'drink'].includes(name)) {
        return 'stand';
      }
      if (name === 'loaf' || name === 'knead') {
        return 'loaf';
      }
      if (name === 'lay') {
        return 'lay';
      }
      if (name === 'sleep') {
        return 'sleep';
      }
      return 'sit';
    }

    getTransitionChain(fromPosture, toPosture) {
      if (fromPosture === toPosture) {
        return [];
      }
      if (fromPosture === 'sit' && toPosture === 'stand') {
        return [{ name: 'sit_to_stand', isTransition: true, endPosture: 'stand' }];
      }
      if (fromPosture === 'stand' && toPosture === 'sit') {
        return [{ name: 'stand_to_sit', isTransition: true, endPosture: 'sit' }];
      }
      if (fromPosture === 'sit' && (toPosture === 'loaf' || toPosture === 'sleep')) {
        return [{ name: 'sit_to_loaf', isTransition: true, endPosture: 'loaf' }];
      }
      if (fromPosture === 'stand' && (toPosture === 'loaf' || toPosture === 'sleep')) {
        return [
          { name: 'stand_to_sit', isTransition: true, endPosture: 'sit' },
          { name: 'sit_to_loaf', isTransition: true, endPosture: 'loaf' }
        ];
      }
      if (fromPosture === 'lay' && toPosture === 'sit') {
        return [{ name: 'lay_to_sit', isTransition: true, endPosture: 'sit' }];
      }
      if (fromPosture === 'lay' && toPosture === 'stand') {
        return [
          { name: 'lay_to_sit', isTransition: true, endPosture: 'sit' },
          { name: 'sit_to_stand', isTransition: true, endPosture: 'stand' }
        ];
      }
      if (fromPosture === 'lay' && (toPosture === 'loaf' || toPosture === 'sleep')) {
        return [
          { name: 'lay_to_sit', isTransition: true, endPosture: 'sit' },
          { name: 'sit_to_loaf', isTransition: true, endPosture: 'loaf' }
        ];
      }
      return [];
    }

    runStep(step, available) {
      const targetPosture = step.endPosture || this.getPostureForActivity(step.name);
      if (
        !step.isTransition &&
        this.animationController &&
        this.animationController.character === 'white'
      ) {
        const bridges = this.getTransitionChain(this.currentPosture, targetPosture);
        if (bridges.length > 0) {
          this.routineQueue.unshift(step);
          const firstBridge = bridges.shift();
          for (let i = bridges.length - 1; i >= 0; i--) {
            this.routineQueue.unshift(bridges[i]);
          }
          step = firstBridge;
        }
      }

      const name = step.name;
      // Update needs per activity
      if (step.isTransition || name === 'sleep') {
        // No extra drain during transitions; sleep restores on completion
      } else if (name === 'lay' || name === 'sit' || name === 'loaf' || name === 'knead' || name === 'groom') {
        this.updateEnergy(this.energy + (name === 'lay' || name === 'loaf' ? 14 : 8));
      } else if (name === 'eat' || name === 'drink') {
        this.fullness = 100;
        this.updateEnergy(this.energy + 12);
      } else if (name === 'run' || name === 'jump') {
        this.updateEnergy(this.energy - 18);
        this.fullness = Math.max(0, this.fullness - 6);
        this.playfulness = Math.max(0, this.playfulness - 20);
      } else if (name === 'play' || name === 'stalk' || name === 'scratch' || name === 'hop') {
        this.updateEnergy(this.energy - 10);
        this.playfulness = Math.max(0, this.playfulness - 15);
      } else if (name === 'walk') {
        this.updateEnergy(this.energy - 8);
      }

      this.state = 'active';
      this.activeActivity = name;

      if (typeof this.animationController.playAutonomous === 'function') {
        this.animationController.playAutonomous(name, {
          durationMs: step.durationMs,
          onComplete: () => {
            if (this.state === 'active' && this.activeActivity === name) {
              if (name === 'sleep') {
                this.updateEnergy(100);
              }
              this.currentPosture = step.endPosture || this.getPostureForActivity(name);
              this.activeActivity = null;
              this.state = 'idle';
              if (this.routineQueue.length > 0 && this.canRun()) {
                this.clearTimer();
                const gapMs = step.isTransition ? 40 : ROUTINE_STEP_GAP_MS;
                this.timerId = setTimeout(() => {
                  this.timerId = null;
                  this.tick();
                }, gapMs);
              } else {
                this.scheduleNext();
              }
            }
          }
        });
      } else {
        this.routineQueue = [];
        this.activeActivity = null;
        this.state = 'idle';
        this.scheduleNext();
      }
    }

    interrupt(clearActivity = true) {
      this.clearTimer();
      this.routineQueue = [];
      if (clearActivity) {
        this.currentPosture = 'sit';
      }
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
