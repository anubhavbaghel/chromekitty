(() => {
  'use strict';

  const ANIMATION_PRIORITY = {
    IDLE: 1,
    AMBIENT: 2,
    LOCOMOTION: 3,
    INTERACTION: 4
  };

  function buildFrameList(folder, count, prefix = 'frame', ext = 'png') {
    const frames = [];
    for (let i = 1; i <= count; i++) {
      const index = String(i).padStart(2, '0');
      frames.push(`assets/sprites/${folder}/${prefix}_${index}.${ext}`);
    }
    return frames;
  }

  const REGISTRY = {
    idle: {
      name: 'idle',
      frames: buildFrameList('idle', 6, 'idle', 'svg'),
      frameCount: 6,
      fps: 6,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    blink: {
      name: 'blink',
      frames: buildFrameList('blink', 4, 'blink', 'svg'),
      frameCount: 4,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    look: {
      name: 'look',
      frames: buildFrameList('look', 7, 'look', 'svg'),
      frameCount: 7,
      fps: 7,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    sit: {
      name: 'sit',
      frames: buildFrameList('sit', 4, 'sit', 'svg'),
      frameCount: 4,
      fps: 4,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    walk: {
      name: 'walk',
      frames: buildFrameList('walk', 8, 'walk', 'svg'),
      frameCount: 8,
      fps: 12,
      loop: true,
      priority: ANIMATION_PRIORITY.LOCOMOTION,
      onComplete: null
    },
    run: {
      name: 'run',
      frames: buildFrameList('run', 6, 'run', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: true,
      priority: ANIMATION_PRIORITY.LOCOMOTION,
      onComplete: null
    },
    sleep: {
      name: 'sleep',
      frames: buildFrameList('sleep', 6, 'sleep', 'svg'),
      frameCount: 6,
      fps: 4,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    jump: {
      name: 'jump',
      frames: buildFrameList('jump', 6, 'jump', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: false,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    play: {
      name: 'play',
      frames: buildFrameList('play', 6, 'play', 'svg'),
      frameCount: 6,
      fps: 8,
      loop: true,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    paw: {
      name: 'paw',
      frames: buildFrameList('paw', 4, 'paw', 'svg'),
      frameCount: 4,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    scratch: {
      name: 'scratch',
      frames: buildFrameList('scratch', 6, 'scratch', 'svg'),
      frameCount: 6,
      fps: 8,
      loop: true,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    stretch: {
      name: 'stretch',
      frames: buildFrameList('stretch', 6, 'stretch', 'svg'),
      frameCount: 6,
      fps: 5,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    yawn: {
      name: 'yawn',
      frames: buildFrameList('yawn', 6, 'yawn', 'svg'),
      frameCount: 6,
      fps: 5,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    stalk: {
      name: 'stalk',
      frames: buildFrameList('stalk', 6, 'stalk', 'svg'),
      frameCount: 6,
      fps: 8,
      loop: true,
      priority: ANIMATION_PRIORITY.LOCOMOTION,
      onComplete: null
    },
    eat: {
      name: 'eat',
      frames: buildFrameList('eat', 6, 'eat', 'svg'),
      frameCount: 6,
      fps: 7,
      loop: true,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    lay: {
      name: 'lay',
      frames: buildFrameList('lay', 6, 'lay', 'svg'),
      frameCount: 6,
      fps: 5,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    knead: {
      name: 'knead',
      frames: buildFrameList('knead', 6, 'knead', 'svg'),
      frameCount: 6,
      fps: 8,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    loaf: {
      name: 'loaf',
      frames: buildFrameList('loaf', 6, 'loaf', 'svg'),
      frameCount: 6,
      fps: 6,
      loop: true,
      priority: ANIMATION_PRIORITY.IDLE,
      onComplete: null
    },
    drink: {
      name: 'drink',
      frames: buildFrameList('drink', 6, 'drink', 'svg'),
      frameCount: 6,
      fps: 8,
      loop: true,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    startle: {
      name: 'startle',
      frames: buildFrameList('startle', 6, 'startle', 'svg'),
      frameCount: 6,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    hop: {
      name: 'hop',
      frames: buildFrameList('hop', 6, 'hop', 'svg'),
      frameCount: 6,
      fps: 10,
      loop: true,
      priority: ANIMATION_PRIORITY.LOCOMOTION,
      onComplete: null
    },
    welcome: {
      name: 'welcome',
      frames: buildFrameList('welcome', 6, 'welcome', 'svg'),
      frameCount: 6,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.INTERACTION,
      onComplete: null
    },
    notice: {
      name: 'notice',
      frames: buildFrameList('notice', 4, 'notice', 'svg'),
      frameCount: 4,
      fps: 8,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    headtilt: {
      name: 'headtilt',
      frames: buildFrameList('headtilt', 16, 'headtilt', 'svg'),
      frameCount: 16,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    headtilt_left: {
      name: 'headtilt_left',
      frames: buildFrameList('headtilt_left', 16, 'headtilt_left', 'svg'),
      frameCount: 16,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    headtilt_right: {
      name: 'headtilt_right',
      frames: buildFrameList('headtilt_right', 16, 'headtilt_right', 'svg'),
      frameCount: 16,
      fps: 10,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    }
  };

  function buildCharacterFrameList(character, folder, count, prefix = folder) {
    const frames = [];
    for (let i = 1; i <= count; i++) {
      const index = String(i).padStart(2, '0');
      frames.push(`assets/sprites/${character}/${folder}/${prefix}_${index}.png`);
    }
    return frames;
  }

  const WHITE_OVERRIDES = {
    idle: { frameCount: 16, fps: 8 },
    walk: { frameCount: 8, fps: 10 },
    run: { frameCount: 12, fps: 20 },
    sleep: { frameCount: 12, fps: 6 },
    scratch: { frameCount: 12, fps: 12 },
    stalk: { frameCount: 12, fps: 12 },
    eat: { frameCount: 12, fps: 10 },
    lay: { frameCount: 12, fps: 8 },
    loaf: { frameCount: 12, fps: 8 },
    drink: { frameCount: 12, fps: 10 },
    groom: { frameCount: 8, fps: 6, loop: true, priority: ANIMATION_PRIORITY.AMBIENT },
    yawn: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    pounce: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    paw_tap: { frameCount: 8, fps: 8, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    stretch: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    curious: { frameCount: 8, fps: 6, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    duo_play_fight: { frameCount: 8, fps: 8, loop: false, priority: ANIMATION_PRIORITY.INTERACTION, prefix: 'pf' },
    duo_fight_standoff: { frameCount: 8, fps: 7, loop: false, priority: ANIMATION_PRIORITY.INTERACTION, prefix: 'standoff' },
    shake: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    petting: { frameCount: 8, fps: 6, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    vertical_jump: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    wake_up: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    small_hop: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.LOCOMOTION },
    duo_nose_lean: { frameCount: 8, fps: 6, loop: false, priority: ANIMATION_PRIORITY.INTERACTION }
  };

  const BLACK_OVERRIDES = {
    idle: { frameCount: 16, fps: 8, loop: true, priority: ANIMATION_PRIORITY.IDLE },
    curious: { frameCount: 10, fps: 8, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    walk: { frameCount: 8, fps: 10, loop: true, priority: ANIMATION_PRIORITY.LOCOMOTION },
    run: { frameCount: 12, fps: 16, loop: true, priority: ANIMATION_PRIORITY.LOCOMOTION },
    loaf: { frameCount: 12, fps: 8, loop: true, priority: ANIMATION_PRIORITY.IDLE },
    sleep: { frameCount: 8, fps: 4, loop: true, priority: ANIMATION_PRIORITY.IDLE },
    lay: { frameCount: 8, fps: 4, loop: true, priority: ANIMATION_PRIORITY.IDLE },
    groom: { frameCount: 8, fps: 6, loop: true, priority: ANIMATION_PRIORITY.AMBIENT },
    eat: { frameCount: 8, fps: 6, loop: true, priority: ANIMATION_PRIORITY.INTERACTION },
    yawn: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    drink: { frameCount: 8, fps: 6, loop: true, priority: ANIMATION_PRIORITY.INTERACTION },
    stretch: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    stalk: { frameCount: 8, fps: 8, loop: true, priority: ANIMATION_PRIORITY.LOCOMOTION },
    scratch: { frameCount: 8, fps: 8, loop: true, priority: ANIMATION_PRIORITY.INTERACTION },
    pounce: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    paw_tap: { frameCount: 8, fps: 8, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    duo_play_fight: { frameCount: 8, fps: 8, loop: false, priority: ANIMATION_PRIORITY.INTERACTION, prefix: 'pf' },
    duo_fight_standoff: { frameCount: 8, fps: 7, loop: false, priority: ANIMATION_PRIORITY.INTERACTION, prefix: 'standoff' },
    shake: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    petting: { frameCount: 8, fps: 6, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    vertical_jump: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.INTERACTION },
    wake_up: { frameCount: 8, fps: 5, loop: false, priority: ANIMATION_PRIORITY.AMBIENT },
    small_hop: { frameCount: 8, fps: 10, loop: false, priority: ANIMATION_PRIORITY.LOCOMOTION },
    duo_nose_lean: { frameCount: 8, fps: 6, loop: false, priority: ANIMATION_PRIORITY.INTERACTION }
  };

  function getAnimation(name, character = 'orange') {
    const anim = REGISTRY[name];
    if (character === 'white' || character === 'black') {
      const overrides = character === 'black' ? BLACK_OVERRIDES : WHITE_OVERRIDES;
      const override = overrides[name];
      if (!anim && !override) {
        return null;
      }
      const base = anim || {
        name,
        frameCount: override.frameCount,
        fps: override.fps,
        loop: Boolean(override.loop),
        priority: override.priority || ANIMATION_PRIORITY.AMBIENT,
        onComplete: null
      };
      const frameCount = override && typeof override.frameCount === 'number' ? override.frameCount : base.frameCount;
      const fps = override && typeof override.fps === 'number' ? override.fps : base.fps;
      const loop = override && typeof override.loop === 'boolean' ? override.loop : base.loop;
      const loopDelayMs = override && typeof override.loopDelayMs === 'number' ? override.loopDelayMs : 0;
      const priority = override && typeof override.priority === 'number' ? override.priority : base.priority;
      const prefix = override && typeof override.prefix === 'string' ? override.prefix : name;
      const frames = buildCharacterFrameList(character, name, frameCount, prefix);
      if (override && override.reverse) {
        frames.reverse();
      }
      return {
        ...base,
        character,
        frameCount,
        fps,
        loop,
        loopDelayMs,
        priority,
        frames
      };
    }
    if (!anim) {
      return null;
    }
    return {
      ...anim,
      character: 'orange'
    };
  }

  function listAnimations() {
    return Object.keys(REGISTRY);
  }

  globalThis.ChromeKittyAnimationRegistry = {
    ANIMATION_PRIORITY,
    REGISTRY,
    getAnimation,
    listAnimations
  };
})();
