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
    groom: {
      name: 'groom',
      frames: buildFrameList('groom', 6, 'groom', 'svg'),
      frameCount: 6,
      fps: 8,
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
    sit_to_stand: {
      name: 'sit_to_stand',
      frames: buildFrameList('sit_to_stand', 6, 'sit_to_stand', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    stand_to_sit: {
      name: 'stand_to_sit',
      frames: buildFrameList('stand_to_sit', 6, 'stand_to_sit', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    sit_to_loaf: {
      name: 'sit_to_loaf',
      frames: buildFrameList('sit_to_loaf', 6, 'sit_to_loaf', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
      onComplete: null
    },
    lay_to_sit: {
      name: 'lay_to_sit',
      frames: buildFrameList('lay_to_sit', 6, 'lay_to_sit', 'svg'),
      frameCount: 6,
      fps: 12,
      loop: false,
      priority: ANIMATION_PRIORITY.AMBIENT,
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

  function buildWhiteFrameList(folder, count, prefix = folder) {
    const frames = [];
    for (let i = 1; i <= count; i++) {
      const index = String(i).padStart(2, '0');
      frames.push(`assets/sprites/white/${folder}/${prefix}_${index}.png`);
    }
    return frames;
  }

  const WHITE_OVERRIDES = {
    idle: { frameCount: 16, fps: 8 },
    blink: { frameCount: 12, fps: 12 },
    look: { frameCount: 12, fps: 10 },
    sit: { frameCount: 12, fps: 8 },
    walk: { frameCount: 12, fps: 14 },
    run: { frameCount: 12, fps: 20 },
    sleep: { frameCount: 12, fps: 6 },
    jump: { frameCount: 12, fps: 16 },
    play: { frameCount: 12, fps: 14 },
    paw: { frameCount: 12, fps: 14 },
    scratch: { frameCount: 12, fps: 12 },
    stretch: { frameCount: 12, fps: 10 },
    yawn: { frameCount: 12, fps: 10 },
    stalk: { frameCount: 12, fps: 12 },
    eat: { frameCount: 12, fps: 10 },
    lay: { frameCount: 12, fps: 8 },
    groom: { frameCount: 40, fps: 12 },
    knead: { frameCount: 12, fps: 10 },
    loaf: { frameCount: 12, fps: 8 },
    drink: { frameCount: 12, fps: 10 },
    startle: { frameCount: 12, fps: 14 },
    hop: { frameCount: 12, fps: 16 },
    sit_to_stand: { frameCount: 12, fps: 18 },
    stand_to_sit: { frameCount: 12, fps: 18 },
    sit_to_loaf: { frameCount: 12, fps: 18 },
    lay_to_sit: { frameCount: 12, fps: 18 },
    welcome: { frameCount: 12, fps: 12 },
    notice: { frameCount: 4, fps: 8 },
    headtilt: { frameCount: 16, fps: 10 },
    headtilt_left: { frameCount: 16, fps: 10 },
    headtilt_right: { frameCount: 16, fps: 10 }
  };

  function getAnimation(name, character = 'orange') {
    const anim = REGISTRY[name];
    if (!anim) {
      return null;
    }
    if (character === 'white') {
      const override = WHITE_OVERRIDES[name];
      const frameCount = override ? override.frameCount : anim.frameCount;
      const fps = override ? override.fps : anim.fps;
      return {
        ...anim,
        character: 'white',
        frameCount,
        fps,
        frames: buildWhiteFrameList(name, frameCount, name)
      };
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
