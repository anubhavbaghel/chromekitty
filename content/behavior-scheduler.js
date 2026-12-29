(() => {
  'use strict';

  const MIN_INTERVAL_MS = 14000;
  const MAX_INTERVAL_MS = 28000;
  const ROUTINE_STEP_GAP_MS = 1200;
  const USER_IDLE_THRESHOLD_MS = 18000;
  const SLEEP_DISTURB_DURATION_MS = 5000;
  const SLEEP_DISTURB_GAP_MS = 1500;
  const MOOD_THOUGHT_COOLDOWN_MS = 25000;

  function clampStat(val, fallback) {
    return typeof val === 'number' && !Number.isNaN(val)
      ? Math.max(0, Math.min(100, val))
      : fallback;
  }

  class BehaviorScheduler {
    constructor({
      animationController,
      character = 'white',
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
      this.character = ['white', 'black'].includes(character) ? character : 'orange';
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
      this.isDeepSleeping = false;
      this.disturbStreakStartTs = 0;
      this.lastDisturbTs = 0;
      this.lastRoutineType = null;
      this.lastThoughtTs = 0;
      this.laserEnabled = false;
      this.playModeEnabled = false;
      this.surfaceScanner = surfaceScanner && typeof surfaceScanner.scan === 'function' ? surfaceScanner : null;
      this.careStreak = 0;
      this.lastCareAt = 0;

      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
      this.handleScroll = this.handleScroll.bind(this);
    }

    noteUserActivity(weight = 1) {
      const now = Date.now();
      this.lastUserActivityTs = now;

      if (this.state === 'active' && this.activeActivity === 'sleep' && this.isDeepSleeping) {
        if (this.lastDisturbTs === 0 || now - this.lastDisturbTs > SLEEP_DISTURB_GAP_MS) {
          this.disturbStreakStartTs = now;
        }
        this.lastDisturbTs = now;
        const effectiveElapsed = (now - this.disturbStreakStartTs) * weight;
        if (effectiveElapsed >= SLEEP_DISTURB_DURATION_MS) {
          this.wakeFromSleep();
        }
      } else {
        this.disturbStreakStartTs = 0;
        this.lastDisturbTs = 0;
      }
    }

    wakeFromSleep() {
      if (this.activeActivity !== 'sleep') {
        return;
      }
      this.isDeepSleeping = false;
      this.disturbStreakStartTs = 0;
      this.lastDisturbTs = 0;
      this.updateEnergy(100);
      this.syncStats();
      this.interrupt(true);
      if (this.animationController && typeof this.animationController.playAutonomous === 'function') {
        const followUp = this.character === 'black' ? 'stretch' : 'shake';
        this.animationController.playAutonomous('wake_up', {
          onComplete: () => {
            if (this.running && this.state === 'idle' && Math.random() < 0.5) {
              this.animationController.playAutonomous(followUp);
            }
            this.scheduleNext();
          }
        });
        return;
      }
      this.scheduleNext();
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
        const catFoods = ['🐟', '🍤', '🥛', '🥫', '🍗', '🐠'];
        const pick = catFoods[Math.floor(Math.random() * catFoods.length)];
        return { symbol: pick, durationMs: 1900 };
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
      } else if (action === 'play') {
        this.happiness = Math.min(100, this.happiness + 15);
        this.bondXp += 8;
        this.playfulness = Math.min(100, this.playfulness + 20);
        this.updateEnergy(this.energy - 18);
      }
      this.syncStats();
    }

    onPlayActivity(energyCost = 8) {
      if (this.state === 'destroyed') {
        return;
      }
      this.happiness = Math.min(100, this.happiness + 4);
      this.playfulness = Math.max(0, this.playfulness - 8);
      this.updateEnergy(this.energy - energyCost);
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

    setPlayModeEnabled(enabled) {
      this.playModeEnabled = enabled === true;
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
        if (has(nextStep.name)) {
          this.runStep(nextStep, available);
          return;
        }
        this.routineQueue = [];
      }

      // Natural slow decay between routines (lazy cat builds boredom slowly)
      this.updateEnergy(this.energy - 2);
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
      if (this.character === 'black' && typeof this.pickBlackRoutine === 'function') {
        return this.pickBlackRoutine(has);
      }
      const rand = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

      // 1. Tired: yawn -> loaf -> sleep -> wake_up
      if (this.energy <= 35 && has('sleep')) {
        this.lastRoutineType = 'nap';
        const steps = [];
        if (has('yawn')) steps.push({ name: 'yawn' });
        if (has('loaf')) steps.push({ name: 'loaf', durationMs: 4200 });
        steps.push({ name: 'sleep', durationMs: rand(12000, 18000) });
        if (has('wake_up')) steps.push({ name: 'wake_up' });
        return steps;
      }

      // 2. Hungry / Thirsty: curious -> approach -> eat or drink
      if (this.fullness <= 30 && (has('eat') || has('drink'))) {
        this.lastRoutineType = 'meal';
        if (this.animationController && this.animationController.renderer && typeof this.animationController.renderer.showBubble === 'function') {
          const catFoods = ['🐟', '🍤', '🥛', '🥫', '🍗', '🐠'];
          this.animationController.renderer.showBubble(catFoods[Math.floor(Math.random() * catFoods.length)], 1600);
          if (typeof this.animationController.playSound === 'function' && Math.random() < 0.7) {
            this.animationController.playSound('meow_request');
          }
        }
        const steps = [];
        if (has('curious')) steps.push({ name: 'curious' });
        if (has('walk')) steps.push({ name: 'walk', durationMs: rand(2200, 3200) });
        if (has('drink') && Math.random() < 0.4) {
          steps.push({ name: 'drink', durationMs: 5000 });
        } else if (has('eat')) {
          steps.push({ name: 'eat', durationMs: 5000 });
        }
        return steps;
      }

      // 3. User is idle / reading: curl up and sleep until disturbed for quite some time
      if (this.isUserIdle() && has('sleep')) {
        this.lastRoutineType = 'cozy';
        this.isDeepSleeping = true;
        return [{ name: 'sleep', durationMs: 0 }];
      }

      if (this.hygiene <= 45 && has('groom')) {
        this.lastRoutineType = 'groom';
        return [{ name: 'groom', durationMs: rand(3500, 5000) }];
      }

      // 5. Everyday routines — distinct, non-overlapping personality weights for White vs Pixel Kitty
      const roll = Math.random();
      if (this.character === 'black') {
        // Pixel Kitty: calm, elegant, peaceful, independent, with sharp fierce hunting bursts
        if (roll < 0.22 && has('lay')) {
          this.lastRoutineType = 'lay';
          return [{ name: 'lay', durationMs: rand(12000, 18000) }];
        }
        if (roll < 0.40 && has('loaf')) {
          this.lastRoutineType = 'lounge';
          return [{ name: 'loaf', durationMs: rand(10000, 16000) }];
        }
        if (roll < 0.52 && has('groom')) {
          this.lastRoutineType = 'groom';
          return [
            { name: 'groom', durationMs: rand(2800, 4200) },
            ...(has('shake') && Math.random() < 0.4 ? [{ name: 'shake' }] : [])
          ];
        }
        if (roll < 0.64 && has('walk')) {
          this.lastRoutineType = 'roam';
          return [
            { name: 'walk', durationMs: rand(3400, 5600) },
            ...(has('curious') && Math.random() < 0.5 ? [{ name: 'curious' }] : [])
          ];
        }
        if (roll < 0.76 && (has('stalk') || has('pounce') || has('vertical_jump'))) {
          this.lastRoutineType = 'hunt';
          const steps = [];
          if (has('stalk')) steps.push({ name: 'stalk', durationMs: rand(1800, 2600) });
          const strike = Math.random() < 0.65 && has('pounce') ? 'pounce' : (has('vertical_jump') ? 'vertical_jump' : 'paw_tap');
          if (has(strike)) steps.push({ name: strike });
          return steps;
        }
        if (roll < 0.85 && (has('stretch') || has('yawn'))) {
          this.lastRoutineType = 'unwind';
          const steps = [];
          if (has('yawn')) steps.push({ name: 'yawn' });
          if (has('stretch')) steps.push({ name: 'stretch' });
          return steps;
        }
        if (roll < 0.92 && (has('curious') || has('paw_tap'))) {
          this.lastRoutineType = 'observe';
          return [{ name: has('curious') && Math.random() < 0.65 ? 'curious' : 'paw_tap' }];
        }
        if (has('sleep')) {
          this.lastRoutineType = 'nap';
          return [
            { name: 'sleep', durationMs: rand(10000, 15000) },
            ...(has('wake_up') ? [{ name: 'wake_up' }] : [])
          ];
        }
      }

      // White Kitty: playful, happy, affectionate, bouncy
      if (roll < 0.16 && has('lay')) {
        this.lastRoutineType = 'lay';
        return [{ name: 'lay', durationMs: rand(10000, 15000) }];
      }
      if (roll < 0.28 && (has('loaf') || has('lay'))) {
        this.lastRoutineType = 'lounge';
        return [{ name: has('loaf') ? 'loaf' : 'lay', durationMs: rand(8000, 13000) }];
      }
      if (roll < 0.44 && has('walk')) {
        this.lastRoutineType = 'roam';
        return [
          { name: 'walk', durationMs: rand(3200, 5200) },
          ...(has('curious') && Math.random() < 0.45 ? [{ name: 'curious' }] : [])
        ];
      }
      if (roll < 0.49 && has('small_hop')) {
        this.lastRoutineType = 'bounce';
        return [{ name: 'small_hop' }];
      }
      if (roll < 0.70 && (has('groom') || has('scratch'))) {
        this.lastRoutineType = 'groom';
        return [
          { name: has('groom') ? 'groom' : 'scratch', durationMs: rand(2600, 4200) },
          ...(has('shake') && Math.random() < 0.45 ? [{ name: 'shake' }] : [])
        ];
      }
      if (roll < 0.82 && (has('pounce') || has('paw_tap'))) {
        this.lastRoutineType = 'play';
        const steps = [];
        if (has('stalk') && Math.random() < 0.4) steps.push({ name: 'stalk', durationMs: rand(1500, 2200) });
        steps.push({ name: Math.random() < 0.5 && has('pounce') ? 'pounce' : 'paw_tap' });
        return steps;
      }
      if (roll < 0.90 && (has('stretch') || has('yawn'))) {
        this.lastRoutineType = 'unwind';
        const steps = [];
        if (has('stretch')) steps.push({ name: 'stretch' });
        if (has('yawn') && Math.random() < 0.6) steps.push({ name: 'yawn' });
        return steps;
      }
      if (roll < 0.95 && has('curious')) {
        this.lastRoutineType = 'curious';
        return [{ name: 'curious' }];
      }
      if (has('sleep')) {
        this.lastRoutineType = 'nap';
        return [
          { name: 'sleep', durationMs: rand(9000, 14000) },
          ...(has('wake_up') ? [{ name: 'wake_up' }] : [])
        ];
      }

      if (has('lay')) {
        this.lastRoutineType = 'lay';
        return [{ name: 'lay', durationMs: rand(16000, 24000) }];
      }
      this.lastRoutineType = 'sit';
      return has('sit') ? [{ name: 'sit', durationMs: rand(5000, 8000) }] : [];
    }

    async runStep(step, available) {
      const name = step.name;
      // Update needs per activity
      if (name === 'sleep') {
        // Sleep restores on completion
      } else if (name === 'lay' || name === 'sit' || name === 'loaf' || name === 'knead') {
        this.updateEnergy(this.energy + (name === 'lay' || name === 'loaf' ? 4 : 2));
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
      } else if (name === 'play' || name === 'stalk') {
        this.updateEnergy(this.energy - 18);
        this.playfulness = Math.max(0, this.playfulness - 15);
        if (name === 'play') {
          this.happiness = Math.min(100, this.happiness + 10);
        }
      } else if (name === 'groom') {
        this.hygiene = Math.min(100, this.hygiene + 18);
        this.happiness = Math.min(100, this.happiness + 4);
      } else if (name === 'petting') {
        this.happiness = Math.min(100, this.happiness + 12);
      } else if (name === 'yawn' || name === 'stretch' || name === 'wake_up' || name === 'shake') {
        this.updateEnergy(this.energy + 3);
      } else if (name === 'pounce' || name === 'vertical_jump' || name === 'small_hop') {
        this.updateEnergy(this.energy - 10);
        this.playfulness = Math.max(0, this.playfulness - 16);
        this.happiness = Math.min(100, this.happiness + 8);
      } else if (name === 'paw_tap' || name === 'curious') {
        this.updateEnergy(this.energy - 3);
        this.playfulness = Math.max(0, this.playfulness - 6);
        this.happiness = Math.min(100, this.happiness + 4);
      } else if (name === 'scratch' || name === 'hop' || name === 'paw') {
        this.updateEnergy(this.energy - 10);
        this.playfulness = Math.max(0, this.playfulness - 15);
        if (name === 'paw') {
          this.happiness = Math.min(100, this.happiness + 10);
        }
      } else if (name === 'walk') {
        this.updateEnergy(this.energy - 5);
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
                this.timerId = setTimeout(() => {
                  this.timerId = null;
                  this.tick();
                }, ROUTINE_STEP_GAP_MS);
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
      this.isDeepSleeping = false;
      this.disturbStreakStartTs = 0;
      this.lastDisturbTs = 0;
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
      const remainingMs = activity.durationMs === 0 ? 0 : (activity.durationMs || 0) - elapsed;
      if (activity.durationMs !== 0 && remainingMs < 450) {
        this.triggerNow();
        return;
      }
      if (activity.name === 'sleep' && activity.durationMs === 0) {
        this.isDeepSleeping = true;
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
