(() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    visible: true,
    character: 'orange', // 'orange' | 'white'
    position: null, // null means default bottom-right corner
    energy: 100,
    facing: 'right',
    activity: null
  };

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
          resolve({
            enabled: Boolean(result.enabled),
            visible: Boolean(result.visible),
            character: result.character === 'white' ? 'white' : 'orange',
            position: result.position && typeof result.position.x === 'number' && typeof result.position.y === 'number'
              ? { x: result.position.x, y: result.position.y }
              : null,
            energy: typeof result.energy === 'number' ? Math.max(0, Math.min(100, result.energy)) : 100,
            facing: result.facing === 'left' ? 'left' : 'right',
            activity: result.activity && typeof result.activity.name === 'string'
              ? result.activity
              : null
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
        chrome.storage.local.set(partial, () => {
          resolve(!chrome.runtime.lastError);
        });
      } catch (_) {
        resolve(false);
      }
    });
  }

  function resetPosition() {
    return saveSettings({ position: null });
  }

  globalThis.ChromeKittyStorage = {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
    resetPosition
  };
})();
