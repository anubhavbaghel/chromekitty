(() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    visible: true,
    character: 'white', // 'white' | 'black' | 'orange'
    petMode: 'white', // 'white' | 'black' | 'both'
    position: null, // null means default bottom-right corner
    positions: { white: null, black: null },
    energy: 100,
    fullness: 80,
    hygiene: 90,
    happiness: 80,
    bondXp: 0,
    lastUpdatedAt: 0,
    sfxEnabled: true,
    facing: 'right',
    activity: null,
    laserEnabled: false,
    playModeEnabled: false,
    popupTheme: null, // null = follow system, 'light' | 'dark'
    careStreak: 0
  };

  function clampStat(value, fallback) {
    return typeof value === 'number' && !Number.isNaN(value)
      ? Math.max(0, Math.min(100, value))
      : fallback;
  }

  function isContextValid() {
    try {
      return Boolean(
        typeof chrome !== 'undefined' &&
        chrome.runtime &&
        chrome.runtime.id &&
        chrome.storage &&
        chrome.storage.local
      );
    } catch (_) {
      return false;
    }
  }

  function getSettings() {
    return new Promise((resolve) => {
      if (!isContextValid()) {
        resolve({ ...DEFAULT_SETTINGS });
        return;
      }
      try {
        chrome.storage.local.get(DEFAULT_SETTINGS, (result) => {
          if (chrome.runtime.lastError || !result) {
            resolve({ ...DEFAULT_SETTINGS });
            return;
          }
          let fullness = clampStat(result.fullness, DEFAULT_SETTINGS.fullness);
          let hygiene = clampStat(result.hygiene, DEFAULT_SETTINGS.hygiene);
          let happiness = clampStat(result.happiness, DEFAULT_SETTINGS.happiness);
          const lastUpdatedAt = typeof result.lastUpdatedAt === 'number' && !Number.isNaN(result.lastUpdatedAt)
            ? Math.max(0, result.lastUpdatedAt)
            : 0;

          if (lastUpdatedAt > 0) {
            const hours = Math.min(18, Math.max(0, (Date.now() - lastUpdatedAt) / 3600000));
            const decay = Math.round(hours * 2);
            if (decay > 0) {
              fullness = Math.max(15, fullness - decay);
              hygiene = Math.max(15, hygiene - decay);
              happiness = Math.max(15, happiness - decay);
            }
          }

          const petMode = ['white', 'black', 'both'].includes(result.petMode)
            ? result.petMode
            : (result.character === 'black' ? 'black' : 'white');
          const rawPositions = result.positions && typeof result.positions === 'object' ? result.positions : {};
          const parsePos = (p) => (
            p && typeof p.x === 'number' && typeof p.y === 'number'
              ? { x: p.x, y: p.y }
              : null
          );

          resolve({
            enabled: Boolean(result.enabled),
            visible: Boolean(result.visible),
            character: petMode === 'black' ? 'black' : 'white',
            petMode,
            position: parsePos(result.position),
            positions: {
              white: parsePos(rawPositions.white) || parsePos(result.position),
              black: parsePos(rawPositions.black)
            },
            energy: clampStat(result.energy, DEFAULT_SETTINGS.energy),
            fullness,
            hygiene,
            happiness,
            bondXp: typeof result.bondXp === 'number' && !Number.isNaN(result.bondXp)
              ? Math.max(0, result.bondXp)
              : DEFAULT_SETTINGS.bondXp,
            lastUpdatedAt,
            sfxEnabled: Boolean(result.sfxEnabled),
            facing: result.facing === 'left' ? 'left' : 'right',
            activity: result.activity && typeof result.activity.name === 'string'
              ? result.activity
              : null,
            laserEnabled: Boolean(result.laserEnabled),
            playModeEnabled: Boolean(result.playModeEnabled),
            popupTheme: result.popupTheme === 'light' || result.popupTheme === 'dark'
              ? result.popupTheme
              : null,
            careStreak: typeof result.careStreak === 'number' && !Number.isNaN(result.careStreak)
              ? Math.max(0, Math.floor(result.careStreak))
              : 0
          });
        });
      } catch (_) {
        resolve({ ...DEFAULT_SETTINGS });
      }
    });
  }

  function saveSettings(partial) {
    return new Promise((resolve) => {
      if (!isContextValid()) {
        resolve(false);
        return;
      }
      try {
        const nextPartial = partial && typeof partial === 'object'
          ? {
              ...partial,
              ...(Object.prototype.hasOwnProperty.call(partial, 'lastUpdatedAt')
                ? {}
                : { lastUpdatedAt: Date.now() })
            }
          : partial;
        chrome.storage.local.set(nextPartial, () => {
          resolve(!chrome.runtime.lastError);
        });
      } catch (_) {
        resolve(false);
      }
    });
  }

  function resetPosition() {
    return saveSettings({ position: null, positions: { white: null, black: null } });
  }

  globalThis.ChromeKittyStorage = {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
    resetPosition
  };
})();
