(() => {
  'use strict';

  const Storage = globalThis.ChromeKittyStorage;
  const PetRenderer = globalThis.ChromeKittyRenderer;
  const AnimationController = globalThis.ChromeKittyAnimationController;
  const BehaviorScheduler = globalThis.ChromeKittyBehaviorScheduler;
  const InteractionController = globalThis.ChromeKittyInteractionController;

  let renderer = null;
  let animationController = null;
  let behaviorScheduler = null;
  let interactionController = null;
  let isMounted = false;

  function mountPet(settings) {
    if (isMounted) {
      return;
    }

    renderer = new PetRenderer();
    renderer.mount(settings.character);
    const initialPos = settings.position
      ? { x: settings.position.x, y: renderer.getFloorY() }
      : null;
    renderer.setPosition(initialPos);
    renderer.setVisible(settings.visible);

    const petEl = renderer.getPetElement();
    animationController = new AnimationController(petEl, {
      renderer,
      spriteElement: renderer.getSpriteElement(),
      character: settings.character,
      audio: globalThis.ChromeKittyAudio,
      onRenderModeChange: (mode) => renderer.setRenderMode(mode),
      onPositionSync: (pos, facing) => {
        if (pos) {
          Storage.saveSettings({ position: pos, facing: facing || 'right' });
        }
      },
      onActivityChange: (activity) => {
        Storage.saveSettings({ activity });
      }
    });
    const isSpritesReady = () => Boolean(animationController && animationController.usingSprites);
    const isWhiteSpritesReady = () => Boolean(isSpritesReady() && animationController.character === 'white');
    behaviorScheduler = BehaviorScheduler
      ? new BehaviorScheduler({
          animationController,
          initialEnergy: settings.energy,
          initialFullness: settings.fullness,
          initialHygiene: settings.hygiene,
          initialHappiness: settings.happiness,
          initialBondXp: settings.bondXp,
          onStatsChange: (stats) => Storage.saveSettings(stats),
          activities: [
            { name: 'run', isAvailable: isSpritesReady },
            { name: 'stalk', isAvailable: isSpritesReady },
            { name: 'sleep', isAvailable: isSpritesReady },
            { name: 'scratch', isAvailable: isSpritesReady },
            { name: 'eat', isAvailable: isSpritesReady },
            { name: 'lay', isAvailable: isSpritesReady },
            { name: 'loaf', isAvailable: isWhiteSpritesReady },
            { name: 'drink', isAvailable: isWhiteSpritesReady }
          ]
        })
      : null;
    if (behaviorScheduler) {
      behaviorScheduler.setLaserEnabled(Boolean(settings.laserEnabled));
      behaviorScheduler.setPlayModeEnabled(Boolean(settings.playModeEnabled));
    }
    if (globalThis.ChromeKittyAudio) {
      globalThis.ChromeKittyAudio.setEnabled(Boolean(settings.sfxEnabled));
    }
    if (!settings.laserEnabled && renderer && typeof renderer.hideLaserDot === 'function') {
      renderer.hideLaserDot();
    }
    interactionController = new InteractionController(
      renderer,
      animationController,
      (pos) => {
        Storage.saveSettings({ position: pos });
      },
      behaviorScheduler
    );

    interactionController.attach();
    if (settings.visible) {
      animationController.start();
      if (behaviorScheduler) {
        behaviorScheduler.start();
      }
    }
    isMounted = true;
  }

  function unmountPet() {
    if (!isMounted) {
      return;
    }
    if (interactionController) {
      interactionController.detach();
      interactionController = null;
    }
    if (behaviorScheduler) {
      behaviorScheduler.destroy();
      behaviorScheduler = null;
    }
    if (animationController) {
      animationController.destroy();
      animationController = null;
    }
    if (renderer) {
      renderer.unmount();
      renderer = null;
    }
    isMounted = false;
  }

  function applySettings(settings) {
    if (!settings.enabled) {
      unmountPet();
      return;
    }

    if (!isMounted) {
      mountPet(settings);
      return;
    }

    renderer.setVisible(settings.visible);
    if (settings.position === null) {
      renderer.setPosition(null);
    } else if (
      (!interactionController || !interactionController.isDragging) &&
      (!animationController || animationController.moveRafId === null)
    ) {
      renderer.setPosition({ x: settings.position.x, y: renderer.getFloorY() });
    }
    if (behaviorScheduler) {
      behaviorScheduler.setEnergy(settings.energy);
      behaviorScheduler.setLaserEnabled(Boolean(settings.laserEnabled));
      behaviorScheduler.setPlayModeEnabled(Boolean(settings.playModeEnabled));
    }
    if (!settings.laserEnabled && renderer && typeof renderer.hideLaserDot === 'function') {
      renderer.hideLaserDot();
    }
    if (globalThis.ChromeKittyAudio) {
      globalThis.ChromeKittyAudio.setEnabled(Boolean(settings.sfxEnabled));
    }
    if (animationController && animationController.setCharacter) {
      animationController.setCharacter(settings.character);
    }
    if (settings.visible) {
      animationController.start();
      if (behaviorScheduler) {
        behaviorScheduler.start();
      }
    } else {
      if (behaviorScheduler) {
        behaviorScheduler.stop();
      }
      animationController.stop();
    }
  }

  async function init() {
    const settings = await Storage.getSettings();
    applySettings(settings);

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') {
        return;
      }
      const hasLifecycleChange = Boolean(
        changes.enabled ||
        changes.visible ||
        changes.character ||
        changes.laserEnabled ||
        changes.playModeEnabled ||
        changes.sfxEnabled ||
        (changes.position && changes.position.newValue === null)
      );
      if (!hasLifecycleChange && !document.hidden) {
        return;
      }
      Storage.getSettings().then(applySettings);
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        Storage.getSettings().then((latest) => {
          applySettings(latest);
          if (latest.enabled && latest.visible && renderer) {
            renderer.setFacing(latest.facing || 'right');
          }
          if (latest.enabled && latest.visible && behaviorScheduler) {
            behaviorScheduler.resumeActivity(latest.activity);
          }
        });
      }
    });

    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || msg.type !== 'CHROME_KITTY_TEST_ANIMATION' || !isMounted || !animationController) {
        return;
      }
      if (msg.loop) {
        if (behaviorScheduler) {
          behaviorScheduler.interrupt(true);
          behaviorScheduler.stop();
        }
        animationController.cancelAutonomous(true);
        animationController.isTestLoop = true;
        if (msg.animation === 'run' || msg.animation === 'stalk') {
          void animationController.playAutonomous(msg.animation, { durationMs: 600000 });
        } else if (animationController.spriteRenderer) {
          void animationController.spriteRenderer.play(msg.animation, { loop: true, force: true });
        }
        return;
      }
      animationController.isTestLoop = false;
      if (behaviorScheduler && !behaviorScheduler.running) {
        behaviorScheduler.start();
      }
      if (msg.animation === 'paw') {
        animationController.triggerInteract();
      } else {
        if (behaviorScheduler && ['eat', 'drink', 'play'].includes(msg.animation)) {
          if (typeof behaviorScheduler.onCare === 'function') {
            behaviorScheduler.onCare(msg.animation);
          } else if (msg.animation === 'eat') {
            behaviorScheduler.updateEnergy(behaviorScheduler.energy + 35);
          }
        }
        if (msg.animation === 'eat' || msg.animation === 'drink') {
          if (behaviorScheduler) {
            behaviorScheduler.interrupt(true);
          }
          if (typeof animationController.playSound === 'function') {
            animationController.playSound(msg.animation === 'eat' ? 'crunch' : 'chime');
          }
          void animationController.playAutonomous(msg.animation, {
            onComplete: () => {
              if (behaviorScheduler) {
                behaviorScheduler.scheduleNext();
              }
            }
          });
        } else {
          animationController.playAutonomous(msg.animation);
        }
      }
    });
  }

  init();
})();
