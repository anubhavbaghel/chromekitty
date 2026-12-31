(() => {
  'use strict';

  const Storage = globalThis.ChromeKittyStorage;

  const popupRoot = document.getElementById('popup-root');
  const themeBtn = document.getElementById('btn-theme');
  const enabledToggle = document.getElementById('toggle-enabled');
  const visibleToggle = document.getElementById('toggle-visible');
  const statusPill = document.getElementById('status-pill');
  const statusText = document.getElementById('status-text');
  const resetPosBtn = document.getElementById('btn-reset-pos');
  const feedBtn = document.getElementById('btn-feed');
  const drinkBtn = document.getElementById('btn-drink');
  const playBtn = document.getElementById('btn-play');
  const laserToggle = document.getElementById('toggle-laser');
  const playModeToggle = document.getElementById('toggle-play-mode');
  const soundToggle = document.getElementById('toggle-sound');
  const catButtons = document.querySelectorAll('.cat-btn');
  const duoFightBtn = document.getElementById('btn-duo-fight');
  const devPanel = document.getElementById('dev-panel');
  const testSelect = document.getElementById('test-animation-select');
  const testBtn = document.getElementById('btn-test-anim');
  const testStopBtn = document.getElementById('btn-test-stop');
  const bondStatus = document.getElementById('bond-status');

  // Show manual Test mode only when loaded unpacked from the project folder
  // (Chrome Web Store installs always include manifest.update_url)
  const isUnpackedDev = Boolean(
    typeof chrome !== 'undefined' &&
    chrome.runtime &&
    typeof chrome.runtime.getManifest === 'function' &&
    !('update_url' in chrome.runtime.getManifest())
  );

  const ALL_SHARED_ANIMS = [
    'idle', 'walk', 'run', 'loaf', 'lay', 'sleep',
    'eat', 'drink', 'groom', 'yawn', 'stretch', 'curious',
    'shake', 'petting', 'wake_up', 'small_hop', 'stalk', 'scratch',
    'pounce', 'paw_tap', 'vertical_jump', 'duo_nose_lean', 'duo_play_fight',
    'duo_fight_standoff'
  ];

  const TEST_ANIMATIONS = {
    black: ALL_SHARED_ANIMS,
    white: ALL_SHARED_ANIMS,
    both: ALL_SHARED_ANIMS
  };

  function syncTestOptions(activeMode) {
    if (!testSelect || !isUnpackedDev) return;
    const list = TEST_ANIMATIONS[activeMode] || TEST_ANIMATIONS.white;
    const prev = testSelect.value;
    testSelect.replaceChildren();
    list.forEach((name) => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      testSelect.appendChild(opt);
    });
    if (list.includes(prev)) {
      testSelect.value = prev;
    } else if (list.includes('loaf')) {
      testSelect.value = 'loaf';
    }
  }
  const barEnergy = document.getElementById('bar-energy');
  const barFullness = document.getElementById('bar-fullness');
  const barHappiness = document.getElementById('bar-happiness');
  const barHygiene = document.getElementById('bar-hygiene');
  const valEnergy = document.getElementById('val-energy');
  const valFullness = document.getElementById('val-fullness');
  const valHappiness = document.getElementById('val-happiness');
  const valHygiene = document.getElementById('val-hygiene');

  function clampNeed(val, fallback = 100) {
    return typeof val === 'number' && !Number.isNaN(val)
      ? Math.max(0, Math.min(100, Math.round(val)))
      : fallback;
  }

  function getBondLevel(xp) {
    if (xp < 25) return 'Stray';
    if (xp < 75) return 'Curious';
    if (xp < 150) return 'Cozy Friend';
    return 'Bestie';
  }

  function setNeedBar(barEl, valEl, value) {
    if (barEl) barEl.style.width = `${value}%`;
    if (valEl) valEl.textContent = String(value);
  }

  function resolveTheme(savedTheme) {
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    const prefersLight = typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.title = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    }
  }

  function updateUI(settings) {
    applyTheme(resolveTheme(settings.popupTheme));

    const enabled = Boolean(settings.enabled);
    const visible = Boolean(settings.visible);

    enabledToggle.checked = enabled;
    visibleToggle.checked = visible;
    visibleToggle.disabled = !enabled;

    if (popupRoot) {
      popupRoot.classList.toggle('is-disabled', !enabled);
    }

    if (statusPill && statusText) {
      statusPill.classList.toggle('is-off', !enabled);
      statusPill.classList.toggle('is-hidden', enabled && !visible);
      if (!enabled) {
        statusText.textContent = 'Disabled';
      } else if (!visible) {
        statusText.textContent = 'Hidden';
      } else {
        statusText.textContent = 'Active';
      }
    }

    if (laserToggle) {
      laserToggle.checked = Boolean(settings.laserEnabled);
    }
    if (playModeToggle) {
      playModeToggle.checked = Boolean(settings.playModeEnabled);
    }
    if (soundToggle) {
      soundToggle.checked = Boolean(settings.sfxEnabled);
    }

    const activeMode = ['white', 'black', 'both'].includes(settings.petMode)
      ? settings.petMode
      : (settings.character === 'black' ? 'black' : 'white');
    catButtons.forEach((btn) => {
      const isSelected = btn.dataset.petMode === activeMode;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
    if (duoFightBtn) {
      duoFightBtn.hidden = activeMode !== 'both' || !enabled;
    }
    if (devPanel) {
      devPanel.hidden = !isUnpackedDev;
    }
    syncTestOptions(activeMode);

    const needs = settings.needs && typeof settings.needs === 'object' ? settings.needs : settings;
    setNeedBar(barEnergy, valEnergy, clampNeed(needs.energy ?? settings.energy, 100));
    setNeedBar(barFullness, valFullness, clampNeed(needs.fullness, 100));
    setNeedBar(barHappiness, valHappiness, clampNeed(needs.happiness, 100));
    setNeedBar(barHygiene, valHygiene, clampNeed(needs.hygiene, 100));

    const bondXp = typeof settings.bondXp === 'number' && !Number.isNaN(settings.bondXp)
      ? Math.max(0, Math.floor(settings.bondXp))
      : 0;
    const careStreak = typeof settings.careStreak === 'number' && !Number.isNaN(settings.careStreak)
      ? Math.max(0, Math.floor(settings.careStreak))
      : 0;
    if (bondStatus) {
      const streakText = careStreak > 0 ? ` · Streak ${careStreak}` : '';
      bondStatus.textContent = `${getBondLevel(bondXp)} · ${bondXp} XP${streakText}`;
    }
  }

  async function init() {
    const settings = await Storage.getSettings();
    updateUI(settings);

    if (themeBtn) {
      themeBtn.addEventListener('click', async () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        await Storage.saveSettings({ popupTheme: next });
      });
    }

    enabledToggle.addEventListener('change', async () => {
      await Storage.saveSettings({ enabled: enabledToggle.checked });
      const updated = await Storage.getSettings();
      updateUI(updated);
    });

    visibleToggle.addEventListener('change', async () => {
      await Storage.saveSettings({ visible: visibleToggle.checked });
      const updated = await Storage.getSettings();
      updateUI(updated);
    });

    catButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const petMode = ['white', 'black', 'both'].includes(btn.dataset.petMode)
          ? btn.dataset.petMode
          : 'white';
        const character = petMode === 'black' ? 'black' : 'white';
        await Storage.saveSettings({ petMode, character });
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    });

    if (laserToggle) {
      laserToggle.addEventListener('change', async () => {
        await Storage.saveSettings({ laserEnabled: laserToggle.checked });
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    }

    if (playModeToggle) {
      playModeToggle.addEventListener('change', async () => {
        await Storage.saveSettings({ playModeEnabled: playModeToggle.checked });
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    }

    if (soundToggle) {
      soundToggle.addEventListener('change', async () => {
        await Storage.saveSettings({ sfxEnabled: soundToggle.checked });
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    }

    resetPosBtn.addEventListener('click', async () => {
      await Storage.resetPosition();
    });

    function sendAnimationToActiveTab(animation, extra = {}) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].id !== undefined) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'CHROME_KITTY_TEST_ANIMATION',
            animation,
            ...extra
          }, () => {
            void chrome.runtime.lastError;
          });
        }
      });
    }

    const careActions = [
      [feedBtn, 'eat'],
      [drinkBtn, 'drink'],
      [playBtn, 'play']
    ];
    careActions.forEach(([btn, anim]) => {
      if (btn) {
        btn.addEventListener('click', () => {
          sendAnimationToActiveTab(anim);
        });
      }
    });

    if (duoFightBtn) {
      duoFightBtn.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0] && tabs[0].id !== undefined) {
            chrome.tabs.sendMessage(tabs[0].id, {
              type: 'CHROME_KITTY_DUO_ACTION',
              action: 'fight'
            }, () => {
              void chrome.runtime.lastError;
            });
          }
        });
      });
    }

    if (isUnpackedDev && testBtn && testSelect) {
      testBtn.addEventListener('click', () => {
        sendAnimationToActiveTab(testSelect.value, { loop: true });
      });
    }

    if (isUnpackedDev && testStopBtn) {
      testStopBtn.addEventListener('click', () => {
        sendAnimationToActiveTab('idle', { loop: false });
      });
    }

    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener(async (_changes, areaName) => {
        if (areaName !== 'local') return;
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
