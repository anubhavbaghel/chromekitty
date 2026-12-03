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
    }
  };

  function getAnimation(name, character = 'orange') {
    const anim = REGISTRY[name];
    if (!anim) {
      return null;
    }
    if (character === 'white') {
      return {
        ...anim,
        character: 'white',
        frames: anim.frames.map((p) =>
          p.replace('assets/sprites/', 'assets/sprites/white/').replace(/\.svg$/, '.png')
        )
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
