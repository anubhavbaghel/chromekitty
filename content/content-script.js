(() => {
  'use strict';

  const Storage = globalThis.ChromeKittyStorage;
  const PetRenderer = globalThis.ChromeKittyRenderer;
  const AnimationController = globalThis.ChromeKittyAnimationController;
  const BehaviorScheduler = globalThis.ChromeKittyBehaviorScheduler;
  const InteractionController = globalThis.ChromeKittyInteractionController;
  const DuoCoordinator = globalThis.ChromeKittyDuoCoordinator;

  let rigs = [];
  let currentPetMode = null;
  let duoCoordinator = null;
  let isMounted = false;

  function getCharactersForMode(petMode) {
    if (petMode === 'both') return ['white', 'black'];
    if (petMode === 'black') return ['black'];
    return ['white'];
  }

  function saveRigPosition(character, pos, extra = {}) {
    if (!pos) return;
    Storage.getSettings().then((latest) => {
      const nextPositions = {
        ...(latest.positions || {}),
        [character]: pos
      };
      Storage.saveSettings({
        position: character === 'white' ? pos : latest.position,
        positions: nextPositions,
        ...extra
      });
    });
  }

  function createPetRig(character, settings, index, totalCount) {
    const renderer = new PetRenderer({ hostId: `chrome-kitty-host-${character}` });
    renderer.mount(character);

    const savedPos = settings.positions && settings.positions[character];
    let initialPos = savedPos
      ? { x: savedPos.x, y: renderer.getFloorY() }
      : null;

    if (!initialPos && totalCount > 1 && index === 1) {
      const defaultRightX = Math.max(24, window.innerWidth - 120 - 20);
      initialPos = { x: Math.max(24, defaultRightX - 135), y: renderer.getFloorY() };
    }

    renderer.setPosition(initialPos);
    renderer.setVisible(settings.visible);

    const petEl = renderer.getPetElement();
    const animationController = new AnimationController(petEl, {
      renderer,
      spriteElement: renderer.getSpriteElement(),
      character,
      audio: globalThis.ChromeKittyAudio,
      onRenderModeChange: (mode) => renderer.setRenderMode(mode),
      onPositionSync: (pos, facing) => {
        if (pos) {
          saveRigPosition(character, pos, { facing: facing || 'right' });
        }
      },
      onActivityChange: (activity) => {
        if (index === 0) {
          Storage.saveSettings({ activity });
        }
      }
    });

    const isSpritesReady = () => Boolean(animationController && animationController.usingSprites);
    const isModernSpritesReady = () => Boolean(isSpritesReady() && animationController.character !== 'orange');
    const behaviorScheduler = BehaviorScheduler
      ? new BehaviorScheduler({
          animationController,
          character,
          initialEnergy: settings.energy,
          initialFullness: settings.fullness,
          initialHygiene: settings.hygiene,
          initialHappiness: settings.happiness,
          initialBondXp: settings.bondXp,
          onStatsChange: index === 0 ? (stats) => Storage.saveSettings(stats) : null,
          activities: [
            { name: 'walk', isAvailable: isModernSpritesReady },
            { name: 'run', isAvailable: isSpritesReady },
            { name: 'stalk', isAvailable: isSpritesReady },
            { name: 'sleep', isAvailable: isSpritesReady },
            { name: 'scratch', isAvailable: isSpritesReady },
            { name: 'eat', isAvailable: isSpritesReady },
            { name: 'lay', isAvailable: isSpritesReady },
            { name: 'loaf', isAvailable: isModernSpritesReady },
            { name: 'drink', isAvailable: isModernSpritesReady },
            { name: 'groom', isAvailable: isModernSpritesReady },
            { name: 'yawn', isAvailable: isModernSpritesReady },
            { name: 'stretch', isAvailable: isModernSpritesReady },
            { name: 'curious', isAvailable: isModernSpritesReady },
            { name: 'shake', isAvailable: isModernSpritesReady },
            { name: 'petting', isAvailable: isModernSpritesReady },
            { name: 'wake_up', isAvailable: isModernSpritesReady },
            { name: 'small_hop', isAvailable: isModernSpritesReady },
            { name: 'pounce', isAvailable: isModernSpritesReady },
            { name: 'paw_tap', isAvailable: isModernSpritesReady },
            { name: 'vertical_jump', isAvailable: isModernSpritesReady }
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
    if (!settings.laserEnabled && typeof renderer.hideLaserDot === 'function') {
      renderer.hideLaserDot();
    }

    const interactionController = new InteractionController(
      renderer,
      animationController,
      (pos) => saveRigPosition(character, pos),
      behaviorScheduler,
      {
        chaseOffsetX: totalCount > 1 && index === 1 ? -75 : 0,
        showLaserDot: index === 0
      }
    );

    interactionController.attach();
    if (settings.visible) {
      animationController.start();
      if (behaviorScheduler) {
        behaviorScheduler.start();
      }
    }

    return { character, renderer, animationController, behaviorScheduler, interactionController };
  }

  function mountPets(settings) {
    if (isMounted) {
      return;
    }
    const characters = getCharactersForMode(settings.petMode);
    rigs = characters.map((char, idx) => createPetRig(char, settings, idx, characters.length));
    currentPetMode = settings.petMode || 'white';
    isMounted = true;

    if (DuoCoordinator) {
      duoCoordinator = new DuoCoordinator({ getRigs: () => rigs });
      if (settings.visible && rigs.length >= 2) {
        duoCoordinator.start();
      }
    }
  }

  function unmountPets() {
    if (!isMounted) {
      return;
    }
    if (duoCoordinator) {
      duoCoordinator.stop();
      duoCoordinator = null;
    }
    rigs.forEach((rig) => {
      if (rig.interactionController) rig.interactionController.detach();
      if (rig.behaviorScheduler) rig.behaviorScheduler.destroy();
      if (rig.animationController) rig.animationController.destroy();
      if (rig.renderer) rig.renderer.unmount();
    });
    rigs = [];
    currentPetMode = null;
    isMounted = false;
  }

  function applySettings(settings) {
    if (!settings.enabled) {
      unmountPets();
      return;
    }

    const nextMode = settings.petMode || (settings.character === 'black' ? 'black' : 'white');
    if (isMounted && currentPetMode !== nextMode) {
      unmountPets();
    }

    if (!isMounted) {
      mountPets(settings);
      return;
    }

    rigs.forEach((rig, idx) => {
      rig.renderer.setVisible(settings.visible);
      const savedPos = settings.positions && settings.positions[rig.character];
      if (!savedPos && settings.position === null) {
        if (rigs.length > 1 && idx === 1) {
          const defaultRightX = Math.max(24, window.innerWidth - 120 - 20);
          rig.renderer.setPosition({ x: Math.max(24, defaultRightX - 135), y: rig.renderer.getFloorY() });
        } else {
          rig.renderer.setPosition(null);
        }
      } else if (
        savedPos &&
        (!rig.interactionController || !rig.interactionController.isDragging) &&
        (!rig.animationController || rig.animationController.moveRafId === null)
      ) {
        rig.renderer.setPosition({ x: savedPos.x, y: rig.renderer.getFloorY() });
      }

      if (rig.behaviorScheduler) {
        rig.behaviorScheduler.setEnergy(settings.energy);
        rig.behaviorScheduler.setLaserEnabled(Boolean(settings.laserEnabled));
        rig.behaviorScheduler.setPlayModeEnabled(Boolean(settings.playModeEnabled));
      }
      if (!settings.laserEnabled && typeof rig.renderer.hideLaserDot === 'function') {
        rig.renderer.hideLaserDot();
      }
      if (settings.visible) {
        rig.animationController.start();
        if (rig.behaviorScheduler) rig.behaviorScheduler.start();
      } else {
        if (rig.behaviorScheduler) rig.behaviorScheduler.stop();
        rig.animationController.stop();
      }
    });

    if (globalThis.ChromeKittyAudio) {
      globalThis.ChromeKittyAudio.setEnabled(Boolean(settings.sfxEnabled));
    }

    if (duoCoordinator) {
      if (settings.visible && rigs.length >= 2) {
        duoCoordinator.start();
      } else {
        duoCoordinator.stop();
      }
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
        changes.petMode ||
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
          if (latest.enabled && latest.visible) {
            rigs.forEach((rig, idx) => {
              rig.renderer.setFacing(latest.facing || 'right');
              if (idx === 0 && rig.behaviorScheduler) {
                rig.behaviorScheduler.resumeActivity(latest.activity);
              }
            });
          }
        });
      }
    });

    chrome.runtime.onMessage.addListener((msg) => {
      if (msg && msg.type === 'CHROME_KITTY_DUO_ACTION' && isMounted && rigs.length >= 2 && duoCoordinator) {
        if (msg.action === 'fight') {
          duoCoordinator.clearTimers();
          duoCoordinator.active = false;
          duoCoordinator.running = true;
          void duoCoordinator.playFight(rigs[0], rigs[1]);
        }
        return;
      }
      if (!msg || msg.type !== 'CHROME_KITTY_TEST_ANIMATION' || !isMounted || rigs.length === 0) {
        return;
      }
      rigs.forEach((rig, idx) => {
        const ac = rig.animationController;
        const bs = rig.behaviorScheduler;
        if (!ac) return;

        if (msg.loop) {
          if (bs) {
            bs.interrupt(true);
            bs.stop();
          }
          ac.cancelAutonomous(true);
          ac.isTestLoop = true;
          if (msg.animation === 'run' || msg.animation === 'stalk' || msg.animation === 'walk') {
            void ac.playAutonomous(msg.animation, { durationMs: 600000, exactFps: true });
          } else if (ac.spriteRenderer) {
            if (rigs.length >= 2 && (msg.animation === 'duo_nose_lean' || msg.animation === 'duo_play_fight' || msg.animation === 'duo_fight_standoff')) {
              const other = rigs[idx === 0 ? 1 : 0];
              const myX = rig.renderer ? rig.renderer.getPosition().x : 0;
              const otherX = other && other.renderer ? other.renderer.getPosition().x : 0;
              const facing = myX <= otherX ? 'right' : 'left';
              ac.currentFacing = facing;
              if (rig.renderer && typeof rig.renderer.setFacing === 'function') {
                rig.renderer.setFacing(facing);
              }
            }
            void ac.spriteRenderer.play(msg.animation, { loop: true, force: true });
            if (msg.animation === 'sleep' && typeof ac.startSleepDreams === 'function') {
              ac.startSleepDreams();
            }
          }
          return;
        }

        ac.isTestLoop = false;
        if (bs && !bs.running) {
          bs.start();
        }
        if (msg.animation === 'paw') {
          ac.triggerInteract();
          return;
        }
        if (idx === 0 && bs && ['eat', 'drink', 'play'].includes(msg.animation)) {
          if (typeof bs.onCare === 'function') {
            bs.onCare(msg.animation);
          } else if (msg.animation === 'eat') {
            bs.updateEnergy(bs.energy + 35);
          }
        }
        if (msg.animation === 'eat' || msg.animation === 'drink') {
          if (bs) {
            bs.interrupt(true);
          }
          if (idx === 0 && typeof ac.playSound === 'function') {
            ac.playSound(msg.animation === 'eat' ? 'crunch' : 'chime');
          }
          void ac.playAutonomous(msg.animation, {
            onComplete: () => {
              if (bs) {
                bs.scheduleNext();
              }
            }
          });
        } else {
          ac.playAutonomous(msg.animation);
        }
      });
    });
  }

  init();
})();
