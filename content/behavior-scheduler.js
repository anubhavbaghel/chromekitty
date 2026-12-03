(() => {
  'use strict';

  const MIN_INTERVAL_MS = 14000;
  const MAX_INTERVAL_MS = 28000;
  const ROUTINE_STEP_GAP_MS = 1200;
  const USER_IDLE_THRESHOLD_MS = 18000;
  const MOOD_THOUGHT_COOLDOWN_MS = 25000;

  function clampStat(val, fallback) {
    return typeof val === 'number' && !Number.isNaN(val)
      ? Math.max(0, Math.min(100, val))
      : fallback;
  }

  class BehaviorScheduler {
    constructor({
      animationController,
      activities = [],
      initialEnergy = 100,
      initialFullness = 80,
      initialHygiene = 90,
      initialHappiness = 80,
      initialBondXp = 0,
      onEnergyChange = null,
      onStatsChange = null,
      surfaceScanner = null
    }) {
      this.animationController = animationController;
      this.activities = Array.isArray(activities) ? activities : [];
      this.onEnergyChange = typeof onEnergyChange === 'function' ? onEnergyChange : null;
      this.onStatsChange = typeof onStatsChange === 'function' ? onStatsChange : null;

      this.state = 'idle'; // 'idle' | 'active' | 'paused' | 'destroyed'
      this.activeActivity = null;
      this.timerId = null;
      this.running = false;
      this.isDragging = false;
      this.energy = clampStat(initialEnergy, 100);
      this.fullness = clampStat(initialFullness, 80);
      this.hygiene = clampStat(initialHygiene, 90);
      this.happiness = clampStat(initialHappiness, 80);
      this.bondXp = typeof initialBondXp === 'number' && !Number.isNaN(initialBondXp)
        ? Math.max(0, initialBondXp)
        : 0;
      this.playfulness = 55;
      this.routineQueue = [];
      this.currentPosture = 'sit'; // 'sit' | 'stand' | 'loaf' | 'lay' | 'sleep'
      this.surfaces = [];
      this.lastUserActivityTs = Date.now();
      this.lastRoutineType = null;
      this.lastThoughtTs = 0;
      this.laserEnabled = false;
      this.surfaceScanner = surfaceScanner && typeof surfaceScanner.scan === 'function' ? surfaceScanner : null;
      this.careStreak = 0;
      this.lastCareAt = 0;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      this.handleScroll = this.handleScroll.bind(this);
    }

    noteUserActivity() {
      this.lastUserActivityTs = Date.now();
    }

    isUserIdle() {
      return Date.now() - this.lastUserActivityTs >= USER_IDLE_THRESHOLD_MS;
    }

    showMoodBubble(symbol, durationMs = 1800) {
      if (!this.running || this.state === 'destroyed' || this.isDragging) {
        return;
      }
      if (this.animationController && this.animationController.interacting) {
        return;
      }
      if (this.animationController && typeof this.animationController.showMoodBubble === 'function') {
        this.animationController.showMoodBubble(symbol, durationMs);
      }
    }

    maybeShowThought() {
      if (this.state !== 'idle') {
        return false;
      }
      if (!this.running || this.state === 'destroyed' || this.isDragging) {
        return false;
      }
      if (this.animationController && this.animationController.interacting) {
        return false;
      }
      const now = Date.now();
      if (now - this.lastThoughtTs < MOOD_THOUGHT_COOLDOWN_MS) {
        return false;
      }

      const thought = this.pickThought();
      if (!thought) {
        return false;
      }
      this.lastThoughtTs = now;
      this.showMoodBubble(thought.symbol, thought.durationMs);
      return true;
    }

    pickThought() {
      if (this.energy <= 25) {
        return { symbol: 'zZ', durationMs: 2200 };
      }
      if (this.fullness <= 25) {
        return { symbol: '🐟', durationMs: 1800 };
      }
      if (this.playfulness <= 12) {
        return { symbol: '♪', durationMs: 1500 };
      }
      return null;
    }

    scanSurfaces() {
      if (this.surfaceScanner) {
        this.surfaces = this.surfaceScanner.scan();
      } else {
        this.surfaces = [];
      }
      return this.surfaces;
    }

    syncStats() {
      if (this.onStatsChange) {
        this.onStatsChange({
          energy: this.energy,
          fullness: this.fullness,
          hygiene: this.hygiene,
          happiness: this.happiness,
          bondXp: this.bondXp,
          careStreak: this.careStreak
        });
      }
    }

    onFeed() {
      this.fullness = 100;
      this.happiness = Math.min(100, this.happiness + 8);
      this.bondXp += 5;
      this.updateEnergy(this.energy + 35);
      this.playfulness = Math.max(20, this.playfulness - 15);
      this.syncStats();
    }

    onPet() {
      this.noteUserActivity();
      this.playfulness = Math.min(100, this.playfulness + 30);
      this.happiness = Math.min(100, this.happiness + 10);
      this.bondXp += 4;
      this.updateEnergy(this.energy + 8);
      this.syncStats();
    }

    onCare(action) {
      this.noteUserActivity();
      if (Date.now() - this.lastCareAt > 24 * 60 * 60 * 1000) {
        this.careStreak = 0;
      }
      this.lastCareAt = Date.now();
      this.careStreak = this.careStreak + 1;
      if (action === 'eat' || action === 'drink') {
        this.fullness = 100;
        this.happiness = Math.min(100, this.happiness + 8);
        this.bondXp += 5;
        if (action === 'eat') {
          this.updateEnergy(this.energy + 20);
        }
      } else if (action === 'groom') {
        this.hygiene = 100;
        this.happiness = Math.min(100, this.happiness + 6);
        this.bondXp += 4;
      } else if (action === 'play') {
        this.happiness = Math.min(100, this.happiness + 15);
        this.bondXp += 8;
        this.playfulness = Math.min(100, this.playfulness + 20);
        this.updateEnergy(this.energy - 10);
      }
      this.syncStats();
    }

    setEnergy(val) {
      if (typeof val === 'number') {
        this.energy = Math.max(0, Math.min(100, val));
      }
    }

    setLaserEnabled(enabled) {
      this.laserEnabled = enabled === true;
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
        !this.isDragging &&
        !this.animationController.isChasing
      );
    }

    start() {
      if (this.running || this.state === 'destroyed') {
        return;
      }
      this.running = true;
      this.state = 'idle';
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      window.addEventListener('scroll', this.handleScroll, { passive: true });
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
      window.removeEventListener('scroll', this.handleScroll);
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

      this.maybeShowThought();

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

      // Natural slow decay between routines (lazy cat builds boredom slowly)
      this.fullness = Math.max(0, this.fullness - 4);
      this.hygiene = Math.max(0, this.hygiene - 2);
      this.happiness = Math.max(0, this.happiness - 1);
      this.playfulness = Math.min(100, this.playfulness + 2);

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

      // 1. Tired: yawn, loaf, then take a long cozy nap
      if (this.energy <= 35 && has('sleep')) {
        this.lastRoutineType = 'nap';
        const steps = [];
        if (has('yawn')) steps.push({ name: 'yawn' });
        if (has('loaf')) steps.push({ name: 'loaf', durationMs: 4200 });
        steps.push({ name: 'sleep', durationMs: rand(12000, 18000) });
        if (has('yawn')) steps.push({ name: 'yawn' });
        if (has('stretch')) steps.push({ name: 'stretch' });
        return steps;
      }

      // 2. Hungry / Thirsty: walk over, eat or drink, then groom & sit
      if (this.fullness <= 30 && (has('eat') || has('drink'))) {
        this.lastRoutineType = 'meal';
        if (this.animationController && this.animationController.renderer && typeof this.animationController.renderer.showBubble === 'function') {
          this.animationController.renderer.showBubble('🐟', 1400);
        }
        const steps = [];
        if (has('notice')) steps.push({ name: 'notice' });
        if (has('walk')) steps.push({ name: 'walk', durationMs: rand(2200, 3200) });
        if (has('drink') && Math.random() < 0.4) {
          steps.push({ name: 'drink', durationMs: rand(3800, 4800) });
        } else if (has('eat')) {
          steps.push({ name: 'eat', durationMs: rand(4000, 5000) });
        }
        if (has('groom')) steps.push({ name: 'groom', durationMs: 4000 });
        return steps;
      }

      // 3. User is idle / reading: curl up for a long cozy rest
      if (this.isUserIdle() && this.lastRoutineType !== 'cozy' && (has('loaf') || has('lay') || has('sleep'))) {
        this.lastRoutineType = 'cozy';
        const steps = [];
        if (has('knead') && Math.random() < 0.4) steps.push({ name: 'knead', durationMs: 4000 });
        if (has('loaf') && Math.random() < 0.45) {
          steps.push({ name: 'loaf', durationMs: rand(9000, 14000) });
        } else if (has('lay') && Math.random() < 0.55) {
          steps.push({ name: 'lay', durationMs: rand(8000, 13000) });
        } else if (has('sleep')) {
          steps.push({ name: 'sleep', durationMs: rand(11000, 16000) });
        }
        return steps;
      }

      // 4. Only playful right after user interaction (petting/playing)
      if (this.playfulness >= 80 && this.energy >= 45 && (has('play') || has('stalk'))) {
        this.lastRoutineType = 'hunt';
        const steps = [];
        if (has('play')) steps.push({ name: 'play', durationMs: rand(2600, 3400) });
        else if (has('stalk')) steps.push({ name: 'stalk', durationMs: 2200 });
        if (has('sit')) steps.push({ name: 'sit', durationMs: 3000 });
        return steps;
      }

      // 5. Lazy everyday cat routines: mostly loafing, splooting, sleeping, grooming, and calm sitting
      const roll = Math.random();
      if (roll < 0.35 && (has('loaf') || has('lay'))) {
        this.lastRoutineType = 'lounge';
        const steps = [];
        if (has('knead') && Math.random() < 0.3) steps.push({ name: 'knead', durationMs: 3800 });
        if (has('loaf') && Math.random() < 0.55) {
          steps.push({ name: 'loaf', durationMs: rand(9000, 14000) });
        } else if (has('lay')) {
          steps.push({ name: 'lay', durationMs: rand(8000, 13000) });
        }
        return steps;
      }
      if (roll < 0.55 && has('sleep')) {
        this.lastRoutineType = 'nap';
        return [{ name: 'sleep', durationMs: rand(10000, 15000) }];
      }
      if (this.hygiene <= 45 && has('groom')) {
        this.lastRoutineType = 'groom';
        return [
          { name: 'groom', durationMs: rand(4200, 5600) },
          ...(has('sit') ? [{ name: 'sit', durationMs: rand(3500, 5500) }] : [])
        ];
      }

      if (roll < 0.72 && has('groom')) {
        this.lastRoutineType = 'groom';
        return [
          { name: 'groom', durationMs: rand(4200, 5600) },
          ...(has('sit') ? [{ name: 'sit', durationMs: rand(4000, 6500) }] : [])
        ];
      }
      if (roll < 0.86 && has('sit')) {
        this.lastRoutineType = 'sit';
        const steps = [{ name: 'sit', durationMs: rand(5500, 8500) }];
        if (has('notice') && Math.random() < 0.35) steps.push({ name: 'notice' });
        else if (has('yawn') && Math.random() < 0.4) steps.push({ name: 'yawn' });
        return steps;
      }
      if (has('walk')) {
        this.lastRoutineType = 'roam';
        return [
          { name: 'walk', durationMs: rand(3500, 5800) },
          ...(has('sit') ? [{ name: 'sit', durationMs: rand(4000, 6000) }] : [])
        ];
      }

      this.lastRoutineType = 'sit';
      return has('sit') ? [{ name: 'sit', durationMs: rand(5000, 8000) }] : [];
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

    async runStep(step, available) {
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
        if (name === 'groom') {
          this.hygiene = 100;
        }
        if (name === 'knead') {
          this.happiness = Math.min(100, this.happiness + 10);
        }
      } else if (name === 'eat' || name === 'drink') {
        this.fullness = 100;
        this.updateEnergy(this.energy + 12);
      } else if (name === 'run' || name === 'jump') {
        this.updateEnergy(this.energy - 18);
        this.fullness = Math.max(0, this.fullness - 6);
        this.playfulness = Math.max(0, this.playfulness - 20);
      } else if (name === 'play' || name === 'stalk' || name === 'scratch' || name === 'hop' || name === 'paw') {
        this.updateEnergy(this.energy - 10);
        this.playfulness = Math.max(0, this.playfulness - 15);
        if (name === 'play' || name === 'paw') {
          this.happiness = Math.min(100, this.happiness + 10);
        }
      } else if (name === 'walk') {
        this.updateEnergy(this.energy - 8);
      }
      this.syncStats();

      this.state = 'active';
      this.activeActivity = name;

      if (typeof this.animationController.playAutonomous === 'function') {
        if (name === 'jump') {
          const ledges = this.scanSurfaces();
          if (ledges.length > 0) {
            const ledge = ledges[0];
            const landedOk = await this.animationController.jumpToLedge(ledge, (landedPos) => {
              this.currentPosture = landedPos ? 'loaf' : 'sit';
              this.state = 'idle';
              this.activeActivity = null;
              this.scheduleNext();
            });
            if (landedOk) {
              return;
            }
          }
        }
        this.animationController.playAutonomous(name, {
          durationMs: step.durationMs,
          onComplete: () => {
            if (this.state === 'active' && this.activeActivity === name) {
              if (name === 'sleep') {
                this.updateEnergy(100);
                this.syncStats();
              }
              this.currentPosture = step.endPosture || this.getPostureForActivity(name);
              this.activeActivity = null;
              this.state = 'idle';
              if (this.routineQueue.length > 0 && this.canRun()) {
                this.clearTimer();
                const gapMs = step.isTransition ? 0 : ROUTINE_STEP_GAP_MS;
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
              this.syncStats();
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

    handleScroll() {
      const surfaces = this.scanSurfaces();
      const perched = ['loaf', 'lay', 'sleep'].includes(this.currentPosture);
      if (perched && surfaces.length === 0) {
        if (this.animationController && typeof this.animationController.dropToFloor === 'function') {
          this.animationController.dropToFloor();
        }
      }
    }
  }

  globalThis.ChromeKittyBehaviorScheduler = BehaviorScheduler;
})();
